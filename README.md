# ApprovalMatch
### Check whether approved hospital assistance reached the bill

ApprovalMatch helps patients and caregivers compare an existing hospital financial-assistance approval with bills and payment records, then prepare a clear report for the billing office.

[Use the original live app](https://carebridge-aarush.simplyaarush.chatgpt.site/) · [Watch the demonstration](https://www.youtube.com/watch?v=C_lFDgLhY8s)

## Complete source release

The original application is now included in `dist/`, with its bundled OCR model, PDF libraries, automated tests, and synthetic research fixtures. The small files previously published at the repository root remain a legacy demonstration; use `dist/` for the full application.

## What it does

- Accepts typed information, photos, and documents.
- Uses browser-local OCR to suggest text and fields for user review.
- Checks hospital/provider, account, service dates, approved coverage, and conflicting information.
- Uses integer-cent calculations to keep amounts consistent.
- Separates a possible balance correction from a possible refund.
- Creates a printable report with entered facts, calculations, unknowns, and questions for the hospital.

The app does not access hospital accounts, approve assistance, submit claims, or guarantee a refund. The hospital must confirm the final result.

## How the comparison works

```mermaid
flowchart TD
 A["Document or typed details"] --> B["Review extracted fields"]
 B --> C{"Do accounts, dates, and coverage match?"}
 C -->|No or uncertain| D["Hold the comparison for review"]
 C -->|Yes| E["Apply confirmed assistance terms"]
 E --> F["Compare responsibility, payments, and current balance"]
 F --> G["Show separate balance and refund questions"]
 G --> H["Prepare report for hospital review"]
```

## Technology

| Part | Implementation |
| --- | --- |
| Interface | HTML, CSS, JavaScript |
| Image text recognition | Tesseract.js 6.0.1 and pretrained English LSTM weights |
| PDF support | PDF.js and pdf-lib |
| Matching and financial decisions | Programmed rules and integer-cent calculations |
| Tests | Node.js test runner, including an independent BigInt reference calculation |

The OCR model was pretrained; no custom financial ML model was trained. An experimental document classifier was evaluated, but automatic classifier routing was disabled after limited challenge performance.

## Run locally

The static app requires no build. From the repository directory:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000. Camera access requires HTTPS or localhost, browser permission, and a supported device. The app runs in Android, iPhone, and desktop browsers; it is not a native APK or App Store release.

## Run the tests

Use Node.js 20 or later:

```sh
npm ci
npm test
```

The suite contains 35 automated tests, including 500 varied synthetic ledger calculations checked against a separate BigInt reference.

The separate synthetic OCR challenge recorded 46 of 51 expected fields correctly and 20 of 24 documents entirely exact. These are controlled engineering evaluations, not real-patient accuracy or clinical validation. See `research/TESTING.md`, the manifests, scripts, and recorded results for details.

## Source map

- `dist/guided-view.js`, `dist/match-view.js`: guided screens and report preparation.
- `dist/match-engine.js`, `dist/money-explanation.js`: scope checks and financial comparisons.
- `dist/ocr-engine.js`, `dist/photo-input.js`, `dist/extraction.js`: local OCR and candidate extraction.
- `dist/pdf-export.js`: supporting application-PDF preparation.
- `dist/assets/`: OCR weights, WebAssembly engines, PDF libraries, and original notices.
- `tests/`: automated checks.
- `research/`: synthetic images, labels, scripts, and recorded evaluation results.
- `AI_USE.md`: detailed AI assistance and authorship record.

## Privacy and security

Document images and OCR processing stay in the browser. There is no patient-document upload endpoint in this app. Saving a case on the device is optional and unencrypted; avoid saving sensitive information on shared devices. Downloaded reports also contain the information entered by the user.

Users review extracted fields before comparison. Validation rejects invalid or conflicting information, and user-entered report text is escaped. These measures reduce risk; they are not a security certification.

## Development contributions and AI assistance

Aarush selected the problem and intended users, directed the experience and repeated design changes, reviewed explanations, and recorded the demonstration. ChatGPT/Codex provided substantial implementation assistance, including code generation, revisions, debugging, UI, automated tests, animation, and deployment work. Cursor was reported as additional UI support. Do not interpret this project as independently student-written code throughout; see `AI_USE.md`.

## GitHub Pages

The existing `.github/workflows/pages.yml` publishes `dist/` when changes are pushed to `main`. Under repository **Settings → Pages**, select **GitHub Actions**. A successful source upload does not itself prove that Pages has been enabled or that the deployment succeeded. Check the Actions result before using a new public URL.

## License

Original project code is released under the [MIT License](LICENSE). Bundled third-party software and external hospital forms retain their own licenses, notices, and rights.
