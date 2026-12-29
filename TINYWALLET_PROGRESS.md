# TinyWallet development progress

Updated: 2026-12-24

## Phases

- [x] 1. Inspect available project source, design, authentication, checked-in schema and deployment configuration.
- [ ] 2. Website integration and authenticated application shell (partial: route and product links implemented; browser smoke tests passed, full verification pending).
- [ ] 3. Encryption, key management, RLS and synchronisation (initial vault flow; recovery, rotation and isolation verification pending).
- [ ] 4. Accounts, transactions, reconciliation and calculations (core flows connected; reconciliation and domain validation remain incomplete).
- [ ] 5. Local statement import (mapped CSV and local PDF text extraction connected; institution parsers, XLSX import and OCR pending).
- [ ] 6. Duplicates, transfers, categorisation and refunds (candidate matching and basic transaction handling implemented; review workflows incomplete).
- [ ] 7. Budget, savings and commitments.
- [ ] 8. Reports and exports.
- [ ] 9. Settings, translations and responsive UI.
- [ ] 10. Full functional, security and regression verification.

## Inspection and decisions

- The application is React 19, Vite, React Router and existing Supabase Auth. It uses a shared header, English/Chinese/Malay language context and lavender styling. The existing Cloudflare static asset configuration provides SPA fallback. TinyMate uses the existing product configuration and installer URL.
- The repository contains one migration for `profiles`, with owner-only RLS. The actual deployed schema and policies cannot be inferred from this file; inspect the target project before applying any migration. No production database changes or deployments have been made.
- Keep original statement files local; institution parsers need sanitised samples and validation. A generic parser must fail visibly on ambiguous data and must not silently discard rows.
- Use integer sen and separate current balance snapshots from reporting transactions. Date-only transactions on a snapshot date are ambiguous and must be reviewed, not silently applied.
- Encryption and synchronisation are not complete. Key recovery, credential loss, rotation, concurrent writes and two-user RLS testing remain essential before handling real financial data.
- Started a single encrypted vault per authenticated user. The browser uses Web Crypto AES-GCM with a random salt and nonce and PBKDF2-SHA-256; the server stores ciphertext, an owner ID, revision and update time. A separate vault passphrase is independent of Supabase password resets. Loss of that passphrase prevents decryption; a complete recovery/backup and key-rotation flow is still required before release. Conditional revision updates detect concurrent writes. This is an initial implementation, not an independent security review.
- Second-round requirements supersede the original authentication and refund requirements. Local mode is the default, cloud mode requires an explicit selection, and refunds are income in their receipt period. Existing account UI remains partial; the newly requested complete local/cloud migration and review workflows are not yet implemented.

## Completed features

- Initial project inspection and implementation checklist.
- Standalone calculation functions for integer sen, dated snapshots, reporting totals and basic planning. Same-day snapshot/transaction ordering is explicitly returned for review.
- Local mapped CSV parsing with malformed-input and row-level errors; candidate-only duplicate and transfer matching; spreadsheet-safe CSV cell escaping. Generic and draft Public Bank parsers are connected to a partial import workflow.
- Draft encrypted envelope and optimistic synchronisation modules, an unapplied owner-scoped RLS migration, and an initial passphrase setup/unlock flow. Concurrent updates use conditional revisions; this needs live integration testing.
- Products and home product links now point to the lazy-loaded `/TinyWallet` route. An initial authenticated overview and account creation/manual dated balance flow are present, with English/Chinese text and responsive CSS. These are partial and not yet verified in a browser or against Supabase.
- Added encrypted local IndexedDB storage with transaction-level revision checks and local mode selection. The local path does not invoke cloud persistence; switching modes does not migrate or merge records. Local storage and account switching require browser testing.
- Added encrypted backup download and explicit replacement restore with format, passphrase and data validation. The backup/restore UI requires browser testing and is not a merge workflow. Changing authentication identity remounts the unlocked view.
- Report totals count refunds as income in the receipt period. Snapshot calculation can compare explicit times and flags missing or equal times for review; time must refer to the same financial event as the snapshot boundary.
- Added conservative per-account coverage-gap calculation, occurrence-limited duplicate matching, and a draft Public Bank CSV parser based on supplied column descriptions. The Public Bank parser is connected to preview but remains unverified against a real sample. Coverage intervals and explicit overlap matching are connected to import preview; richer per-day coverage and reconciliation remain incomplete.
- Current round: connected an initial manual transaction flow, linked two-leg transfers, a basic planning form, actual-data report totals and a CSV import preview to encrypted vault persistence. Imports require explicit account selection and duplicate review; identical files default to excluded, and undo conservatively blocks later imports or changed records. Unresolved same-day boundaries suppress calculated balances. This is partial implementation: coverage intervals, automatic matching, comprehensive reconciliation, individual bills, savings goals and advanced reporting remain unfinished.
- Added Playwright as a development dependency and started a local Vite server for synthetic browser tests. Browser test results and outstanding failures must be recorded after execution; no statement files or real financial data are needed.
- Added account rename/archive (archived balances remain included), bulk dated balance snapshots, and a review view for ambiguous same-day boundaries. Transaction edit/delete and encrypted-backup UI are implemented but require the continuing browser regression pass. Detailed reconciliation, safe import provenance, bill and savings management, and other review types remain incomplete.
- Added account balance history, persisted encrypted privacy preference, locally generated CSV export, an initial one-time bill and savings-goal workflow, and optional encrypted copy to an empty local or cloud destination. Existing destination data is never overwritten by copying. Full cloud synchronisation and merging are not implemented or live-tested.
- Added lazy-loaded PDF.js (Apache-2.0) for local PDF text extraction, including a memory-only optional password. No PDF statement parser is verified: extracted text is explicitly shown as unimported, and OCR and TNG support remain pending. Original files are not deliberately sent to an external service.

