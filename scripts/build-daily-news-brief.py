#!/usr/bin/env python3
"""Collect recent source-feed candidates for NEXORA's human-reviewed newsroom."""

from __future__ import annotations

import argparse
import email.utils
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse

FEEDS = [
    ("OpenAI News", "https://openai.com/news/rss.xml"),
    ("Google AI", "https://blog.google/innovation-and-ai/technology/ai/rss/"),
    ("Google DeepMind", "https://deepmind.google/blog/rss.xml"),
    ("Hugging Face", "https://huggingface.co/blog/feed.xml"),
    ("NVIDIA Developer", "https://developer.nvidia.com/blog/feed/"),
    ("arXiv CS.AI", "https://rss.arxiv.org/rss/cs.AI"),
]

# Keep the public editorial queue balanced: arXiv can publish many items at once,
# and broad CS.AI feed entries are not always relevant to practical AI coverage.
MAX_CANDIDATE_ITEMS = 12
MAX_ITEMS_PER_SOURCE = 3
ARXIV_RELEVANCE_PHRASES = (
    "artificial intelligence",
    "ai agent",
    "agents",
    "agentic",
    "llm",
    "large language",
    "language model",
    "foundation model",
    "generative",
    "transformer",
    "neural",
    "machine learning",
    "deep learning",
    "reinforcement learning",
    "model alignment",
    "robotics",
    "multimodal",
    "diffusion",
    "inference",
    "fine-tun",
    "pretrain",
    "computer vision",
    "speech recognition",
    "retrieval",
    "reasoning",
)


def is_relevant_candidate(item: dict) -> bool:
    """Keep arXiv items tied to an identifiable AI/ML topic; other feeds are curated."""
    if item.get("source") != "arXiv CS.AI":
        return True
    text = f"{item.get('title', '')} {item.get('summary', '')}".casefold()
    return bool(re.search(r"\\bai\\b", text)) or any(
        phrase in text for phrase in ARXIV_RELEVANCE_PHRASES
    )


def select_candidates(
    items: list[dict],
    max_items: int = MAX_CANDIDATE_ITEMS,
    max_per_source: int = MAX_ITEMS_PER_SOURCE,
) -> list[dict]:
    """De-duplicate recent feed items and stop one source crowding out the rest."""
    seen_urls: set[str] = set()
    seen_titles: set[str] = set()
    source_counts: dict[str, int] = {}
    selected: list[dict] = []
    for item in sorted(items, key=lambda row: row["publishedAt"], reverse=True):
        if not is_relevant_candidate(item):
            continue
        source = item["source"]
        if source_counts.get(source, 0) >= max_per_source:
            continue
        normalized_url = item["url"].split("#", 1)[0].rstrip("/")
        normalized_title = item["title"].casefold()
        if normalized_url in seen_urls or normalized_title in seen_titles:
            continue
        seen_urls.add(normalized_url)
        seen_titles.add(normalized_title)
        source_counts[source] = source_counts.get(source, 0) + 1
        selected.append(item)
        if len(selected) >= max_items:
            break
    return selected


def local_name(tag: str) -> str:
    return tag.rsplit("}", 1)[-1].split(":")[-1].lower()


def child_text(element: ET.Element, names: set[str]) -> str:
    for child in list(element):
        if local_name(child.tag) in names:
            value = (child.text or "").strip()
            if value:
                return value
            href = child.attrib.get("href")
            if href:
                return href.strip()
    return ""


def parse_date(value: str) -> datetime | None:
    if not value:
        return None
    try:
        parsed = email.utils.parsedate_to_datetime(value)
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc)
    except (TypeError, ValueError, OverflowError):
        pass
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=timezone.utc)
        return parsed.astimezone(timezone.utc)
    except ValueError:
        return None


def clean_summary(value: str) -> str:
    text = re.sub(r"<[^>]+>", " ", value or "")
    text = html.unescape(text)
    return re.sub(r"\s+", " ", text).strip()[:360]


def read_feed(name: str, url: str, now: datetime, cutoff: datetime) -> tuple[list[dict], str | None]:
    request = urllib.request.Request(
        url,
        headers={
            "User-Agent": "NEXORA-Newsroom/1.0 (+https://www.nexorahub.space)",
            "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml",
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=18) as response:
            payload = response.read(4_000_000)
        root = ET.fromstring(payload)
    except Exception as error:  # feed outages should not prevent other sources from being read
        return [], f"{name}: feed fetch/parse failed ({type(error).__name__})"

    entries = [node for node in root.iter() if local_name(node.tag) in {"item", "entry"}]
    results: list[dict] = []
    for entry in entries:
        title = child_text(entry, {"title"})
        link = child_text(entry, {"link"})
        if not link:
            for child in list(entry):
                if local_name(child.tag) == "link" and child.attrib.get("href"):
                    link = child.attrib["href"].strip()
                    break
        raw_date = child_text(entry, {"pubdate", "published", "updated", "date"})
        published = parse_date(raw_date)
        if not title or not link or not published:
            continue
        if published < cutoff or published > now + timedelta(hours=1):
            continue
        results.append(
            {
                "title": clean_summary(title),
                "source": name,
                "domain": urlparse(link).netloc.lower().removeprefix("www."),
                "url": link,
                "publishedAt": published.isoformat().replace("+00:00", "Z"),
                "summary": clean_summary(child_text(entry, {"description", "summary", "content"})),
            }
        )
    return results, None


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--hours", type=int, default=36)
    parser.add_argument("--output", default="daily-news-brief.json")
    args = parser.parse_args()
    hours = max(6, min(args.hours, 72))
    now = datetime.now(timezone.utc)
    cutoff = now - timedelta(hours=hours)

    items: list[dict] = []
    errors: list[str] = []
    successful = 0
    for name, url in FEEDS:
        found, error = read_feed(name, url, now, cutoff)
        if error:
            errors.append(error)
        else:
            successful += 1
            items.extend(found)

    if successful == 0:
        print("All newsroom source feeds failed.", file=sys.stderr)
        return 1

    unique = select_candidates(items)

    report = {
        "generatedAt": now.isoformat().replace("+00:00", "Z"),
        "generatedDate": now.date().isoformat(),
        "windowHours": hours,
        "successfulFeeds": successful,
        "totalFeeds": len(FEEDS),
        "items": unique,
        "errors": errors,
    }
    Path(args.output).write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(
        f"Read {successful}/{len(FEEDS)} feeds; queued {len(unique)} unique candidate items "
        f"from the last {hours} hours."
    )
    for item in unique:
        print(f"- {item['publishedAt']} | {item['source']} | {item['title']}")
    for error in errors:
        print(f"WARNING: {error}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
