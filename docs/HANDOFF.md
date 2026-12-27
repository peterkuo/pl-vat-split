# pl-vat-split 接手紀錄

## 基本資訊與適用分類

- **專案資料夾 / Slug**：`pl-vat-split`
- **顯示名稱**：PL VAT 23% & MPP Check（波蘭 VAT 與 Split Payment）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，`data-region="PL"`（Poland）
- **目前版本**：`v001 · Beta`（`version.js` = `v001`）
- **線上發布狀態**：**已完成乾淨本機 `git commit`（`main` 分支），無遠端倉，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。

## 法規依據與 `LAW_META`（`calc.js`）

- `region`: `'PL'`
- `taxYear`: `'2025-2026'`
- `effectiveFrom`: `'2025-01-01'`
- `reviewDue`: `'2026-12-31'`
- `authority`: `'Ministerstwo Finansów / Krajowa Administracja Skarbowa (Ustawa o VAT)'`
- `officialUrl`: `'https://www.podatki.gov.pl/vat/'`
- 跨年度過期警示：當系統日期超過 `LAW_META.reviewDue` 時自動顯示黃色 `#lawReviewBanner` 提醒以官方公告為準，仍維持開放試算。

## 硬防線與獨立「評審團 2.1」驗收紀錄（2026-12-28）

| 檢核項目 | 結果 | 實測數據／說明 |
| --- | --- | --- |
| `node tools/prepare-preview.mjs` | **PASS** | 編出 `v001` 並重建 `offline.html` |
| `node --test tools/verify.mjs` | **PASS (20/20)** | 含 `LAW_META`、零尾差、15k MPP 邊界、Art. 113 200k/240k 與 `Date.UTC` 按日比例、雙語回退、`#language` 位置、18 語 `directory-names.json`、SW 與離線白名單 |
| `stability-lint.mjs . --strict` | **PASS (0 err / 0 warn)** | 零錯誤、零警告 |
| `stability-smoke.mjs` | **PASS (8/8)** | 8 關混沌煙霧全綠（含 R115 禁下載隔離） |
| 獨立評審團 2.1（Round 1） | **93 / 100** | 零 P0 / 零 P1，提出 3 項 P2 打磨建議（桌機一屏高度、手機 `Art. 113:` 前綴與 `2+1` 排列、頂部 Toast 與小數按鈕本地化） |
| 獨立評審團 2.1（Round 2 複驗） | **93 / 100（放行）** | 零 P0 / 零 P1；實測桌機 `1280×800` `shRatio = 1.00`（`800/800` 零捲動）、手機 `390×844` `<header> = 44px`、`shRatio = 1.30 / 1.43`、`overflowX = 0`；合規燈號 R105/R110/R099/R053/R127/R130/R161 全數 PASS |

## 公開清單 18 語系一句話自然簡介草稿（`R040`）