## Pending features and remaining tasks

- Complete transaction management, import workflow, budgets, savings, bills, reports, settings and onboarding. Extend the initial account flow with edit/archive/history/reconciliation and integrate all calculations. Verify backup/restore, and finish recovery, key rotation, deletion and synchronisation error handling.
- Verify TNG and bank-specific parsers using the samples to be supplied. Verified statement PDF parsing, XLSX import and OCR remain pending; PDF text extraction and XLSX export are implemented.
- Test against two separate Supabase users, and verify desktop/mobile interactions and existing site flows in a configured environment.
- Prepare deployment and recovery documentation and a changed-files archive once implementation is complete.

## Files

- Created: `TINYWALLET_PROGRESS.md`, `web/src/tinywallet/finance.ts`, `web/src/tinywallet/model.ts`, `web/src/tinywallet/TransactionWorkspace.tsx`, `web/src/tinywallet/ImportWorkspace.tsx`, `web/src/tinywallet/QuickBalances.tsx`, `web/src/tinywallet/ReviewWorkspace.tsx`, `web/src/tinywallet/AccountHistory.tsx`, `web/src/tinywallet/Commitments.tsx`, `web/src/tinywallet/matching.ts`, `web/src/tinywallet/coverage.ts`, `web/src/tinywallet/export.ts`, `web/src/tinywallet/parsers/types.ts`, `web/src/tinywallet/parsers/csv.ts`, `web/src/tinywallet/parsers/publicBank.ts`, `web/src/tinywallet/parsers/pdf.ts`, `web/src/tinywallet/vault.ts`, `web/src/tinywallet/localVault.ts`, `web/src/tinywallet/sync.ts`, `web/src/pages/TinyWallet.tsx`, `web/src/pages/TinyWallet.css`, `web/src/components/WalletMark.tsx`, `web/tests/tinywallet.test.mjs`, `web/tests/tinywallet.e2e.mjs`, `supabase/migrations/202612220001_tinywallet_vault.sql`.
- Modified: `web/package.json`, `web/package-lock.json`, `web/tsconfig.json`, `web/src/main.tsx`, `web/src/components/Layout.tsx`, `web/src/contexts/LanguageContext.tsx`, `web/src/pages/Home.tsx`, `web/src/pages/Products.tsx`. Removed: none. The user supplied the requirements in an attachment; the former untracked `TinyWallet.md` is no longer present in the workspace.

## Database migrations

- `202612220001_tinywallet_vault.sql` creates a separate encrypted vault table with owner-only RLS. Created locally; not applied or tested against a live database.
- The local-mode work does not require an additional database migration.

## Tests and build

- `npm.cmd test`: 19 tests passed on Node 22.19.0.
- Playwright/Edge synthetic test passed local vault creation, three accounts, CSV reimport and overlap review, local synthetic PDF text extraction, balance review, manual expense and transfer, planning, one-time bill and goal, IndexedDB ciphertext inspection, transaction editing, backup restore, privacy persistence, reload, lock, local deletion, mobile overflow and basic homepage/product routes. This is not complete responsive, security or regression coverage. Encrypted PDF password handling was subsequently tested with a synthetic password-protected PDF.
- `npm.cmd run build`: passed after second-round changes; Vite reported a chunk exceeding 500 kB. The sandbox blocked esbuild's child process, so the successful build ran with escalated permissions.
- These checks do not establish live authentication, database security, comprehensive responsive behavior, or all existing licensing/download flows; those remain untested.

