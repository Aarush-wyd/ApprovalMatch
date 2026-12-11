# ApprovalMatch: AI assistance and authorship record

This is a factual record for preparation of an honest competition disclosure. It is not an eligibility certificate or a completed submission answer.

## Assistance documented in this conversation

OpenAI ChatGPT/Codex generated the current prototype's HTML, CSS, JavaScript application, financial-assistance screening, approval/bill comparison, document and report exports, local data controls, automated tests, and deployment configuration. It also researched sources, ran checks, and deployed the prototype.

The student requested the project, challenged its originality, requested a change in direction, and requested requirements verification. Independent student implementation of the current code has not been established in this conversation. No lines, features, test cases, or debugging work should be represented as student-written without actual supporting work.

## Remaining student contribution record

Before submission, record actual student design decisions, original implementation, debugging, tests, dates, and explanations of how the core code works. This section is deliberately not prefilled. Cosmetic edits, a fabricated work log, or an AI-use statement do not establish substantial student contribution.

## External components and materials

- pdf-lib, MIT license: `dist/assets/pdf-lib-LICENSE.md`.
- PDF.js and its worker, Apache-2.0 license: `dist/assets/pdfjs-LICENSE`.
- The hospital application is an Overlake-hosted form, not a student-created form. Preserve provider branding and attribution and verify permitted use.
- Overlake policy and contact sources and HHS income guidelines are linked in the app.
- Fictional case details are illustrative; no actual patient outcomes have been demonstrated.

## Rule to verify

The 2026 Congressional App Challenge rulebook permits disclosed AI support, but says AI must not constitute the entirety of technical development and expects significant individual student contributions and technical understanding. Documenting assistance does not by itself resolve this requirement.

Official source: https://www.congressionalappchallenge.us/wp-content/uploads/2026/05/2026-CAC-Rules.pdf

## Verification limits

The prototype passed 22 automated tests and DOM checks. Desktop browser checks covered navigation, pipeline calculations/uncertainty, model abstention, candidate transfer, text-edit invalidation, and the money visualization. Mobile rendering, the student's private registration and submission, public demo-video availability, judge access, and independent student development have not been verified. The app is owner-private at the time of this audit. No money recovered for real patients is claimed.

## Visual and routing update — October 22, 2026

AI generated the editorial redesign, SVG/CSS animation, pipeline explorer, submission guide, and browser-local multinomial naive Bayes classifier. The 48 training snippets and 16 development holdout snippets are AI-written fictional English text. The model suggested 16/16 labels and the keyword baseline 13/16 on this tiny development set; these are not independent validation or real-world accuracy. Scores are uncalibrated and manual type/field review is required. The classifier does not determine approval, coverage, or refunds. Full examples and evaluation are in dist/assets/model-card.json.

The October 23 visual refinement adds an AI-assisted custom vector document-matching mark and three SVG workflow illustrations (gather, compare, follow through). These are explanatory graphics, not evidence of patient impact.

Codex integrated the existing experimental classifier into the patient document workflow, added local PDF reading and category-specific guidance, and removed competition content from the shipped interface. Model training and validation limitations remain unchanged.
