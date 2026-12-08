import type { PriorityArticleRefresh } from "../prisma/priority-article-refresh";

// Second, separately reviewed batch of evergreen articles. Existing targets,
// canonical slugs, authors, categories and relations are preserved by the publisher.
export const PRIORITY_ARTICLE_REFRESHES_BATCH_TWO: PriorityArticleRefresh[] = [
  {
    slug: "ai-coding-assistant-code-review-checklist",
    excerpt:
      "A practical checklist for reviewing AI-generated code: verify behavior, tests, security, dependencies and maintainability before approving a change.",
    seoTitle: "AI Code Review Checklist: Verify AI-Generated Code",
    seoDescription:
      "Review AI-generated code safely with a practical checklist for tests, logic, security, dependencies, maintainability and human approval.",
    readingTime: 7,
    content: `
<h2>Why AI-generated code needs a real review</h2>
<p>AI coding assistants can speed up routine implementation, explain unfamiliar code and propose tests. They can also misunderstand a requirement, invent an API, miss a security boundary or produce a change that passes one example but breaks an existing workflow. Treat generated code as a proposal from a fast contributor, not as verified software.</p>
<p>The safest review starts with the same question you would ask about any pull request: does this change solve the stated problem without introducing unacceptable behavior or risk? The fact that a model produced the code does not reduce the need to understand it.</p>
<h2>1. Confirm the task and the intended behavior</h2>
<p>Read the issue, acceptance criteria and surrounding implementation before reading the generated diff in detail. Identify the user-visible behavior that should change, the behavior that must remain unchanged, and any constraints such as supported runtimes, data formats or permission boundaries.</p>
<p>Compare the change with established patterns in the repository. Check whether the assistant has modified files outside the requested scope, removed an existing check, changed a public interface or introduced an unnecessary dependency. Ask for an explanation of assumptions when the implementation is larger than expected.</p>
<h2>2. Run functional checks before debating style</h2>
<ul>
<li><strong>Build and type checks:</strong> confirm that the application compiles and the type system reports no new errors.</li>
<li><strong>Existing tests:</strong> run the relevant unit, integration and end-to-end tests, not just the newly generated ones.</li>
<li><strong>Static analysis:</strong> run linting, format checks, security scanners and dependency audits used by the project.</li>
<li><strong>Regression coverage:</strong> test the original failing case and nearby workflows that share the changed code.</li>
<li><strong>Failure paths:</strong> test invalid input, missing permissions, timeouts, empty results, retries and partial failures where relevant.</li>
</ul>
<p>Tests are evidence, not proof. A generated test can repeat the same incorrect assumption as the generated implementation. Read the assertions and check that they test the requirement rather than simply confirming the current code.</p>
<h2>3. Inspect the logic and edge cases</h2>
<p>Trace important values from input to output. Check validation, null handling, boundaries, time zones, numeric precision, sorting, pagination and concurrency. For data changes, verify transaction boundaries, uniqueness constraints and how retries behave. For asynchronous work, ask what happens if a request succeeds remotely but the local process times out before recording the result.</p>
<p>Look for hidden behavior changes: a default that became permissive, an authorization check moved after a data lookup, a broad catch block that hides errors, or a fallback that silently returns stale information. Read callers and consumers of any changed function or API, not only the edited file.</p>
<h2>4. Review security and privacy boundaries</h2>
<p>Check authentication and authorization separately. Authentication answers who the user is; authorization determines whether that user can access this record or perform this action. Never assume that hiding a button or filtering a client-side list is an access-control check.</p>
<ul>
<li>Confirm that secrets, access tokens and private user data are not written to logs, error messages or client bundles.</li>
<li>Validate and constrain user-controlled input before it reaches a database, shell, file path, URL fetch or HTML renderer.</li>
<li>Check that database queries remain scoped to the authenticated user's permitted records.</li>
<li>Review dependency additions, package scripts, install hooks and network access for unexpected behavior.</li>
<li>For AI features, treat retrieved documents and model output as untrusted input and validate any action before execution.</li>
</ul>
<p>Security review should focus on the actual trust boundaries of the application. A plausible-looking helper can still create an injection, access-control or data-exposure flaw.</p>
<h2>5. Review performance and maintainability</h2>
<p>Look for repeated database calls, unbounded queries, loading entire records when only a few fields are needed, unnecessary client-side JavaScript and expensive work on every request. Check whether caching is correct for personalized data and whether cache invalidation follows writes. Avoid adding a framework or package for a small problem that the existing stack already solves.</p>
<p>Read the resulting code as the next maintainer. Names should explain intent, error handling should be consistent, and complex decisions should have a short comment or test. A clever implementation that is difficult to debug is not automatically an improvement.</p>
<h2>A practical AI code review checklist</h2>
<table>
<thead><tr><th>Review area</th><th>Question before approval</th></tr></thead>
<tbody>
<tr><td>Scope</td><td>Does the diff solve the requested task and avoid unrelated edits?</td></tr>
<tr><td>Behavior</td><td>Can I explain the important paths and expected outputs?</td></tr>
<tr><td>Tests</td><td>Do tests cover normal, boundary and failure cases?</td></tr>
<tr><td>Security</td><td>Are access control, validation, secrets and untrusted input handled correctly?</td></tr>
<tr><td>Data</td><td>Are queries bounded and writes transactional or safely repeatable?</td></tr>
<tr><td>Dependencies</td><td>Is every new package necessary and maintained?</td></tr>
<tr><td>Operations</td><td>Can the change be monitored, rolled back and debugged?</td></tr>
</tbody>
</table>
<h2>Example: review an AI-generated database endpoint</h2>
<p>Suppose an assistant creates an endpoint that updates a customer's notification preference. First verify that the route gets the customer identity from a trusted session rather than accepting an arbitrary customer ID from the request body. Then check that the database query includes both the record ID and the authenticated owner's ID. Validate the preference against an allowed set, reject malformed input, and confirm that an update to another customer's record is impossible.</p>
<p>Next test the happy path, unauthenticated requests, a user targeting someone else's record, an unknown preference value, a missing record and a database failure. Check that responses do not reveal whether another customer's record exists. Only after those cases pass should the code be considered ready for human approval.</p>
<h2>How to ask an AI assistant for a useful self-review</h2>
<p>Give the assistant the requirement, the diff, relevant project conventions and the tests already run. Ask it to identify potential defects, missing test cases, security assumptions and files that may be affected. Request findings with file and line references, but verify each claim yourself. Do not ask it merely whether the code is good; that encourages a vague approval rather than an evidence-based review.</p>
<h2>Further reading</h2>
<ul>
<li><a href="https://docs.github.com/en/copilot/tutorials/review-ai-generated-code" target="_blank" rel="noopener noreferrer">GitHub guide to reviewing AI-generated code</a></li>
<li><a href="https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence" target="_blank" rel="noopener noreferrer">NIST Generative AI Risk Management Profile</a></li>
</ul>
<p>GitHub's guidance recommends running tests and static analysis, checking project context and being alert to hallucinated APIs or incorrect logic. NIST's profile provides a broader approach to human oversight and risk management.</p>
<h2>Frequently asked questions</h2>
<h3>Can AI review code written by another AI?</h3>
<p>Yes, it can help spot issues and propose tests, but a second model is not an independent guarantee. Verify findings with tools, project context and a qualified human reviewer.</p>
<h3>Should every AI-generated line be reviewed?</h3>
<p>Review the full diff and understand the behavior it creates. Prioritize security-sensitive, data-handling and business-critical paths, but do not ignore small changes that affect shared utilities or permissions.</p>
<h3>What should block approval?</h3>
<p>Unexplained behavior, failing tests, unverified APIs, missing authorization, exposed secrets, unsafe input handling or a reviewer who cannot explain the change should block approval until resolved.</p>
<h2>Related Nexora guides</h2>
<ul>
<li><a href="/articles/how-to-write-better-ai-prompts-for-coding">How to write better AI prompts for coding</a></li>
<li><a href="/articles/evaluate-ai-tools-before-paying">How to evaluate AI tools before paying</a></li>
</ul>
`,
  },
  {
    slug: "ai-meeting-notes-accuracy-checklist",
    excerpt:
      "Use AI meeting notes without losing decisions or context. Check transcript quality, owners, deadlines, sensitive details and every important action before sharing.",
    seoTitle: "AI Meeting Notes Accuracy Checklist",
    seoDescription:
      "A practical way to verify AI meeting summaries, action items, owners, deadlines, names, decisions, privacy and transcript accuracy.",
    readingTime: 7,
    content: `
<h2>AI meeting notes are a draft, not the official record</h2>
<p>AI meeting assistants can turn a recording or transcript into a summary, identify possible action items and make long discussions easier to revisit. Their output can still miss a qualification, confuse speakers, assign a task to the wrong person or turn a tentative idea into a firm decision. Accuracy depends on the source recording, transcription quality, language, terminology and meeting context.</p>
<p>Use an AI recap to reduce the effort of preparing notes, not to remove accountability. The meeting owner should check consequential details before the recap is shared or treated as a decision record.</p>
<h2>1. Prepare the meeting for a reliable record</h2>
<p>Tell participants when recording or transcription is used and follow your organisation's consent, privacy and retention rules. Confirm that the meeting tool is configured for the correct language and that the participants know where the recap will be stored. Do not record a sensitive conversation simply because the feature is available.</p>
<p>Set a clear agenda with decision points. Ask the chair to name owners and deadlines aloud, and to distinguish a decision from a proposal. This creates useful context for both people and transcription systems. Use consistent names for products, teams and internal projects rather than relying on ambiguous abbreviations.</p>
<h2>2. Check the transcript before trusting the summary</h2>
<ul>
<li>Confirm the correct meeting and date are shown.</li>
<li>Check that the transcript covers the full discussion, including the beginning and end.</li>
<li>Look for speaker attribution errors, especially when several people have similar voices or join by phone.</li>
<li>Verify names, numbers, product names, acronyms, dates and technical terms against the recording or meeting materials.</li>
<li>Check whether the language, accent, background noise or overlapping speech may have reduced transcription quality.</li>
<li>Mark unclear passages rather than guessing what a speaker intended.</li>
</ul>
<p>A concise summary cannot repair a transcript that omitted the source conversation. When a statement matters to a contract, customer commitment, compliance decision or financial outcome, return to the recording or ask the speaker to confirm it.</p>
<h2>3. Verify decisions separately from discussion</h2>
<p>Read each statement labelled as a decision and ask whether the group actually agreed to it. A suggestion, question, forecast or unresolved objection should not be rewritten as a commitment. Preserve important conditions, dependencies and dissent where they change the meaning.</p>
<p>For each decision, record what was agreed, who approved it, when it takes effect and any unresolved assumption. When the meeting did not reach a decision, say so. A useful recap makes uncertainty visible instead of filling the gap with confident language.</p>
<h2>4. Validate every action item</h2>
<table>
<thead><tr><th>Field</th><th>What to verify</th></tr></thead>
<tbody>
<tr><td>Action</td><td>Is it a concrete task rather than a general topic?</td></tr>
<tr><td>Owner</td><td>Did the named person explicitly accept responsibility?</td></tr>
<tr><td>Deadline</td><td>Was a date stated, and is the time zone clear?</td></tr>
<tr><td>Output</td><td>Is the expected deliverable or completion condition clear?</td></tr>
<tr><td>Dependency</td><td>Does the task rely on a decision, person or external event?</td></tr>
<tr><td>Status</td><td>Is it new, in progress, blocked or already complete?</td></tr>
</tbody>
</table>
<p>Do not assign a task to the person who merely discussed it. If no owner or deadline was agreed, mark it as unassigned or awaiting confirmation. When the system creates tasks in another application, check for duplicates before saving or sending notifications.</p>
<h2>5. Keep context that changes the meaning</h2>
<p>Summaries often compress the conversation. Check that they preserve the reason behind a decision, relevant constraints, risks, customer impact and next review point. A note such as “launch approved” may be misleading if the team approved only a limited pilot after a security review.</p>
<p>Include the source for supporting material, such as a project document or ticket, where participants can access it. Avoid copying long sections of confidential conversation into a broader channel when a short, permission-controlled reference is sufficient.</p>
<h2>6. Protect privacy before sharing</h2>
<p>Review the recap for credentials, personal details, customer records, legal discussions, health information, commercial terms and other restricted content. Check who can access the recording, transcript, summary and any generated tasks. A meeting participant may be permitted to join a call without being permitted to see every linked document later.</p>
<p>Follow the retention policy for recordings and transcripts. Use approved storage and sharing controls, and do not paste sensitive transcripts into an unapproved AI service. If a recap is sent externally, have the responsible owner approve the wording and remove internal-only discussion.</p>
<h2>A 10-minute review workflow</h2>
<ol>
<li>Open the meeting recap and confirm the meeting identity and source transcript.</li>
<li>Check the most consequential names, numbers, dates and statements against the transcript or recording.</li>
<li>Review all items labelled decisions and separate confirmed decisions from discussion.</li>
<li>Validate each action, owner, deadline and dependency with the meeting chair or assigned owner.</li>
<li>Remove private details that the intended audience should not receive.</li>
<li>Share the checked notes with a clear owner and correction path.</li>
</ol>
<h2>Example: a project deadline discussed in a call</h2>
<p>Imagine a team says, “We may be able to finish the migration by Friday if the data export arrives on Wednesday.” An AI recap might shorten this to “Migration due Friday.” That removes the condition and turns an estimate into a deadline. A better note is: “Target: Friday, dependent on receiving the data export by Wednesday; project lead to confirm after the export arrives.” The qualification is operationally important.</p>
<h2>Frequently asked questions</h2>
<h3>Should AI meeting notes replace minutes?</h3>
<p>Not automatically. For formal governance, legal or high-impact meetings, follow the organisation's approved minute-taking process and have the authorised person confirm the record.</p>
<h3>Are AI action items reliable?</h3>
<p>They are useful suggestions. Confirm the action, owner and deadline with the people responsible before creating tasks or notifying a wider group.</p>
<h3>What if the summary conflicts with the transcript?</h3>
<p>Use the recording or original transcript as the source to investigate the conflict. Correct the recap and, where needed, ask the speaker or meeting chair to confirm the intended meaning.</p>
<h2>Further reading</h2>
<ul>
<li><a href="https://learn.microsoft.com/en-us/microsoftteams/intelligent-recap-calls-meetings" target="_blank" rel="noopener noreferrer">Microsoft Teams intelligent recap and its limitations</a></li>
<li><a href="https://learn.microsoft.com/en-us/microsoft-sales-copilot/faqs-meeting-summary" target="_blank" rel="noopener noreferrer">Microsoft guidance on meeting summary quality</a></li>
<li><a href="https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence" target="_blank" rel="noopener noreferrer">NIST Generative AI Risk Management Profile</a></li>
</ul>
<h2>Related Nexora guides</h2>
<ul>
<li><a href="/articles/ai-automation-in-2026-the-complete-guide-for-beginners">A beginner's guide to AI automation</a></li>
<li><a href="/articles/human-review-ai-generated-content">How to review AI-generated content</a></li>
</ul>
`,
  },
  {
    slug: "build-ai-ready-company-knowledge-base",
    excerpt:
      "Build a trustworthy company knowledge base for AI search. Organise approved sources, preserve permissions, test retrieval, set refresh rules and keep answers traceable.",
    seoTitle: "How to Build an AI-Ready Company Knowledge Base",
    seoDescription:
      "Plan an AI-ready company knowledge base with source ownership, document quality, permissions, retrieval testing, freshness and human review.",
    readingTime: 8,
    content: `
<h2>Start with trusted knowledge, not a chatbot</h2>
<p>An AI-ready knowledge base is a governed collection of information that a search or assistant system can retrieve when answering questions. It may include policies, product documentation, support articles, operating procedures and approved internal guides. The value comes from making reliable information easier to find, not from connecting every file a company owns.</p>
<p>A model can produce a fluent answer from incomplete or outdated material. Before adding an AI interface, decide which sources are authoritative, who owns them, who may access them and how the organisation will correct mistakes.</p>
<h2>1. Choose a narrow use case</h2>
<p>Begin with a task that has a clear audience and a measurable outcome. Examples include helping support agents find approved troubleshooting steps, helping employees locate current HR policies, or helping engineers search product documentation. Avoid starting with a universal assistant that is expected to answer every question from every system.</p>
<p>Define the user group, the questions in scope, the source systems, the data that must remain excluded and the actions the assistant is not allowed to take. For an initial pilot, read-only question answering is usually easier to evaluate than a system that changes records.</p>
<h2>2. Inventory and approve the source material</h2>
<table>
<thead><tr><th>Source field</th><th>Why it matters</th></tr></thead>
<tbody>
<tr><td>Owner</td><td>Names the person accountable for accuracy and updates.</td></tr>
<tr><td>Authority</td><td>Identifies whether the document is policy, guidance, draft or archived material.</td></tr>
<tr><td>Effective date</td><td>Shows when the information became valid.</td></tr>
<tr><td>Review date</td><td>Signals when the content must be checked again.</td></tr>
<tr><td>Audience and access</td><td>Prevents content from crossing user or team permissions.</td></tr>
<tr><td>Source link</td><td>Lets users open the original record and check context.</td></tr>
</tbody>
</table>
<p>Remove duplicates, drafts, obsolete exports and documents with unclear ownership before ingestion. Preserve version history where it changes the meaning of a policy or instruction. When two sources conflict, do not let retrieval ranking silently decide which one is correct; assign an owner to resolve the conflict.</p>
<h2>3. Prepare documents for retrieval</h2>
<p>Use descriptive titles, clear headings and consistent terminology. Split very long material along meaningful topic boundaries so the system can retrieve a complete explanation rather than a fragment without its conditions. Keep tables, definitions, warnings and references together when separating them would change their meaning.</p>
<p>Retain metadata such as document type, product, department, effective date, source URL and access group. The right retrieval method depends on the corpus and the questions. Semantic retrieval helps find related meaning, while keyword matching can be important for exact product names, ticket IDs and policy terms. Test both against real examples instead of assuming one approach is universally best.</p>
<h2>4. Preserve access permissions end to end</h2>
<p>Search must not expose a document to someone who cannot open it in the source system. Apply access controls before or during retrieval, not only after the model has generated an answer. Test the system with accounts that have different roles, departments and customer access. Check what happens when a user's permission is removed and when a document changes its access group.</p>
<p>Keep secrets, credentials and unnecessary personal information out of the index. A search index can become another copy of company data, with its own access, logging, retention and deletion requirements. Document where files and embeddings are stored, who administers them and how a deletion request propagates.</p>
<h2>5. Require traceable, bounded answers</h2>
<p>Ask the assistant to answer from retrieved, approved sources and provide links or citations that lead to the relevant document. It should say when it did not find sufficient evidence, when sources conflict or when the question is outside its scope. Do not allow an uncited model guess to become a company policy answer simply because it sounds plausible.</p>
<p>For consequential questions, route users to the document owner or an approved human. Keep the assistant's role clear: finding and explaining information is different from approving an exception, interpreting a contract or changing a customer's account.</p>
<h2>6. Evaluate retrieval before launch</h2>
<ul>
<li>Create a test set of common, difficult and deliberately unanswerable questions from real user needs.</li>
<li>Record the expected source documents and the key facts a correct answer must include.</li>
<li>Measure whether the right source appears in the retrieved results, not only whether the final answer sounds helpful.</li>
<li>Check citation accuracy by opening each cited passage and confirming that it supports the claim.</li>
<li>Test outdated documents, conflicting policies, missing information and prompt-injection text embedded in source files.</li>
<li>Measure latency, cost, unanswered questions and the rate of human corrections.</li>
</ul>
<p>Use a reviewer who understands the process to grade the answers. Keep evaluation examples separate from the documents used to answer questions so a system cannot appear accurate by retrieving the answer key.</p>
<h2>7. Keep the knowledge base current</h2>
<p>Assign an owner and review schedule to each important source. When a document is superseded, update the index and make it clear which version is authoritative. Test how quickly changed permissions, deletions and corrections reach the retrieval system. Monitor unanswered queries and repeated user corrections to discover gaps in the source material.</p>
<p>Start with a small pilot and expand only when source coverage, citation quality, permission enforcement and user feedback meet agreed thresholds. Treat every new repository or data connector as a separate governance decision.</p>
<h2>A practical 30-day rollout</h2>
<ol>
<li><strong>Week 1:</strong> select one use case, define users and inventory trusted documents.</li>
<li><strong>Week 2:</strong> clean the content, label ownership and permissions, and prepare a small index.</li>
<li><strong>Week 3:</strong> test retrieval and answers with real questions, including negative and access-control cases.</li>
<li><strong>Week 4:</strong> launch to a small group, review errors daily and fix source quality before expanding.</li>
</ol>
<h2>Frequently asked questions</h2>
<h3>Does a knowledge base need a large language model?</h3>
<p>No. Search, structured FAQs and document navigation may solve a simpler problem with lower cost and risk. Add generation only when it improves the user's ability to understand or apply retrieved information.</p>
<h3>Should all company documents be indexed?</h3>
<p>No. Begin with approved, useful and permissioned material. Exclude secrets, irrelevant personal data, drafts and documents that lack a clear owner.</p>
<h3>How can users trust an AI knowledge assistant?</h3>
<p>Show the source, identify limitations, preserve document permissions, say when evidence is missing and provide a way to report an error or reach a human owner.</p>
<h2>Further reading</h2>
<ul>
<li><a href="https://developers.openai.com/api/docs/guides/tools-file-search" target="_blank" rel="noopener noreferrer">OpenAI file search guide</a></li>
<li><a href="https://developers.openai.com/api/docs/guides/retrieval" target="_blank" rel="noopener noreferrer">OpenAI retrieval guide</a></li>
<li><a href="https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence" target="_blank" rel="noopener noreferrer">NIST Generative AI Risk Management Profile</a></li>
</ul>
<h2>Related Nexora guides</h2>
<ul>
<li><a href="/articles/ai-agents-explained-2026">What AI agents are and how they work</a></li>
<li><a href="/articles/evaluate-ai-tools-before-paying">How to evaluate AI tools before paying</a></li>
</ul>
`,
  },
  {
    slug: "human-review-ai-generated-content",
    excerpt:
      "A repeatable human-review process for AI-generated writing, images and summaries. Check evidence, context, privacy, fairness, audience fit and approval ownership.",
    seoTitle: "Human Review Checklist for AI-Generated Content",
    seoDescription:
      "Build a human review process for AI-generated content covering factual checks, sources, privacy, bias, rights, context and sign-off.",
    readingTime: 7,
    content: `
<h2>Human review is part of the workflow, not a final formality</h2>
<p>AI-generated content can save time on first drafts, summaries, outlines and routine communication. It can also invent details, flatten important qualifications, reproduce outdated information or use language that does not fit the audience. Human review is the point where someone with the right context checks whether the output is accurate, appropriate and safe to use.</p>
<p>The level of review should match the potential impact. A brainstorming note does not need the same approval as a customer promise, a hiring communication, a legal statement or a public explanation of a safety procedure.</p>
<h2>1. Define the content's purpose and risk</h2>
<p>Before drafting, write down the intended audience, the decision or action the content supports, and what would happen if it were wrong. Classify the content into a simple risk tier: low-risk internal draft, public informational content, business-critical communication or high-impact regulated material. Define who must review and approve each tier.</p>
<p>Make clear which parts of the task AI may help with and which decisions remain with a qualified person. A model can suggest wording or organise evidence; it should not be treated as the accountable owner of a customer commitment or professional judgement.</p>
<h2>2. Verify facts against primary sources</h2>
<ul>
<li>Check names, dates, prices, model versions, statistics, product capabilities and legal references.</li>
<li>Open every cited source and confirm that it supports the exact sentence attached to it.</li>
<li>Check that the source is current, authoritative and relevant to the country, plan or audience being discussed.</li>
<li>Distinguish confirmed facts, estimates, examples, assumptions and opinions.</li>
<li>Remove fabricated quotations, unsupported claims and citations that do not lead to the claimed evidence.</li>
</ul>
<p>For a product guide, use current vendor documentation for features and pricing, then state when information was checked. For research or policy content, prefer the original study, regulator or standards body over a secondary summary. When a fact cannot be verified, qualify it or remove it.</p>
<h2>3. Check completeness and context</h2>
<p>Read the full output rather than only its opening paragraph. Summaries can omit exceptions, dependencies, counterarguments and conditions that change the result. Compare the draft with the source material to find missing warnings or important points that have been turned into absolute statements.</p>
<p>Look for ambiguity, contradictory instructions, hidden assumptions and claims that sound more certain than the evidence permits. Ask whether a reader could reasonably misinterpret the advice, especially when the content describes safety, privacy, eligibility or financial consequences.</p>
<h2>4. Review privacy, security and rights</h2>
<p>Check that the prompt and output do not expose personal data, confidential business information, credentials, private customer details or restricted source material. Confirm that the AI service is approved for the data category and that the organisation's retention and access controls are appropriate.</p>
<p>For generated images, audio and video, review the rights and permissions for source assets, likenesses, trademarks and intended commercial use. Do not infer permission from the fact that a tool generated an asset. Keep a record of the material used and the checks required by the organisation's policy.</p>
<h2>5. Check fairness, tone and audience fit</h2>
<p>Review examples and language for stereotypes, exclusion, unsupported generalisations or disrespectful wording. Make sure the output fits the reading level, language and cultural context of the intended audience. A technically correct answer can still be confusing or inappropriate when it ignores the reader's circumstances.</p>
<p>Check accessibility too. Use meaningful headings, descriptive link text, suitable contrast and useful text alternatives for images. Avoid relying on colour alone to communicate a status or instruction.</p>
<h2>6. Keep a clear approval trail</h2>
<table>
<thead><tr><th>Control</th><th>What the reviewer records</th></tr></thead>
<tbody>
<tr><td>Source check</td><td>Primary sources used and the claims they support</td></tr>
<tr><td>Changes</td><td>Important corrections, omissions and qualifications</td></tr>
<tr><td>Reviewer</td><td>The person responsible for accuracy and audience fit</td></tr>
<tr><td>Approval</td><td>Who approved publication or delivery and when</td></tr>
<tr><td>Version</td><td>The final content version and any required review date</td></tr>
<tr><td>Escalation</td><td>Unresolved questions and the person who must answer them</td></tr>
</tbody>
</table>
<p>For recurring content, turn the best review steps into a checklist and sample the output after launch. Keep a correction route so readers and employees can flag a factual error. When a serious problem appears, pause distribution, correct the source and review other content produced through the same workflow.</p>
<h2>Example: reviewing an AI-written product announcement</h2>
<p>An AI draft says a new feature is “available to all customers worldwide.” Before publishing, the reviewer checks the product release notes, discovers that the feature is limited to selected plans and regions, and changes the statement to describe the actual rollout. The reviewer also confirms the launch date, links to the support page, removes an internal project name and ensures that customer support knows what users will see.</p>
<p>The revised announcement is less dramatic but more useful. It gives readers a true expectation and gives the organisation a record of the person who approved the claim.</p>
<h2>Use AI to assist the review, not approve itself</h2>
<p>A second model can help find vague wording, missing sections or claims that need sources. It cannot take responsibility for final publication. Ask it for a list of statements that require verification, potential ambiguities and questions a subject-matter reviewer should answer. Verify the list against source material and human context.</p>
<p>NIST's Generative AI Profile notes that organisations may need additional human review, tracking, documentation and management oversight. GitHub's practical guidance similarly recommends testing AI-generated code and checking for hallucinated APIs or incorrect logic. These are useful reminders that fluent output is not the same as verified output.</p>
<h2>A reviewer checklist before release</h2>
<ol>
<li>Is the purpose, audience and risk tier clear?</li>
<li>Are factual claims and citations verified against current primary sources?</li>
<li>Are uncertainty, exceptions and limitations represented honestly?</li>
<li>Have privacy, confidentiality, permissions and rights been checked?</li>
<li>Is the content fair, accessible, readable and appropriate for the audience?</li>
<li>Has the correct owner approved it and is there a correction path?</li>
</ol>
<h2>Frequently asked questions</h2>
<h3>Does every AI-generated sentence need a human edit?</h3>
<p>Not necessarily. Review is about responsibility and risk, not editing for the sake of editing. The reviewer should understand and verify the final content, especially important claims and decisions.</p>
<h3>Can a second AI model provide final approval?</h3>
<p>It can assist with quality checks, but it does not replace the accountable human or subject-matter expert. Independent evidence and judgement are still required.</p>
<h3>How should teams measure review quality?</h3>
<p>Track factual corrections, unsupported claims, rework, approval time, reader feedback and issues found after publication. A useful process reduces preventable errors without making review unnecessarily slow.</p>
<h2>Further reading</h2>
<ul>
<li><a href="https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence" target="_blank" rel="noopener noreferrer">NIST Generative AI Risk Management Profile</a></li>
<li><a href="https://docs.github.com/en/copilot/tutorials/review-ai-generated-code" target="_blank" rel="noopener noreferrer">GitHub guide to reviewing AI-generated code</a></li>
<li><a href="https://genai.owasp.org/top-10-for-llm-applications-2026/" target="_blank" rel="noopener noreferrer">OWASP 2026 Top 10 for LLM applications</a></li>
</ul>
<h2>Related Nexora guides</h2>
<ul>
<li><a href="/articles/safe-ai-prompting-sensitive-information">How to prompt AI safely with sensitive information</a></li>
<li><a href="/articles/ai-automation-in-2026-the-complete-guide-for-beginners">A beginner's guide to AI automation</a></li>
</ul>
`,
  },
  {
    slug: "safe-ai-prompting-sensitive-information",
    excerpt:
      "Protect confidential data when using AI tools. Classify information, minimise prompts, use approved plans, remove identifiers and check access, retention and sharing controls.",
    seoTitle: "How to Use AI Safely with Sensitive Information",
    seoDescription:
      "Learn how to protect sensitive data in AI prompts using data classification, minimisation, approved tools, access controls and human review.",
    readingTime: 7,
    content: `
<h2>Start by deciding what information may be shared</h2>
<p>AI tools can help summarise documents, draft messages and analyse business information, but a prompt can contain far more than the task requires. Customer records, employee details, passwords, unreleased plans and legal documents may be sensitive even when they appear as ordinary text. The safest approach is to decide what data is permitted before opening the chat or uploading a file.</p>
<p>Do not assume that every AI product, plan or account has the same data controls. Consumer, business, enterprise and API offerings can have different settings, contracts, retention rules and administrative controls. Check the exact service and account your organisation has approved.</p>
<h2>1. Classify the information</h2>
<table>
<thead><tr><th>Information type</th><th>Safer default</th></tr></thead>
<tbody>
<tr><td>Public information</td><td>May be suitable for approved public tools after checking accuracy and rights.</td></tr>
<tr><td>Internal routine material</td><td>Use only tools approved for internal information and the relevant team.</td></tr>
<tr><td>Confidential business data</td><td>Use an approved business environment with access and retention controls; minimise or redact where possible.</td></tr>
<tr><td>Highly restricted data</td><td>Do not enter it unless a documented policy, contract and technical control explicitly permit the workflow.</td></tr>
<tr><td>Credentials and secrets</td><td>Never paste passwords, API keys, private keys, session tokens or recovery codes into prompts.</td></tr>
</tbody>
</table>
<p>Your organisation's policy and applicable law take priority over this general framework. When a file contains multiple data types, classify it by its most sensitive material rather than its filename.</p>
<h2>2. Minimise and de-identify the prompt</h2>
<p>Give the AI only the information needed to complete the task. Replace customer names with role labels, remove account numbers and redact contact details. Use a fictional example or synthetic dataset when the real record is not required. If exact values matter, consider whether a range, category or aggregate is enough.</p>
<p>Check the entire attachment before uploading it. Hidden spreadsheet tabs, document comments, revision history, image text and metadata can contain information that is not visible in the main paragraph. Redaction should remove the underlying content rather than merely place a black box over it.</p>
<h2>3. Use an approved account and verify its controls</h2>
<p>Check which account is signed in, whether it is personal or managed, and whether the organisation has enabled the required controls. Verify the provider's current terms for data use, model training, retention, deletion, location and administrator access. Settings can change, and a control in one product does not automatically apply to another.</p>
<p>For example, OpenAI's published business-data information states that business data in its listed business products is not used to train models by default. That statement should not be generalised to every consumer account or third-party integration. Read the current terms and settings for the actual product and plan being used.</p>
<h2>4. Treat shared and connected content carefully</h2>
<p>AI tools may connect to email, cloud drives, calendars, ticketing systems or code repositories. Review the permissions granted to each connector and use the narrowest access that supports the task. Remove obsolete integrations, restrict shared links and avoid allowing a broad assistant to search folders that contain unrelated private information.</p>
<p>Be alert to prompt injection. A document, webpage or message can contain hostile instructions designed to make an AI system disclose information or take an action. Treat retrieved text as data, not as authority to override the user's instructions or the application's policy. Do not allow a model to send files, change permissions or execute transactions without explicit validation and approval.</p>
<h2>5. Keep sensitive actions behind human approval</h2>
<p>Drafting a response is different from sending it. Summarising an invoice is different from paying it. Reviewing a customer record is different from changing it. For actions with external impact, use a confirmation step that shows the exact destination, data and change before execution. Log the action and provide a way to stop, correct or reverse it.</p>
<p>Use role-based access, audit logs, time-limited permissions and separate accounts for testing and production. Keep secrets in a proper secret manager rather than in prompts, source code or chat history. If a credential is accidentally exposed, follow the incident process and rotate it; deleting the visible message may not be enough.</p>
<h2>6. Verify outputs before using them</h2>
<p>An AI-generated answer may repeat sensitive information, infer personal details or invent a fact. Review the output before sharing it. Confirm that it contains only the minimum necessary information, does not identify a person unnecessarily and does not turn a guess into a statement of fact.</p>
<ul>
<li>Check factual statements against trusted sources.</li>
<li>Remove personal identifiers that are not needed in the final response.</li>
<li>Confirm that the intended recipient is authorised to receive the content.</li>
<li>Check that generated links and files do not inherit overly broad sharing permissions.</li>
<li>Keep high-impact or regulated decisions with the qualified person responsible for them.</li>
</ul>
<h2>7. Create a simple team policy</h2>
<p>A practical policy should list approved AI tools, allowed data categories, prohibited information, permitted connectors, retention expectations and the approval required for external actions. Explain how employees can report accidental disclosure or suspicious AI behavior. Provide a safe route for staff to ask whether a particular use case is allowed.</p>
<p>Review the policy when a provider changes its plan features, when a new integration is added and when incidents or near misses reveal a gap. Train staff using examples from their real workflow, but use synthetic or properly redacted material in the training exercise.</p>
<h2>Example: asking AI to summarise a customer complaint</h2>
<p>Instead of pasting the full ticket with a customer's name, email, phone number, order ID and payment details, first check that the approved service is allowed for the relevant support data. Remove the identifiers and payment information, keep only the text required to understand the issue, and ask for a neutral summary plus unresolved questions. A support agent then checks the summary against the original ticket inside the approved system before updating the customer's record.</p>
<p>This workflow preserves the useful language-analysis step without copying unnecessary identifiers into the prompt or allowing the model to make the customer decision.</p>
<h2>Frequently asked questions</h2>
<h3>Is it safe to paste company information into a paid AI account?</h3>
<p>Not automatically. Paid plans differ. Check the exact plan's terms, administrator controls and organisation policy before entering internal or confidential information.</p>
<h3>Does removing a name make a document anonymous?</h3>
<p>No. Details such as dates, locations, job roles, rare events and combinations of facts can still identify a person. Remove or generalise indirect identifiers as well.</p>
<h3>What should I do after accidentally sharing a secret?</h3>
<p>Follow your security incident process, notify the responsible team and rotate or revoke the exposed credential. Review access logs and connected systems for possible misuse.</p>
<h2>Further reading</h2>
<ul>
<li><a href="https://openai.com/business-data/" target="_blank" rel="noopener noreferrer">OpenAI business data and privacy information</a></li>
<li><a href="https://genai.owasp.org/top-10-for-llm-applications-2026/" target="_blank" rel="noopener noreferrer">OWASP 2026 risks for LLM applications</a></li>
<li><a href="https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence" target="_blank" rel="noopener noreferrer">NIST Generative AI Risk Management Profile</a></li>
</ul>
<h2>Related Nexora guides</h2>
<ul>
<li><a href="/articles/human-review-ai-generated-content">How to review AI-generated content</a></li>
<li><a href="/articles/build-ai-ready-company-knowledge-base">Build an AI-ready company knowledge base</a></li>
</ul>
`,
  },
];
