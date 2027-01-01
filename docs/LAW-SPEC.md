# LAW-SPEC: Poland 2026 VAT & Mandatory Split Payment — MPP (`pl-vat-split`)

## 1. Metadata & Effective Window
- **App Slug**: `pl-vat-split`
- **Jurisdiction**: Poland (PL — Ministerstwo Finansów / Krajowa Administracja Skarbowa)
- **Statute / Scheme**: Ustawa z dnia 11 marca 2004 r. o podatku od towarów i usług (Art. 41 & Art. 146ef Rates 23%/8%/5%/0%; Art. 108a ust. 1a Mandatory Split Payment / MPP for B2B Annex 15 Invoices > PLN 15,000.00 Gross; Art. 113 ust. 1 & 9 Subjective VAT Exemption Limit PLN 240,000 net from 2026-01-01 / PLN 200,000 net in 2025)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PLN (zł); all monetary calculations use exact integer grosze (1 PLN = 100 groszy), rounded `HALF_UP` (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | ISAP / Sejm RP | Ustawa z dnia 11 marca 2004 r. o podatku od towarów i usług (Art. 41, Art. 146ef, Art. 108a ust. 1a, Art. 113 ust. 1 & 9, Załącznik nr 15) | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20040540535 |
| S2 | Podatki.gov.pl (Ministerstwo Finansów) | Mechanizm podzielonej płatności (MPP / Split Payment — B2B, Załącznik nr 15, próg > 15 000 zł brutto) | https://www.podatki.gov.pl/vat/bezpieczna-transakcja/mechanizm-podzielonej-platnosci-mpp/ |
| S3 | Podatki.gov.pl (Ministerstwo Finansów) | Zwolnienie podmiotowe z VAT (Art. 113 — limit 240 000 zł netto od 1.01.2026 r., 200 000 zł w 2025 r.) | https://www.podatki.gov.pl/vat/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `amountPln` | money | `0.00` .. `1000000000.00` | `20000.00` | Net or gross invoice amount in PLN (ungrouped, ≤ 2 decimal places, exact grosze). |
| `calcDirection` | enum | `netToGross` \| `grossToNet` | `netToGross` | Direction: add VAT to net or extract VAT from gross. |
| `vatRatePct` | enum | `23` \| `8` \| `5` \| `0` | `23` | Statutory Polish VAT rate (`23%` standard, `8%` reduced, `5%` super-reduced, `0%` export/WDT). |
| `isB2B` | enum | `yes` \| `no` | `yes` | Mandatory MPP applies only to B2B active VAT-taxpayer invoices. |
| `isAnnex15` | enum | `yes` \| `no` | `yes` | Mandatory MPP requires at least one Annex 15 (*Załącznik nr 15*) item. |
| `exemptionYear` | enum | `2026` \| `2025` | `2026` | Art. 113 subjective VAT exemption threshold year (`2026`: 240,000 PLN; `2025`: 200,000 PLN). |
| `ytdNetPln` | money | `0.00` .. `1000000000.00` | `160000.00` | Prior year-to-date net turnover in PLN for Art. 113 limit monitoring. |
| `activeDays` | integer | `1` .. `365` | `365` | Active calendar days in the tax year for Art. 113 ust. 9 mid-year pro-rata (`365` = full year). |
| `excludedSector` | enum | `no` \| `yes` | `no` | Art. 113 ust. 13 excluded sector (legal, advisory, jewelry, excise goods, etc. — no exemption). |

### 3.2 Core Statutory Rules (2026)
1. **VAT Rates (Art. 41 & Art. 146ef)**: **`23%`** standard, **`8%`** reduced, **`5%`** super-reduced, **`0%`** statutory zero rate (exports, intra-Community supply of goods / WDT, international transport).
2. **Mandatory Split Payment (MPP, Art. 108a ust. 1a)**: Required when all conditions hold simultaneously: (a) B2B active VAT-taxpayer transaction (`isB2B = yes`), (b) total invoice gross strictly exceeds **`PLN 15,000.00`** (`gross > 15,000.00`, i.e., `>= PLN 15,000.01`; exactly `PLN 15,000.00` is voluntary per *podatki.gov.pl* and statutory wording *"przekracza 15 000 zł"*), (c) at least one Annex 15 item (`isAnnex15 = yes`), and (d) positive VAT amount (`vat > 0`; a `0%` VAT invoice has zero VAT to route to the VAT account).
3. **Split Transfer Allocation**: Buyer pays `net` to supplier's main settlement account (*rachunek rozliczeniowy*) and `VAT` to supplier's dedicated VAT account (*rachunek VAT*).
4. **Subjective VAT Exemption Monitor (Art. 113 ust. 1, 9 & 13)**: Annual net turnover limit is **`PLN 240,000.00`** from `2026-01-01` (raised from `PLN 200,000.00` in 2025). Mid-year starters pro-rate by active calendar days: `effectiveLimit = roundHalfUp(baseLimit * activeDays / 365)`. Excluded sectors (`Art. 113 ust. 13`) cannot use the exemption regardless of turnover.

### 3.3 Exact Calculation Algorithm (Integer Grosze, `HALF_UP`)
```text
Net -> Gross:
  netGrosze   = amountGrosze
  vatGrosze   = mulDivRoundHalfUp(netGrosze, vatRateNum, 100)
  grossGrosze = netGrosze + vatGrosze

Gross -> Net:
  grossGrosze = amountGrosze
  netGrosze   = mulDivRoundHalfUp(grossGrosze, 100, 100 + vatRateNum)
  vatGrosze   = grossGrosze - netGrosze

MPP (Art. 108a ust. 1a):
  over15k      = grossGrosze > 1_500_000
  mppMandatory = isB2B and isAnnex15 and over15k and (vatGrosze > 0)
  mppVoluntary = (not mppMandatory) and isB2B and (vatGrosze > 0)

Art. 113 Exemption Monitor:
  baseLimit      = (exemptionYear == 2026) ? 24_000_000 : 20_000_000
  effectiveLimit = mulDivRoundHalfUp(baseLimit, activeDays, 365)
  projectedYtd   = ytdNetGrosze + netGrosze
  headroom       = effectiveLimit - projectedYtd
  exceeded       = excludedSector or (projectedYtd > effectiveLimit)
```

## 4. Independent Ground-Truth Spot Checks (7 Cases)
1. **Case 1 (Standard 23% below threshold: net PLN 10,000 -> VAT 2,300.00, gross 12,300.00, MPP voluntary)**: `amountPln=10000.00, calcDirection=netToGross, vatRatePct=23, isB2B=yes, isAnnex15=yes -> net=10000.00, vat=2300.00, gross=12300.00, mppMandatory=false, mppVoluntary=true` (S1, S2).
2. **Case 2 (Standard 23% mandatory MPP: net PLN 20,000 -> VAT 4,600.00, gross 24,600.00, MPP mandatory)**: `amountPln=20000.00, calcDirection=netToGross, vatRatePct=23, isB2B=yes, isAnnex15=yes -> net=20000.00, vat=4600.00, gross=24600.00, mppMandatory=true` (S1, S2).
3. **Case 3 (Gross -> Net 23%: gross PLN 18,450 -> net 15,000.00, VAT 3,450.00, MPP mandatory)**: `amountPln=18450.00, calcDirection=grossToNet, vatRatePct=23, isB2B=yes, isAnnex15=yes -> net=15000.00, vat=3450.00, gross=18450.00, mppMandatory=true` (S1, S2).
4. **Case 4 (Reduced 8% construction Annex 15: net PLN 20,000 -> VAT 1,600.00, gross 21,600.00, MPP mandatory)**: `amountPln=20000.00, calcDirection=netToGross, vatRatePct=8, isB2B=yes, isAnnex15=yes -> net=20000.00, vat=1600.00, gross=21600.00, mppMandatory=true` (S1).
5. **Case 5 (Super-reduced 5% non-Annex 15: net PLN 30,000 -> VAT 1,500.00, gross 31,500.00, MPP voluntary)**: `amountPln=30000.00, calcDirection=netToGross, vatRatePct=5, isB2B=yes, isAnnex15=no -> net=30000.00, vat=1500.00, gross=31500.00, mppMandatory=false, mppVoluntary=true` (S1, S2).
6. **Case 6 (Statutory 0% export/WDT rate: net PLN 20,000 -> VAT 0.00, gross 20,000.00, MPP not applicable)**: `amountPln=20000.00, calcDirection=netToGross, vatRatePct=0, isB2B=yes, isAnnex15=yes -> net=20000.00, vat=0.00, gross=20000.00, mppMandatory=false, mppVoluntary=false` (S1, S2).
7. **Case 7 (Exact PLN 15,000.00 vs 15,000.01 gross MPP cliff)**: `gross=15000.00 -> mppMandatory=false, exact15k=true`; `gross=15000.01 -> mppMandatory=true, over15k=true` (S1, S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found all 5 spot checks (23%/8%/5% and MPP >15000 B2B Annex 15) match, but `VAT_RATES=[23,8,5]` omits statutory 0% rate (`vatRate=0` coerces to 23%). | S1, S2 |
| 2027-01-01 | calculator-kit-v1.2-upgrade | `implementation-bug` | Fixed statutory `0%` VAT rate omission, upgraded to `calculator-kit v1.2` (`descriptor.json` single source of truth + locked `v1.1.0-shell`), and verified 34 independent hand-calculated Oracles covering 23%/8%/5%/0%, MPP `14,999.99`/`15,000.00`/`15,000.01` cliff, and Art. 113 2026 240k PLN / 2025 200k PLN limits. | S1, S2, S3 |
