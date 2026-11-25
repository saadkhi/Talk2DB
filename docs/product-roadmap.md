# Talk2DB: phased plan to validate and build a profitable product

## Product thesis

Talk2DB helps people get trustworthy answers from business databases without waiting for an analyst or writing SQL. The product already has a broad starting set of tools: natural-language query, SQL editing, schema exploration, charts, reports, profiling, saved work, and team support. The commercial risk is that a broad feature list is easy to copy; customers pay for reliable outcomes, safe access to their data, and a workflow they repeatedly use.

**Initial positioning hypothesis:** “A safe, self-serve data analyst for small teams whose operational data is in PostgreSQL.” Start with one buyer and one recurring job, such as weekly sales, customer, or operations reporting. Do not assume that this is the final niche; validate it with customer interviews and paid pilots.

**North-star metric:** weekly active workspaces that successfully answer a business question and return to do so the following week. Track successful query rate, repeat use, time to first useful result, paid conversion, gross margin, and support load alongside it.

## Phase 0 — Validate the buyer and painful job (Weeks 1–2)

### Work

- Interview 15–20 target users: founders, operations leads, and finance or growth managers at small PostgreSQL-backed businesses. Ask about their last reporting request, current workaround, delay, cost, data access rules, and who can approve a purchase.
- Observe 5 people using the existing demo and 5 using their own read-only database in a guided session. Record where they hesitate, get incorrect answers, or need help.
- Choose one initial use case and write down the buyer, user, trigger, measurable outcome, and current alternative. Candidate: weekly revenue and customer reporting for small commerce or SaaS teams.
- Ask for concrete pilot commitments, including price, data access, and a scheduled start date. Compliments and waitlist signups are not purchase evidence.
- Create an accuracy set of at least 50 real questions against representative schemas, with expected result semantics and edge cases.

### Exit gate

- At least 10 of 15 interviewees describe the same recurring problem without being prompted.
- At least 5 agree to a pilot and 3 accept a paid pilot proposal.
- A first-time user can reach a correct useful answer in under 5 minutes in at least 4 of 5 observed sessions.

If the gate fails, adjust the segment or job before expanding product scope.

## Phase 1 — Make the core answer dependable (Weeks 3–6)

### Build

- Improve schema context with foreign keys, column descriptions, example values, and user-defined business terms such as “active customer” or “net revenue.”
- Show generated SQL, the tables and fields used, row count, and a plain-language explanation. Let users edit and rerun.
- Add clear recovery paths for ambiguous questions, missing permissions, unsupported SQL, and database errors.
- Build a benchmark runner for the 50-question set. Score result correctness and safety, not just whether SQL parses. Keep a regression test for every discovered failure.
- Use a read-only database role, statement timeout, row cap, connection test, and query audit record. Review the current SQL validation and connection handling before making security claims.
- Align the supported database list across marketing, setup, and implementation. The current repo is PostgreSQL-centered; claim only engines that are tested end to end.

### Exit gate

- At least 90% of benchmark questions return the expected answer on supported schemas; safety tests reject all write and destructive query cases in the test set.
- At least 80% of pilot users rate their answer as useful without staff intervention.
- No pilot requires production write credentials.

## Phase 2 — Turn the answer into a repeatable workflow (Weeks 5–8)

### Build

- Save an answer as a reusable query or report with a title, owner, and business definition.
- Add scheduled delivery and threshold alerts only after users identify specific recurring reports. Start with email; add Slack or Teams based on pilot demand.
- Add workspace roles, query/report sharing, and an audit trail for who asked what and when.
- Provide CSV export and a shareable report view. Make clear that a generated narrative is based on the displayed query result.
- Instrument onboarding and product events: connection succeeded, first query, first correct result, save, share, schedule, return visit, upgrade, and churn reason.

### Exit gate

- At least 50% of activated pilot users return weekly for 4 consecutive weeks.
- At least 30% save, schedule, or share a result, showing the tool is part of a workflow rather than a one-off novelty.
- Median support time is below 30 minutes per active workspace per week.

## Phase 3 — Prove willingness to pay and unit economics (Weeks 7–10)

### Test pricing

