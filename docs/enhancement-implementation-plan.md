# Talk2DB enhancement implementation plan

**Status:** Proposed roadmap, dated 2026-12-01

**Related plan:** [Product validation and profitability roadmap](product-roadmap.md)

This document translates the product strategy into engineering and launch work. It assumes a small team of one or two engineers and a founder/product owner. Calendar ranges are estimates; customer evidence and the phase gates below decide whether later work starts.

## Implementation status — 2026-12-01

This update completes the first security foundation slice of Phase 1:

- User SQL execution and database browsing/profiling reads now run in PostgreSQL read-only transactions with the existing statement timeout.
- New connection secrets use versioned AES-256-GCM. Existing CBC records remain readable and are upgraded on access; key IDs and an optional previous key support staged rotation.
- Scheduled report jobs now use the shared encrypted-connection and read-only query path, revalidate SQL, cap returned rows, and escape report content in email HTML.
- SQL safety checks reject additional PostgreSQL side-effect functions, with disposable-database regression coverage.

Phase 1 still needs a guided read-only-role setup and permission check, consistent row limits/cancellation on every query route, parser-backed SQL validation and schema allowlists, a customer-question accuracy benchmark, and answer provenance/clarification UX. The public Selenium suite does not cover authenticated customer database workflows. The reporting review also found no cron dispatcher that enqueues due schedules, so saved schedule fields do not yet prove end-to-end recurring delivery.

Semantic definitions, alerts, paid entitlements, and billing remain behind the customer-validation gates in the roadmap. This code update does not claim that those later phases are implemented or that the product is profitable; that requires paid-pilot evidence and observed cost/retention data.

## Product direction

### Target customer hypothesis

Start with small SaaS and commerce teams whose operational data is already in PostgreSQL, including managed PostgreSQL services such as Supabase or Neon. The buyer is likely a founder, operations lead, or finance/growth lead. The initial job to test is answering and sharing a recurring revenue, customer, or operations question without waiting for an analyst.

Keep this as a hypothesis until interviews and paid pilots support it. Do not market every persona or database engine at once.

### Promise to test

> Ask a business question, verify the SQL and result, then share or schedule the answer safely.

