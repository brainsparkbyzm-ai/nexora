#!/usr/bin/env bash
set -euo pipefail

SITE="https://www.nexorahub.space"
APEX="https://nexorahub.space"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

check_page() {
  local path="$1"
  local code
  code="$(curl --silent --show-error --location --max-redirs 5 --output "$TMP/page.html" --write-out '%{http_code}' "$SITE$path")"
  if [[ "$code" != "200" ]]; then
    echo "FAIL $path -> HTTP $code"
    exit 1
  fi
  echo "PASS $path -> HTTP $code"
}

check_page "/"
check_page "/articles"
check_page "/tools"
check_page "/compare"
check_page "/newsletter"
check_page "/contact"
check_page "/privacy"
check_page "/cookies"

# The apex host must permanently/canonically land on the www production host.
redirect_code="$(curl --silent --show-error --output /dev/null --dump-header "$TMP/apex.headers" --write-out '%{http_code}' "$APEX/")"
location="$(awk 'BEGIN{IGNORECASE=1} /^location:/ {gsub("\r",""); print $2}' "$TMP/apex.headers" | tail -n 1)"
case "$redirect_code" in
  301|308) ;;
  *) echo "FAIL apex redirect -> HTTP $redirect_code (expected 301/308)"; exit 1 ;;
esac
[[ "$location" == https://www.nexorahub.space/ ]] || { echo "FAIL apex redirect target: $location"; exit 1; }
echo "PASS apex -> www redirect ($redirect_code)"

curl --fail --silent --show-error "$SITE/robots.txt" -o "$TMP/robots.txt"
grep -Fq "Sitemap: $SITE/sitemap.xml" "$TMP/robots.txt"
grep -Fq "Disallow: /api/" "$TMP/robots.txt"
echo "PASS robots.txt sitemap and private API rules"

curl --fail --silent --show-error "$SITE/sitemap.xml" -o "$TMP/sitemap.xml"
python3 - "$TMP/sitemap.xml" "$SITE" <<'PY'
import sys
import xml.etree.ElementTree as ET

path, site = sys.argv[1], sys.argv[2]
root = ET.parse(path).getroot()
locs = [node.text or "" for node in root.findall(".//{*}loc")]
if not locs:
    raise SystemExit("FAIL sitemap: no loc entries")
from urllib.parse import urlparse

bad = [
    url for url in locs
    if urlparse(url).scheme != "https" or urlparse(url).hostname != "www.nexorahub.space"
]
if bad:
    raise SystemExit("FAIL sitemap: non-canonical host found: " + ", ".join(bad[:10]))
required = [site + "/articles", site + "/tools", site + "/compare"]
missing = [url for url in required if url not in locs]
if missing:
    raise SystemExit("FAIL sitemap: missing important routes: " + ", ".join(missing))
if site + "/tools/zapier-premium" in locs:
    raise SystemExit("FAIL sitemap: legacy duplicate Zapier record is still listed")
print(f"PASS sitemap XML ({len(locs)} canonical URLs)")
PY

curl --fail --silent --show-error "$SITE/feed.xml" -o "$TMP/feed.xml"
python3 - "$TMP/feed.xml" <<'PY'
import sys
import xml.etree.ElementTree as ET

root = ET.parse(sys.argv[1]).getroot()
if root.tag != "rss":
    raise SystemExit("FAIL RSS feed: root element is not rss")
if root.find("./channel/title") is None:
    raise SystemExit("FAIL RSS feed: missing channel title")
print("PASS RSS XML")
PY

curl --fail --silent --show-error "$SITE/api/search?q=automation" -o "$TMP/search.json"
python3 - "$TMP/search.json" <<'PY'
import json, sys
data = json.load(open(sys.argv[1], encoding="utf-8"))
if data.get("ok") is not True or not isinstance(data.get("data", {}).get("items"), list):
    raise SystemExit("FAIL search API response envelope")
print(f"PASS search API ({len(data['data']['items'])} results)")
PY

curl --silent --show-error --output "$TMP/newsletter.json" --write-out '%{http_code}' \
  --request POST "$SITE/api/newsletter/subscribe" \
  --header "Origin: $SITE" --header "Content-Type: application/json" \
  --data '{"email":"not-an-email"}' > "$TMP/newsletter.status"
[[ "$(cat "$TMP/newsletter.status")" == "422" ]] || { echo "FAIL invalid newsletter input must return 422"; exit 1; }
python3 - "$TMP/newsletter.json" <<'PY'
import json, sys
data = json.load(open(sys.argv[1], encoding="utf-8"))
if data.get("ok") is not False or not data.get("error", {}).get("message"):
    raise SystemExit("FAIL newsletter validation error envelope")
print("PASS newsletter rejects invalid addresses without saving")
PY

unsubscribe_code="$(curl --silent --show-error --output "$TMP/unsubscribe.html" --write-out '%{http_code}' "$SITE/api/newsletter/unsubscribe?token=invalid-smoke-token")"
[[ "$unsubscribe_code" == "400" ]] || { echo "FAIL invalid unsubscribe preview must return 400, got $unsubscribe_code"; exit 1; }
echo "PASS unsubscribe preview rejects invalid tokens"

legacy_code="$(curl --silent --show-error --output /dev/null --dump-header "$TMP/legacy.headers" --write-out '%{http_code}' "$SITE/tools/zapier-premium")"
case "$legacy_code" in
  301|302|307|308) ;;
  *) echo "FAIL legacy Zapier URL should redirect, got HTTP $legacy_code"; exit 1 ;;
esac
legacy_location="$(awk 'BEGIN{IGNORECASE=1} /^location:/ {gsub("\r",""); print $2}' "$TMP/legacy.headers" | tail -n 1)"
[[ "$legacy_location" == "$SITE/tools/zapier" || "$legacy_location" == "/tools/zapier" ]] || { echo "FAIL legacy Zapier redirect target: $legacy_location"; exit 1; }
echo "PASS legacy Zapier URL redirects to canonical record"

echo "NEXORA production smoke tests completed successfully."
