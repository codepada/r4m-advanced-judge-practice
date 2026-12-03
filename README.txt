R4M Advanced Judge Practice — PUBLIC SYNTHETIC PRACTICE v1.0.0

Independent practice project; builds do not modify the accepted Desktop application.
Source baseline: e4c05b4bef9a9b36513233c9c4f7cfcdcc957dd9.

This static practice uses the accepted Judge UI and exact scoring.js calculators.
Its Login is a convenience gate, NOT secure authentication. All shipped static
configuration can be downloaded. Do not enter a production password.

Default fixture: 86 fictional teams, eight Judge IDs rma-rmh, areas A-H
(11/11/11/11/11/11/10/10). All visible Team Numbers remain absent. School/Team
names and IDs are synthetic. Five missions: M2, M4, M7, M9, M11.
Inspection OFF; Judge X OFF. Weight stays Not measured, not invented zero grams.
Fixed lottery is RED/GREEN/BLUE repeated three times.

Owner local workflow acceptance: PASS (2026-12-02, PRACTICE-04 instruction).
Public practice password: 1234. The previous PRACTICE password is rejected.
Configure practice/settings.js if desired.
It is intentionally public; never configure a production password or secret.
An already-open preview keeps its loaded password until a full page Reload.
Reload applies 1234 and clears that tab's memory-only practice progress.

BUILD / TEST (development only; deployed files require no Node or SQLite)
Use an existing Node 24 toolchain. No dependencies were installed for this phase.
1. node scripts/build.mjs
2. node --test tests/runtime.test.mjs
3. PLAYWRIGHT_MODULE=/absolute/path/to/existing/playwright/index.mjs node --test tests/browser.test.mjs
The tests use intercepted HTTPS resource requests and in-process API calls.
No TCP listener is opened. Production port 4180 must never be used for preview.

LOCAL PREVIEW — no server, localhost listener or production connection
PLAYWRIGHT_MODULE=/absolute/path/to/existing/playwright/index.mjs node scripts/preview.mjs
This opens a disposable visible Chromium window. Login with a Judge ID and the
practice password. Close that preview browser to end. No production browser
profile or production application is controlled. Do not open index.html via
file:// or serve the unbuilt project source. The host requires the generated
build contract before it can open the adapted child. Use local-build only.

OPTIONAL PRIVATE OWNER PREVIEW
PRACTICE_PRIVATE_SNAPSHOT=/absolute/private/proposed-practice-snapshot.private.json PLAYWRIGHT_MODULE=/absolute/path/to/existing/playwright/index.mjs node scripts/preview.mjs
The explicit private snapshot is read into memory and injected only into the
portless browser resource response. It is never copied into this project,
local-build, source manifests or a deployment. Production IDs become distinct
practice IDs while roster relationships and visible metadata are preserved.
No real-data screenshots or traces are automatically produced.

STATE / RESET
The top label always reads PRACTICE MODE — NOT OFFICIAL. Click it to open
Reset Practice; Cancel retains all work, Reset clears this tab and returns to
Login. This 44px-high interaction target does not reserve scoring workspace.
All scores, drafts, practice locks, signatures, operations and receipts live in
the host's memory. Full-viewport Login/Judge navigation in its child preserves
that tab's work. Other tabs have separate runtimes, even in the same browser.
Reload or document destruction starts empty. Backgrounding or a live bfcache
entry can retain a document; it is not a durable backup. No localStorage,
sessionStorage, IndexedDB, cookies or service workers hold practice data.

SUBMISSION
PREPARE -> ACK -> COMMIT are in-process simulations. The accepted UI's scope,
revision, read-back, explicit M2 review and signature checks still run. Exact
retries are idempotent within this tab. Practice Edit uses only practice results
created in this tab; previous practice revisions remain unchanged until reset.
These results are NOT official, not server-authorized or durably audited, and
never appear in a production Admin, ranking or database. Static login cannot
provide production-style global single-session enforcement or confidential
assignment access.

BASE PATH / ASSETS
Default base: /r4m-advanced-judge-practice/.
PRACTICE_BASE=/another-project/ node scripts/build.mjs selects another base.
The build preserves immutable vendor/accepted files and transforms only generated
transport, storage, root URLs, cookie removal and practice-status wording.
Exact calculator code and Judge CSS geometry/fonts/colors are retained. PDF.js
and its worker load lazily beneath the selected base. The accepted entry point
has no visible manual-opening button; browser tests invoke the existing optional
manual hook without adding a new production-like UI button.

PUBLICATION (Owner authorized PRACTICE-05, 2026-12-02)
Website: https://codepada.github.io/r4m-advanced-judge-practice/
Repository: https://github.com/codepada/r4m-advanced-judge-practice
Only fictional School/Team Names are published. Table Numbers, ordering,
areas, categories and resolved Judge assignment structure are retained.
No production IDs, passwords, sessions, results, drafts or signatures are included.
All static roster data and the practice code 1234 are publicly downloadable.
Owner-approved logos, images and manual retain their original rights.
PDF.js original license headers and full Apache-2.0 license are included;
see THIRD-PARTY-NOTICES.txt and licenses/PDFJS-LICENSE.txt.
The explicit inventory and privacy gates precede release of PUBLICATION_HOLD.
node scripts/build.mjs --public produces docs/ only after those gates pass.
GitHub Pages publishes main:/docs; no application backend is deployed.
Evidence, private files and local-build are excluded from the public repository.
No dependency installation or TCP listener is required to run the isolated tests.
PRACTICE_LIVE_ORIGIN=https://codepada.github.io runs the same browser assertions
against actual published HTTP responses, with test-only observation hooks in
isolated browser responses. Those hooks are never in the published artifact.

COMPATIBILITY / ACCEPTANCE
Automated portless Chromium checks cover all six specified tablet viewports,
orientation changes, real controls, touch name disclosure, touch signature,
Summary fit, simulated submission, retries, logout, reset, memory isolation,
private mapping and project-subpath PDF worker loading. They do not constitute
physical iPad Safari or Android acceptance. Those devices remain unverified;
no WebKit test runtime was installed. Physical device compatibility remains a separate check. Do not start a preview listener to bypass this.

PRACTICE V1.0.2 — M4 correction
Desktop authority: 1ec49a246b6eea05ac3ea51acca650b403a02a1f (Owner physical iPad acceptance PASS).
Original vendor/accepted inventory remains immutable. Build adapts only generated copies.
M4 scorer is copied byte-for-byte from the committed Desktop release. Vehicle points are independent of both passenger groups; changing qualifying vehicle count preserves passenger values.
Overload uses entered Black/White counts only. Additional passengers outside those counts cannot be independently represented. No fields or layout were added.
M4 max300, full3700 and configuration-derived current2380 are preserved.
Practice remains synthetic, memory-only and NOT OFFICIAL. Physical Practice V1.0.2 iPad acceptance is pending.
