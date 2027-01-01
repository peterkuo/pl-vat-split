# HANDOFF — pl-vat-split

- **Status**: `PUBLISHED_V002` (upgraded to `calculator-kit v1.2`, committed & pushed to `origin/main`)
- **Updated**: `2027-01-01`
- **Shell**: `calculator-kit v1.2` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS; T2 statutory `0%` VAT rate fixed alongside `23%/8%/5%`, MPP `> PLN 15,000.00`, Art. 113 `240,000 PLN` 2026 / `200,000 PLN` 2025)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v002`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs pl-vat-split` (34 Oracles, 0 errors, 0 warnings, `overflow: false`)
- **Independent Jury 2.2 Audit**: **97/100 PASS** (Round 1; `0 P0`, `0 P1`, `2 P2`)

## Notes for GH Publisher
- Run standard single-line repo creation, push to `main`, enable GitHub Pages, and enqueue `directory-queue` using `tools/directory-names.json`.
