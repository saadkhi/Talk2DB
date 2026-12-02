GATE: OPEN 3 (rounds used up)

Waivers: none.

Open FAILs:

1. `visual-empty` — `#features` contains an inventory visual frame with no rendered canvas, SVG, or picture at 1440px; the checker sees only the frame ground.
2. `section-height` — the desktop Features section ends at 862px, 34px past the checker’s 828px safe-content limit.
3. `neighbour` — at 390px, 311px of the closing footer is visible below the FAQ section.

## Design direction

- **Kind:** software / PostgreSQL query workspace.
- **Deal:** soot and pale-lime palette (`#0f0f0f`, `#1a1a1a`, white, `#dafa9c`); Chivo and Chivo Mono; soft corners; centred navigation; statement footer; type-led close; space rhythm; pill buttons; dot mark. Lime signals actions and active states against a quiet dark workspace.
- **Hero:** centred PostgreSQL query workspace preview, with the included sample dataset and read-only query detail.
- **Ground/effect:** the planned grain shader was removed after a shader compile error. The hero now uses a static dark ground; no WebGL scene is active.
- **Moments:** liquid type on the hero title and letters assembling in the question-to-results section. No large scene is used.
- **Voice card:** direct, technical and calm; short factual sentences; name PostgreSQL where relevant; avoid invented prices, performance claims, testimonials and database support.

## Other checker notes

No copy-lint-specific WARNs or waivers were recorded. Additional consistency WARNs remain: the “Inspect query results” step heading does not name a product part; “Sign in” differs from the closing action; the Features section is 101 words outside UI mocks; the four nav labels do not match their destination headings; several small text labels and phone tap targets miss the checker’s thresholds; and the nav does not indicate the current section. These are warnings, not the three open gate FAILs above.

No assumed facts were flagged by the gate. “Talk2DB” is the existing product name; no new name was coined or searched. The app’s own sample data and HTML/CSS query previews provide the software visuals. No external photo stand-ins, client-provided image files or client-specific visual slots were used. Product screenshots from the final release would be useful to replace the representative preview data when available.

The homepage has no contact form, so there is no `.example` form stand-in. A canonical public domain was not provided; Next.js warned that `metadataBase` is unset and used `http://localhost:3000` for social metadata resolution. Set the production domain before release.

## Validation

| Check | Result |
| --- | --- |
| Taste browser/layout gate | `GATE: OPEN 3`; 3 FAILs listed above; 27 non-blocking WARNs |
| Taste performance, 1440px | 653.9 KiB transfer; 1,335.8 KiB parsed JS (FAIL); one broken `/%23n` request (FAIL) |
| Taste performance, 390px | 730.1 KiB transfer; 1,858.5 KiB parsed JS (FAIL); one broken `/%23n` request (FAIL) |
| Performance notes | 6 WARNs overall; host CPU was 70–72%, so timing verdicts were capped at WARN. CSS, fonts, image sizing, WebGL count, layout shift, and page height passed. |
| Next.js production build | Passed; TypeScript passed; 54 static pages generated. Next warned that `metadataBase` is not set. |
| ESLint | 0 errors, 8 Next.js warnings for custom font and stylesheet tags in `layout.tsx`. |
| Jest | 8 suites passed; 143 tests passed, 0 failed, 0 skipped, including the 35 live-database cases against an isolated disposable PostgreSQL cluster. |
| Selenium | 11 browser tests passed against the production build. The existing Selenium assertions were updated to match the demo page’s current heading and “Run” button label. |
| Git whitespace check | `git diff --check` passed. |

## Not checked

The browser suite uses the local public demo and its sample dataset. It does not verify a real account’s authenticated database connection, production PostgreSQL service, email delivery, external AI-provider credentials, or social metadata on the eventual public domain. No client screenshots or brand files were supplied.