Use price points as experiments, not promises. Offer:

- **Free evaluation:** demo data plus a short, limited trial on a connected database.
- **Solo:** a starting hypothesis of $19–$29 per month for one user and modest query volume.
- **Team:** a starting hypothesis of $79–$149 per month for a small workspace, shared reports, and scheduled runs.
- **Business:** custom quote only when a buyer needs SSO, private deployment, advanced governance, or a support commitment.

Test monthly and annual options with actual pilot buyers. Avoid “unlimited” AI usage until query costs and abuse are measured.

### Measure

- Revenue per workspace, paid conversion, trial-to-first-value, weekly retention, logo churn, expansion, and failed payments.
- Cost per successful answer: model tokens, database hosting/networking, background jobs, email, and support time.
- Gross margin by plan and by customer. Aim for at least 70% gross margin before scaling paid acquisition; change usage limits or model routing if cost grows with each active customer.
- Acquisition cost by channel and payback period. Start with founder-led sales, communities, and targeted demos; do not buy broad traffic before activation and retention are proven.

### Exit gate

- At least 5 paying workspaces retain through two billing cycles or commit to annual payment.
- At least 70% gross margin at observed usage and a credible path to recover acquisition cost within 12 months.
- Paid users return more often than free evaluators and can name the recurring outcome they are paying for.

## Phase 4 — Package, sell, and support (Weeks 11–13)

### Build and launch

- Create a short setup path: connect database, verify read-only permissions, inspect schema, run a sample question, and save/share the answer.
- Publish a plain security page covering what is stored, encryption, retention/deletion, provider/model processing, access controls, and incident contact. Have the implementation reviewed before making certifications or guarantees.
- Publish one use-case page, a short interactive demo, setup docs, pricing, and a support/contact path.
- Prepare onboarding emails and in-product prompts based on observed blockers, not generic feature tours.
- Add billing, plan limits, cancellation, and workspace-level usage visibility after price validation.

### Exit gate

- A new customer can self-onboard without founder intervention in at least 4 of 5 trials.
- Activation, retention, margin, and support metrics meet the prior gates for at least 6 weeks.
- At least one channel produces qualified pilot conversations repeatedly.

## Phase 5 — Scale only the proven path (After Week 13)

- Add another database engine only when several qualified buyers need it and the full test matrix is available.
- Add SSO, private networking, on-premises options, and compliance work only when a signed opportunity justifies their cost.
- Expand integrations, templates, and vertical-specific business definitions around the segment with the strongest retention and margin.
- Hire or spend on acquisition only when onboarding and support are repeatable and the unit economics are positive.

## First 30 days, in order

1. Select an initial customer segment hypothesis and recruit interviewees.
2. Run interviews and observed demo sessions; publish the findings and a go/no-go decision.
3. Recruit paid design partners before building another large feature.
4. Build the answer-quality benchmark and capture failures as regression cases.
5. Review database permissions, SQL safety, connection-secret storage, logs, and deletion behavior.
6. Fix the three biggest pilot blockers and begin measuring activation and weekly return use.

## Main risks and responses

| Risk | Response |
|---|---|
| Generated SQL is plausible but wrong | Show SQL and source context; benchmark expected results; ask clarification when ambiguous. |
| Customer data exposure or unsafe query | Read-only DB users, strict timeouts/limits, tenant isolation, secret handling review, and auditable access. |
| Feature breadth without repeat use | Focus on one buyer and recurring report; gate roadmap work on pilot evidence. |
| AI and support costs exceed revenue | Measure cost per successful answer; apply fair-use limits and route simple tasks to lower-cost models. |
| Long enterprise sales cycle | Start with small teams that can trial and buy directly; defer enterprise features until paid demand exists. |
| Database engine claims exceed implementation | Publish a tested compatibility matrix and verify every supported engine through browser and integration tests. |

## Commercial decision rule

Treat profitability as a hypothesis to test, not a forecast. Continue investing when customers repeatedly use the product, pay for a specific outcome, and leave enough margin after AI, infrastructure, and support costs. Narrow or reposition if users praise the demo but do not connect real data, return weekly, or pay.