The product’s advantage should come from trustworthy answers and a repeatable workflow. Natural-language-to-SQL alone is already present in free and paid analytics products. Current public pricing and feature references include [Metabase](https://www.metabase.com/pricing), [Hex](https://hex.tech/pricing/), and [ThoughtSpot](https://www.thoughtspot.com/pricing). Treat their current plans as market context, not proof that Talk2DB customers will pay a particular price.

## Existing product baseline

The repository already has these foundations. Enhance them before adding parallel versions:

| Area | Existing foundation | Planned enhancement |
|---|---|---|
| Querying | Chat, Query Studio, SQL execution, schema context, result tables | Semantic business definitions, answer evidence, ambiguity handling, accuracy evaluation |
| Data access | PostgreSQL connection records, encrypted connection strings, connection testing, SQL safety checks | Enforced least privilege, stronger SQL validation, secret rotation, access review |
| Collaboration | Teams, owner/editor/viewer roles, shared queries and dashboards | Workspace-level usage, permission tests, customer-facing sharing only after demand |
| Reporting | Report Builder, saved reports, cron persistence endpoint, BullMQ report processor | Add the missing cron dispatcher, timezone-aware schedule UX, delivery history, retries, KPI threshold alerts |
| Governance and cost | AuditLog, LlmUsage, `/api/usage` | Workspace-level cost ledger, quotas, retention controls, administrative audit views |
| Data quality | Table profiler, upload parsing/comparison, charts | Recurring KPI monitoring and stronger result validation for the selected use case |
| Commercial | Accounts and usage groundwork | Paid plans, billing, entitlements, cancellations, pricing experiments |

Before implementation, verify each listed capability in the deployed environment. A model, route, or worker in the repository does not by itself prove that the full customer workflow is reliable.

## Delivery phases

### Phase 0 — Customer discovery and baseline

**Timing:** Weeks 1–2

**Goal:** Pick one buyer and one repeated job before expanding the feature set.

**Work**

- Interview 15–20 target buyers about their most recent reporting task, current tools, time/cost, data access policy, and purchase authority.
- Observe 5 users completing the task using the current demo, then 5 using a disposable or read-only PostgreSQL database.
- Recruit at least 5 design partners and present an actual paid-pilot offer to at least 3.
- Record onboarding completion, time to first useful result, answer corrections, saved/shared results, and support time.
- Build a consented or synthetic benchmark of at least 50 natural-language questions with expected result semantics, not just expected SQL strings.

**Exit gate**

- A clear recurring problem appears in at least 10 of 15 interviews.
- At least 3 buyers accept a paid pilot or make a concrete purchase commitment.
- At least 4 of 5 observed first-time users reach a useful answer in under 5 minutes.

If the gate fails, change the customer segment or use case before starting broad feature work.

### Phase 1 — Trusted database access and query correctness

**Timing:** Weeks 2–6

**Goal:** Make database connection and query execution safe enough for real pilot data.

**Work**

1. **Least-privilege connection setup**
   - Add a guided PostgreSQL read-only setup path and verify the connected role’s permissions.
   - Explain the required privileges and recommend a read replica where appropriate.
   - Run generated queries inside a read-only transaction with statement timeout, row cap, and cancellation support.
   - Keep destructive SQL rejected even when the database role is read-only.

2. **SQL validation review**
   - Review the current SQL safety implementation against CTEs, nested statements, comments, quoted identifiers, dangerous functions, system catalogs, and prompt-injection attempts.
   - Evaluate an AST-based validator or another parser-backed approach for PostgreSQL. Keep a regression case for every bypass or false rejection found.
   - Make the execution policy explicit: one read-only statement, approved schemas/tables, bounded runtime and result size.

3. **Connection secret protection**
   - Review the existing AES-256-CBC connection-string encryption and define a versioned authenticated-encryption format, such as AES-256-GCM.
   - Support decrypting existing records during a staged migration; re-encrypt on successful access, then remove the legacy path after verification.
   - Document key rotation, backup recovery, environment separation, deletion, and incident steps before onboarding production data.

4. **Answer verification and recovery**
   - Show the generated SQL, tables/columns used, execution status, row count, and a concise explanation beside the result.
   - Ask a clarifying question when metric definitions, date ranges, or table relationships are ambiguous.
   - Make database errors actionable without exposing secrets, raw connection strings, or unnecessary customer data.

**Acceptance checks**

- Every query in the security regression set is either safely executed as read-only or rejected before reaching the database.
- No pilot requires a production database role with write access.
- At least 90% of the approved benchmark questions return the expected result semantics on supported schemas; every failure is recorded and reviewed.
- No connection secrets appear in application logs, analytics events, or API error responses.

### Phase 2 — Semantic layer and answer-quality system

**Timing:** Weeks 4–8

**Goal:** Make answers match how each business defines its metrics.

**Build**

- Add workspace-owned metric definitions with a name, business description, approved SQL/expression, dimensions, date field, synonyms, sample questions, owner, and version.
- Start with a simple admin/owner editor; do not build a generic visual modeling language until pilots show that users need it.
- Retrieve relevant definitions and schema context for a question. Prefer the approved metric definition over guessing a calculation from column names.
- Show the selected metric definition and let users inspect, edit, and rerun the resulting SQL.
- Store question outcome feedback (useful, wrong metric, wrong data, unsafe, or unclear) without storing result rows by default.
- Create a benchmark runner for generated SQL: correctness, safety, latency, token cost, and refusal/clarification behavior.

**Data model direction**

- Add `MetricDefinition` scoped to a workspace/team, with immutable version history or a revision table.
- Add `QueryFeedback` keyed to a user/workspace and query run; store a category and optional explanation, not full result data.
- Keep SQL definitions encrypted or otherwise access-controlled if they may contain customer-specific logic.
- Decide whether personal accounts and existing `Team` records share a `Workspace` abstraction before adding billing. Avoid a rushed migration of all existing records.

**Acceptance checks**

- Users can define and edit a business metric without editing source code.
- The benchmark reaches at least 90% result correctness and 100% rejection of known unsafe test cases before widening pilot access.
- For a metric defined by an owner, generated answers use that definition consistently across at least 10 paraphrased questions.
- Users can see which business definition and tables produced an answer.

### Phase 3 — Recurring reporting and alerts

**Timing:** Weeks 7–11

**Goal:** Turn a correct answer into a recurring workflow.

The app has a saved-report schedule field and endpoint plus a BullMQ report processor. During implementation review, no dispatcher was found to enqueue reports when their cron time arrives. Add and test that missing orchestration before treating scheduled delivery as an available customer feature; harden the same BullMQ path instead of introducing a second scheduler.

**Work**

- Add a schedule editor with local timezone, delivery target, enabled/paused state, next-run preview, and validation.
- Add run and delivery history: queued, started, succeeded, failed, retry count, and a sanitized error reason.
- Make jobs idempotent and safe to retry. Add alerting for a stopped worker or repeated delivery failure.
- Add KPI threshold rules only for metrics represented in the semantic layer: above/below threshold, percentage change, or missing data.
- Start with email. Add Slack or Microsoft Teams only after pilot customers request a specific integration.
- Send a short result summary with a link to the report; avoid emailing raw rows by default.

**Data model direction**

- Add an `AlertRule` tied to a saved report/metric and workspace, with threshold, cadence, timezone, and destinations.
- Add `ScheduledRun`/`DeliveryAttempt` records with idempotency keys, status, timing, and sanitized failure data.
- Keep per-destination secrets encrypted and workspace-scoped.

**Acceptance checks**

- Schedule behavior is correct across daylight-saving changes, timezone changes, pause/resume, deletion, retries, and duplicate queue delivery.
- A failed job is visible to its owner and does not leak data to another workspace.
- Pilot users can state which weekly decision the scheduled result helps them make.
- Delivery success and notification opt-out are measured before a general release.

### Phase 4 — Team plans, usage controls, and paid pilot

**Timing:** Weeks 9–14

**Goal:** Charge for repeated team value while keeping AI and support costs predictable.

**Work**

- Select the billing unit: personal workspace for solo use and a team workspace for shared use. Map existing `User`, `Team`, and `TeamMember` behavior before changing data ownership.
- Add server-side entitlements for seats, connected databases, scheduled runs, saved metrics, and AI usage. Never rely only on hiding buttons in the UI.
- Extend existing `LlmUsage` and `/api/usage` reporting to include estimated provider cost, workspace, feature, success, and retry count. Track query runtime and scheduled delivery costs too.
- Add workspace-level quotas, warning thresholds, admin visibility, and fair-use behavior. Let higher-tier users bring their own model key only if it simplifies cost and procurement.
- Add checkout, subscription state, invoice portal, plan change, failed-payment handling, cancellation, and webhook reconciliation after the billing provider is chosen.
- Test pricing with actual pilot buyers. Initial hypotheses: Solo $19–$29/month; Team $79–$149/month. Keep custom pricing for a proven need such as private deployment, SSO, or a support SLA.

**Acceptance checks**

- Plan limits are enforced on API routes and background jobs, including retries and scheduled work.
- Billing webhooks are idempotent and reconciled against provider state.
- At least 5 workspaces pay and remain through two billing cycles or make an annual commitment.
- Gross margin is at least 70% at observed usage, including model, hosting, email, and support costs.
- Paying workspaces return weekly and can identify the outcome they are paying for.

### Phase 5 — Self-serve onboarding and repeatable launch

**Timing:** Weeks 12–16

**Goal:** Reduce founder support and make first value repeatable.

**Work**

- Build one onboarding path: create workspace → connect PostgreSQL read-only user → verify connection → inspect schema → choose a metric template → run sample question → save/share or schedule.
- Provide a demo database and use-case templates for the validated segment. Keep templates small, tested, and easy to replace.
- Publish supported database/version matrix, privacy and retention page, setup guide, known limitations, pricing, and support contact.
- Add a guided explanation of how queries and data are handled. Do not claim SOC 2, HIPAA, or other certifications unless obtained and applicable.
- Add product analytics for connection completion, first successful answer, first saved/shared result, schedule creation, weekly return, upgrade, cancellation, and churn reason. Avoid capturing prompts or result data unless explicitly needed and consented.

**Acceptance checks**

- At least 4 of 5 new pilot workspaces self-onboard without staff intervention.
- Time to first useful answer and setup drop-off are measured in each release cohort.
- Support hours per active paid workspace remain within the threshold agreed during Phase 0.
- A customer can export or delete account/workspace data using a documented process.

### Phase 6 — Expansion, only after retention and payment

**Timing:** After paid retention is proven

**Goal:** Increase revenue without undermining the initial product’s focus.

Potential expansions to test in this order:

1. Agency workspaces: isolated customer environments, shared templates, client-ready branded reports, and separate billing/usage.
2. Embed/API: signed, tenant-scoped access, usage metering, rate limits, revocation, and documented integration support.
3. SSO, audit export, private networking, or self-hosted deployment when a qualified buyer ties them to a purchase.
4. Additional database engines only when multiple qualified customers require them and a full integration test matrix is funded.

Do not start expensive compliance certification, a broad connector catalog, or general-purpose dashboard rebuilding based only on feature requests or competitor lists. Require a paid opportunity or clear retention evidence.

## Cross-phase engineering and release requirements

### Automated checks

- Unit tests for SQL validation, metric resolution, entitlement rules, usage calculation, schedule parsing, timezone logic, and job idempotency.
- Disposable PostgreSQL integration tests for read-only role behavior, schema introspection, representative joins, timeouts, row limits, and tenant isolation.
- LLM evaluation tests with fixed prompts/responses and a curated set of expected result semantics; live provider tests must be separately controlled and cost-capped.
- Browser tests for onboarding, query correction, saving/sharing, report scheduling, alert setup, billing states, and access-denied paths.
- Security regression tests for prompt injection, cross-workspace resource IDs, log/response secret leakage, unsafe SQL, webhook spoofing, and quota bypass.
- Run lint, TypeScript, unit/integration tests, production build, and critical Selenium paths before each production release.

### Rollout

- Put semantic answers, alerts, billing limits, and new connection enforcement behind feature flags.
- Release first to internal/demo data, then 2–3 design partners, then the rest of the pilot cohort.
- Keep a rollback path for schema changes and connection encryption migration.
- Review incidents, wrong-answer reports, query costs, and failed scheduled jobs weekly.

### Core dashboard

Review these weekly by segment and plan:

- **Activation:** connected database, first successful query, time to first useful answer.
- **Quality:** benchmark correctness, unsafe-query rejection, user correction rate, answer usefulness feedback.
- **Retention:** weekly active workspaces, week-4 retained workspaces, saved/shared/scheduled outcomes.
- **Revenue:** paid conversion, expansion, cancellation reason, failed payments, revenue per workspace.
- **Economics:** model and infrastructure cost per successful answer, gross margin, support time, acquisition payback.

Keep the north star as **weekly active workspaces that successfully answer a business question and return the following week**. Do not use raw signups or total prompts as the main success measure.

## First ten implementation tickets after customer validation

1. Create the 50-question evaluation set and run it against the current query pipeline.
2. Add a disposable PostgreSQL fixture and security tests for read-only execution.
3. Complete a focused review of SQL validation bypasses and document the execution policy.
4. Add per-query provenance to the result UI: SQL, tables, row count, and explanation.
5. Add clarify/retry UX for ambiguous questions and recoverable DB errors.
6. Define the first 5–10 business metrics for the chosen customer segment.
7. Add versioned metric definitions and workspace authorization tests.
8. Add schedule run/delivery status and retry observability to the existing queue flow.
9. Instrument activation, repeat use, cost, support, and subscription-intent events without collecting customer result data by default.
10. Implement paid entitlements and billing only after multiple pilot buyers accept the proposed pricing.

## Decision gates

- **No repeated pain:** stop feature work and change segment or job.
- **Poor correctness:** pause expansion and invest in schema context, metric definitions, and evaluation.
- **No weekly return:** improve the recurring workflow before adding connectors or enterprise controls.
- **No payment commitment:** continue discovery, not billing implementation.
- **Negative margins:** change model routing, usage limits, or pricing before acquisition spend.
- **Enterprise blocker with a signed opportunity:** scope the requested security/deployment work and price it separately.

The existing [product roadmap](product-roadmap.md) holds the interview targets, pilot gates, and commercial validation milestones. This implementation plan should be updated after each phase with actual results, owners, and dates.
