# pl-vat-split 專案規則

此為獨立的 GitHub Pages Web App，分類為 **(A) 類硬法規／硬格式地區限定 App**，僅適用於波蘭（`data-region="PL"`）。先讀共用規範（`../webapp-kit/NEW-APP-PLAYBOOK.md`、`../webapp-kit/languages.md`、`../webapp-kit/docs/KNOWLEDGE-CALC-FINANCE.md`）與本專案 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`。用繁體中文溝通。

## 本專案不可妥協的規則（(A) 類 PL 法規限定）

1. **地區與語系（`R127` + `R130`）**：
   - `index.html` 標註 `data-region="PL"`；`calc.js` 導出 `LAW_META`（`region: 'PL'`, `taxYear: '2025-2026'`, `effectiveFrom`, `reviewDue`, `authority`, `officialUrl`）。
   - Beta 期採雙語 `[pl, en]`（首選不支援回退 `en`），`#language` 與 `#share` 皆收折於「？」彈窗頂端，`<header>` 維持單行 `≤ 56px`；摘除 `Beta` 轉正前須補齊全 18 語系 UI 與 `PERSONA-QA` 驗收。
   - 若系統日期超過 `LAW_META.reviewDue`，須顯示低調黃色警示條 `#lawReviewBanner` 但保持開放試算。
2. **整數 grosze 與 `Date.UTC()` 精算（`R132`）**：
   - 金額一律以整數 groszy（`1 PLN = 100 groszy`）運算，確保 `netGrosze + vatGrosze === grossGrosze` 零尾差守恆。
   - 強制 Split Payment（Art. 108a ust. 1a）嚴守 **毛額嚴格大於 `15 000,00 PLN`**（`15 000,00` 不觸發、`15 000,01` 觸發）+ `B2B` + `Załącznik nr 15` 三條件同步成立。
   - Art. 113 免稅門檻支援 `2025`（`200 000 PLN`）與 `2026`（`240 000 PLN`）並以 `Date.UTC()` 計算年中開業按日比例（Art. 113 ust. 9）。
3. **交付與發布流程（`R162` + `R181`）**：
   - 修改後依序執行 `node tools/prepare-preview.mjs`、`node --test tools/verify.mjs`、`node ../webapp-kit/tools/stability-lint.mjs . --strict`、`node ../webapp-kit/tools/stability-smoke.mjs .`。
   - `tools/directory-names.json` 必須填齊全部 18 語系且含適用地區。
   - 本專案首次建倉與 GitHub Pages 發布統一交由常駐「GH 發布員」單線辦理；後續既有倉改版依授權直接推送並投遞 `directory-queue.mjs`。