## Known issues and blockers

- Real institution statement samples are not available; institution-specific support cannot be claimed.
- The repository does not contain production Supabase credentials, a verified live schema, or two test accounts; remote isolation and integration cannot yet be verified.
- The finance functions do not yet validate every domain invariant or implement all requested calculations; they must not be treated as a finished financial engine. CSV is connected to file selection, preview and persistence, but its coverage, reconciliation and occurrence workflows are incomplete. PDF text extraction and XLSX export are available; PDF statement parsing, XLSX import, OCR and verified institution-specific parsers are not implemented.
- The application is incomplete and has not been verified for real financial data. Do not deploy or use it for real financial data yet. The vault has no key recovery or rotation flow. Malay falls back to English inside TinyWallet.
- Vault security, recovery, concurrency, cross-device behaviour and RLS isolation have not been independently reviewed or tested against Supabase. A passphrase cannot be recovered by resetting the authentication password.
- Outstanding work includes cloud merge and live isolation tests, complete coverage and reconciliation workflows, transfer and cash matching, additional review types, recurring bills and bill matching, conflict-aware import undo, XLSX, reports and a verified TNG parser. The local browser journey covers some IndexedDB behavior, but signed-in account switching and cloud migration remain untested. Many required test scenarios are still missing.

## Continuation update ? 2026-12-24

- Same-day balance updates now require confirmation that the new snapshot follows existing balances on that date. Snapshot sequence and identity are stored in the encrypted vault; an existing transaction's inclusion decision is tied to its specific snapshot. A later same-day snapshot returns that transaction to review. Legacy single-snapshot data remains supported.
- Import replay now retains encrypted per-row decisions and only automatically excludes rows with surviving evidence. Coverage supports explicit partial-day information, and account history shows conservative balance differences. The Public Bank parser remains a draft pending real samples.
- Added local XLSX report export using dynamically loaded `write-excel-file`; CSV and XLSX exports require confirmation because they are unencrypted. Local PDF text extraction supports encrypted synthetic PDFs; extracted content is not imported automatically. XLSX import, OCR and actual statement parsing remain pending.
- Additional created files: `web/src/tinywallet/reconciliation.ts` and `web/src/tinywallet/replay.ts`. Additional modified files include the account history, transaction and review workspaces, finance/model modules, import and report workspaces, package files and both test files.
- Verification: 19 Node tests pass; TypeScript passes; production build passes with Vite chunk-size warnings. The synthetic Edge regression passed, including same-day snapshot re-review and vault reload. Previous synthetic browser coverage included local vault, imports, PDF extraction, backup, privacy and mobile overflow. No production deployment or database migration was performed.
- Remaining: complete statement parsers when samples are supplied; XLSX import and OCR; richer transfer, duplicate and bill review; recurring bills, income and flexible planning cycles; comprehensive reporting and categorisation; key recovery/rotation and cloud merge; production-like two-user auth, RLS and concurrency verification; broader responsive and existing-site regression checks. The application is incomplete and should not yet be used for real financial data.

- Transaction history now offers account, type, date-range and text filters plus oldest/newest sorting. The synthetic Edge regression passed with these controls.

- The dashboard now displays safe spending limit, protected savings, unpaid bills and recent persisted transactions. Transaction rows show manual/import provenance and privacy mode hides their categories. Production build and the synthetic Edge regression passed after these additions; Vite reported chunk-size warnings.

## Enhancement work in progress ? 2026-12-28

- Added an encrypted, resumable setup draft for newly created vaults; legacy vaults without setup data remain on their existing path. Account definitions allow an explicit supported statement provider or manual setup. Setup balance snapshots use Malaysia local date and time. Reset Records now preserves budgets, bills and goals and begins balance reconfirmation.
- The Accounts view now uses the same calculated balance as the dashboard. These changes are under active development and are not yet fully verified. Same-day PDF rows without reliable time still require explicit confirmation; do not guess their relationship.
- New file: `web/src/tinywallet/SetupWizard.tsx`. Modified so far: `web/src/tinywallet/model.ts`, `web/src/tinywallet/ImportWorkspace.tsx`, `web/src/pages/TinyWallet.tsx`. Existing uncommitted import/parser changes were preserved. No deployment, database change, data reset or commit was performed.
- Initial check: 19 pre-existing unit tests pass; full enhancement regression, build and browser verification remain pending.

### Enhancement continuation

