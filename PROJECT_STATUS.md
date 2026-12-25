# Internship desk · local validation

**In progress.** [GitHub](https://github.com/sreevathshangovinthan638-dev/Smart-Internship-Portal) · Local execution only · Hosted deployment pending.

Recovered listing and application models from the local internship backend archive. Replaced manual password storage with Django authentication.

## Evidence

1 automated test method passed locally. PostgreSQL 18 and Vite production build passed. [Browser capture](app/preview.png).

Edge registered a student. API test posted a listing, blocked self-approval, extracted TXT, enforced approval, prevented duplicate applications and saved a company decision.

## Remaining verification and limitations

Employer identity checks, scanned resume OCR, broader skill vocabulary and large-scale validation. Staff record verification before approving listings. Uploaded originals are discarded after extraction. Treat any feature outside the listed checks as unverified. GitHub Actions is configured separately from local validation.

## Resume description

Created a multi-role recruitment workflow with resume text extraction, skill overlap ranking and employer review.

## Follow-up verification

Staff confirm an independent identity check before approving a new employer listing. The application stores this decision as core.add_internship permission. It does not query an external registry. Tests cover rejected self-verification, the approval gate, skill overlap and accepted application counts. Edge filtered student listings by text and location.

## Deployment preparation

[Hosting guide](DEPLOYMENT.md) · Local 390 px browser workflow passed. Cloud verification is tracked separately.