| 語系 | 公開名稱 (`tools/directory-names.json`) | 一句話自然簡介草稿 |
| --- | --- | --- |
| `en` | PL VAT 23% & MPP (Poland) | Calculate Poland 23%/8%/5% VAT splits, 15k PLN Split Payment (MPP), and 200k/240k VAT exemption limits offline. |
| `zh-TW` | 波蘭 VAT 與 Split Payment | 試算波蘭 23%/8%/5% VAT 未含稅拆分、1.5 萬 PLN 強制分帳付款（MPP）與 20/24 萬小規模免稅門檻（適用波蘭）。 |
| `zh-CN` | 波兰 VAT 与 Split Payment | 测算波兰 23%/8%/5% VAT 含税与不含税拆分、1.5 万 PLN 强制分账付款（MPP）及 20/24 万免税门槛（适用波兰）。 |
| `ja` | ポーランドVAT・MPP計算 | ポーランドのVAT（23%・8%・5%）内税外税計算、15,000 PLN超の分割納付（MPP）判定、年20万/24万PLN免税枠を確認。 |
| `ko` | 폴란드 VAT·분할납부(MPP) | 폴란드 부가세(23%·8%·5%) 공급가/부가세 분리, 1.5만 PLN 초과 분할납부(MPP) 및 20만/24만 면세 한도 계산기. |
| `es` | IVA 23% y MPP (Polonia) | Calcula el IVA polaco (23%/8%/5%), pago dividido obligatorio MPP (>15.000 PLN) y el límite exento de 200k/240k PLN. |
| `pt` | IVA 23% e MPP (Polônia) | Calcule o IVA da Polônia (23%/8%/5%), pagamento dividido MPP (>15.000 PLN) e limite de isenção de 200k/240k PLN. |
| `fr` | TVA 23 % et MPP (Pologne) | Calculez la TVA polonaise (23 %/8 %/5 %), le paiement scindé MPP (>15 000 PLN) et le seuil d'exonération 200k/240k PLN. |
| `de` | MwSt. 23 % & MPP (Polen) | Berechnen Sie polnische MwSt. (23 %/8 %/5 %), obligatorisches Split Payment (>15.000 PLN) und 200k/240k-PLN-Befreiung. |
| `it` | IVA 23% e MPP (Polonia) | Calcola l'IVA polacca (23%/8%/5%), lo Split Payment obbligatorio (>15.000 PLN) e la soglia di esenzione 200k/240k PLN. |
| `ru` | НДС 23% и MPP (Польша) | Расчёт польского НДС (23%/8%/5%), обязательного Split Payment (>15 000 злотых) и порога освобождения 200k/240k злотых. |
| `tr` | Polonya KDV %23 ve MPP | Polonya KDV (%23/%8/%5) ayrımı, 15.000 PLN üzeri zorunlu MPP bölünmüş ödeme ve 200k/240k PLN KDV muafiyet kontrolü. |
| `ar` | ضريبة القيمة المضافة وMPP (بولندا) | احسب ضريبة القيمة المضافة البولندية (23%/8%/5%) والدفع المقسّم الإلزامي (>15,000 زلوتي) وحد الإعفاء 200/240 ألف زلوتي. |
| `hi` | पोलैंड VAT 23% व MPP जांच | पोलैंड के 23%/8%/5% VAT विभाजन, 15,000 PLN से ऊपर अनिवार्य MPP और 200k/240k PLN छूट सीमा की ऑफ़लाइन गणना करें। |
| `bn` | পোল্যান্ড VAT 23% ও MPP | পোল্যান্ডের 23%/8%/5% VAT হিসাব, ১৫,০০০ PLN-এর বেশি বাধ্যতামূলক MPP এবং ২০০/২৪০ হাজার PLN ছাড়ের সীমা যাচাই করুন। |
| `id` | PPN 23% & MPP (Polandia) | Hitung PPN Polandia (23%/8%/5%), Split Payment wajib (>15.000 PLN), dan batas bebas PPN 200rb/240rb PLN secara luring. |
| `vi` | VAT 23% & MPP (Ba Lan) | Tính tách VAT Ba Lan (23%/8%/5%), kiểm tra Split Payment bắt buộc (>15.000 PLN) và ngưỡng miễn VAT 200k/240k PLN ngoại tuyến. |
| `th` | VAT 23% และ MPP (โปแลนด์) | คำนวณ VAT โปแลนด์ (23%/8%/5%) ตรวจสอบเงื่อนไข Split Payment (>15,000 PLN) และเกณฑ์ยกเว้น 200k/240k PLN แบบออฟไลน์ |

## 待辦與轉正前提醒

- **GH 發布員**：執行單線建倉、推送 `main`、啟用 GitHub Pages、線上驗收並依 `R181` 投遞 `directory-queue.mjs`。
- **Beta 轉正式版前**：補齊 `locales.js` 其餘 16 語系完整翻譯並通過 `PERSONA-QA.md` 黑盒驗收。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T16:56:28.973Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pl-vat-split（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pl-vat-split/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pl-vat-split --sync --queue` 投遞至 `webApps` 待合批收錄。