- Setup steps and account drafts are encrypted with the vault and survive reload; existing vaults without setup data remain compatible. Supported statements require current-month coverage to reach today. Unsupported accounts use manual setup. Balance effective times are Malaysia-local, and same-day statement entries are automatically treated as included only when trusted statement generation precedes the snapshot; otherwise users explicitly confirm or review.
- Import preview now reports balance effects and ambiguity; edited rows return to duplicate review. Skipping a non-duplicate downgrades coverage to unknown. History stores file name, duplicate count and known balance effect. Automatic linking avoids Public Bank DuitNow QR expenses. Undo can restore an unchanged automatically linked counterpart and refuses changed records.
- New files: `web/src/tinywallet/importUndo.ts`, `web/tests/tinywallet.setup.e2e.mjs`, `web/tests/tinywallet.pdf.e2e.mjs`. Additional modified files: `finance.ts`, `incremental.ts`, `transferLinks.ts`, `QuickBalances.tsx`, `TransactionWorkspace.tsx`, `tests/tinywallet.test.mjs`. No new database migration.
- Tests: 26 Node tests passed; TypeScript and build passed with Vite chunk-size warnings. Synthetic Edge setup/reset and Public Bank PDF initial/reimport journeys passed. TNG has synthetic parser-cell coverage, not an end-to-end real-statement test; current statement formats still need validation against representative user-provided samples. Same-day PDF rows without trustworthy timing remain review items. Broader cloud/RLS, migration, responsive and complete regression verification remain pending.

- Final checks for this continuation: `npm.cmd test` passed 26 tests; `npm.cmd run build` passed (Vite reported large chunks); isolated Edge tests passed setup resumption, reset, budget preservation, zero balances, synthetic Public Bank PDF import/reimport, desktop/mobile overflow checks and Products/TinyMate smoke checks. TNG running-balance parser was checked with synthetic cells; an encrypted TNG statement has not been tested end-to-end in this continuation.
- Remaining limitations: same-day PDFs without reliable event time or independently sufficient evidence require confirmation/review; setup accepts today's partial statement coverage only up to its generation cutoff. The older CSV-oriented browser test no longer matches the PDF-only UI. Full real-statement coverage, cloud synchronization and RLS still require separate verification. No production deployment or migration was performed.

### Transfer correction

- Verified that signed transaction amounts affect only their own account independently of income/expense/transfer classification; linking changes classification and IDs only and creates no additional legs. Added tests for staged RM200 Bank-to-TNG imports, transfer-excluded analytics, snapshot boundaries, and the RM82.16 plus two distinct RM50 transfers.
- Automatic matching now pairs equal-count repeated occurrences between exactly two accounts when both sides are already classified as own transfers. Unbalanced counts, multiple possible accounts, QR payments and unrelated descriptions are not automatically paired. Distinct references and duplicate matching are preserved.
- `npm.cmd test`: 29 passed. `npm.cmd run build` passed, with existing Vite chunk-size warnings. Existing vault data was not reset.

### Remembered identities and transfer reconciliation ? in progress

- Added optional encrypted own-account identities, exact normalized matching, and source type/counterparty metadata on newly imported transactions. Identity choices made during import are saved with the vault; account identifiers are only used when provided as identity metadata, never inferred from per-transaction references.
- Added manual classification and unlink protections, identity-aware occurrence matching and an explicit reconcile action for existing records. These changes are under verification; legacy records without source metadata cannot be safely inferred automatically. No wallet data was reset.

- Identity and transfer work verification: 34 Node tests passed and production build passed with the existing Vite chunk-size warnings. Isolated Edge tests passed encrypted identity persistence and removal, synthetic password-protected TNG reload matching, manual classification/unlink protection, unchanged displayed balance, Public Bank import, and setup regression. Source metadata was added for future imports; older records without it may require manual classification before safe reconciliation. Optional account identifiers are matched only when source data supplies them; current PDF parsers do not extract reliable account identifiers. Cloud/RLS was not live-tested. No data reset, deployment, migration, commit or push.

### Product images and wording

- Updated Home and Products to use the supplied TinyWallet.png, added the wallet image beside the vault and sidebar titles, and changed the English and Chinese product wording to match the reference. The existing TinyMate product import points to the renamed TinyMate.webp.
- Updated the automatic transfer test fixture to include matching counterparty evidence. `npm.cmd test`: 34 passed. Production build passed with existing chunk-size warnings.
- The standalone identity browser script did not complete: it expects the old setup button label “Save balances”, while the current setup uses “Continue”. The browser flow needs updating before it can verify the latest setup. No wallet data was reset or deployed.
