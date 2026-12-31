# LAW-SPEC: Poland 2026 VAT & Mandatory Split Payment — MPP (`pl-vat-split`)

## 1. Metadata & Effective Window
- **App Slug**: `pl-vat-split`
- **Jurisdiction**: Poland (PL — Ministerstwo Finansów / Krajowa Administracja Skarbowa)
- **Statute / Scheme**: Ustawa z dnia 11 marca 2004 r. o podatku od towarów i usług (Art. 41 & Art. 146ef Rates 23%/8%/5%/0%; Art. 108a ust. 1a Mandatory Split Payment / MPP for B2B Annex 15 Invoices > PLN 15,000 Gross)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: PLN (zł); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | ISAP / Sejm RP | Ustawa z dnia 11 marca 2004 r. o podatku od towarów i usług (Art. 41, Art. 108a ust. 1a, Załącznik nr 15) | https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU20040540535 |
| S2 | Podatki.gov.pl (Ministerstwo Finansów) | Mechanizm podzielonej płatności (MPP / Split Payment — B2B, Załącznik nr 15, próg 15 000 zł brutto) | https://www.podatki.gov.pl/vat/bezpieczna-transakcja/mechanizm-podzielonej-platnosci-mpp/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `amountPln` | number | `>= 0` | `20000` | Net or gross invoice amount in PLN. |
| `vatRatePct` | enum | `23` \| `8` \| `5` \| `0` | `23` | Statutory Polish VAT rate (`23%` standard, `8%` reduced, `5%` super-reduced, `0%` zero). |
| `isB2B` | boolean | `true` \| `false` | `true` | Mandatory MPP applies only to B2B VAT-taxpayer invoices. |
| `isAnnex15` | boolean | `true` \| `false` | `true` | Mandatory MPP requires at least one Annex 15 (*Załącznik nr 15*) item. |

### 3.2 Core Statutory Rules (2026)
1. **VAT Rates**: **`23%`** standard, **`8%`** reduced, **`5%`** super-reduced, **`0%`** export/WDT.
2. **Mandatory Split Payment (MPP, Art. 108a ust. 1a)**: Required when all 3 conditions hold: (a) B2B VAT-taxpayer transaction, (b) total invoice gross **`> PLN 15,000`** (Art. 19 pkt 2 *Prawo przedsiębiorców* threshold; some tools use `>= PLN 15,000`), and (c) at least one Annex 15 item.
3. **Split Transfer**: Buyer pays `net` to supplier's main settlement account and `VAT` to supplier's dedicated VAT account (*rachunek VAT*).

### 3.3 Exact Calculation Algorithm
```text
Net -> Gross: vat = round2(net * vatRatePct / 100); gross = round2(net + vat)
Gross -> Net: net = round2(gross / (1 + vatRatePct / 100)); vat = round2(gross - net)
mppMandatory = isB2B and isAnnex15 and (gross > 15000)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard 23% below threshold: net PLN 10,000 -> VAT 2,300.00, gross 12,300.00, MPP optional)**: `net=10000, vatRatePct=23, isB2B=true, isAnnex15=true, vat=2300, gross=12300, mppMandatory=false` (S1, S2).
2. **Case 2 (Standard 23% mandatory MPP: net PLN 20,000 -> VAT 4,600.00, gross 24,600.00, MPP mandatory)**: `net=20000, vatRatePct=23, isB2B=true, isAnnex15=true, vat=4600, gross=24600, mppMandatory=true` (S1, S2).
3. **Case 3 (Gross -> Net 23%: gross PLN 18,450 -> net 15,000.00, VAT 3,450.00, MPP mandatory)**: `gross=18450, vatRatePct=23, isB2B=true, isAnnex15=true, net=15000, vat=3450, mppMandatory=true` (S1, S2).
4. **Case 4 (Reduced 8% construction Annex 15: net PLN 20,000 -> VAT 1,600.00, gross 21,600.00, MPP mandatory)**: `net=20000, vatRatePct=8, isB2B=true, isAnnex15=true, vat=1600, gross=21600, mppMandatory=true` (S1).
5. **Case 5 (Super-reduced 5% non-Annex 15: net PLN 30,000 -> VAT 1,500.00, gross 31,500.00, MPP optional)**: `net=30000, vatRatePct=5, isB2B=true, isAnnex15=false, vat=1500, gross=31500, mppMandatory=false` (S1, S2).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `MED`)**: All 5 spot checks (`23%`/`8%`/`5%` split, MPP `>15000` B2B Annex 15) and 2026 Art. 113 `240000 PLN` limit match, but `VAT_RATES=[23,8,5]` omits statutory `0%` rate (`vatRate=0` coerces to `23%`).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found all 5 spot checks (23%/8%/5% and MPP >15000 B2B Annex 15) match, but `VAT_RATES=[23,8,5]` omits statutory 0% rate (`vatRate=0` coerces to 23%). | S1, S2 |
