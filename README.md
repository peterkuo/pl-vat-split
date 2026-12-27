# PL VAT 23% & MPP Check (`pl-vat-split`)

An offline-first Polish VAT (`23% / 8% / 5%`), mandatory Split Payment (`MPP`, Art. 108a ust. 1a), and small business VAT exemption threshold (`Art. 113`: PLN 200,000 in 2025 / PLN 240,000 from 2026) calculator for Poland (`data-region="PL"`).

## Features

- **Exact Grosz Integer Split**: Converts `Net → Gross` or `Gross → Net` across Poland's `23%`, `8%`, and `5%` VAT rates with exact integer conservation (`Net + VAT === Gross`).
- **Mandatory Split Payment (MPP) Check (Art. 108a)**: Evaluates the strict `> 15,000.00 PLN` gross threshold (`15,000.00` vs `15,000.01`), B2B active VAT status, and Annex 15 (`Załącznik nr 15`) condition, shows bank routing (settlement vs. VAT subaccount), and provides one-click copy of `"mechanizm podzielonej płatności"`.
- **VAT Exemption Monitor (Art. 113)**: Tracks cumulative YTD net turnover + current invoice against `240,000 PLN` (2026) or `200,000 PLN` (2025), with optional `Date.UTC()` mid-year day pro-rata calculation (Art. 113 ust. 9) and Art. 113 ust. 13 excluded sectors toggle.
- **Bilingual (`pl` / `en`) & A4 Print Ready**: Language selector and privacy-safe share button live inside the `?` dialog to keep the header clean (`44px`), and `@media print` outputs a clean A4 summary from any mobile tab.
- **100% Local & Offline**: Zero external runtime CDN, zero data upload, and standalone `offline.html` export (`Ctrl+S` / `⌘S`).

## Author & License

Written under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

- [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [TaiOne Web Apps Directory](https://peterkuo.github.io/webApps/)
