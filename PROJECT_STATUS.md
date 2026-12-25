# Internship desk · local validation

**In progress.** [GitHub](https://github.com/sreevathshangovinthan638-dev/Smart-Internship-Portal) · Local execution only · Hosted deployment pending.

Recovered listing and application models from the local internship backend archive. Replaced manual password storage with Django authentication.

## Evidence

1 automated test methods passed locally. PostgreSQL 18 and Vite production build passed. [Browser capture](app/preview.png).

Edge registered a student. API test posted a listing, blocked self-approval, extracted TXT, enforced approval, prevented duplicate applications and saved a company decision.

## Remaining verification and limitations

Employer identity checks, scanned resume OCR, broader skill vocabulary and large-scale validation. Verification currently applies to listings. Uploaded originals are discarded after extraction. Treat any feature outside the listed checks as unverified. GitHub Actions is configured separately from local validation.

## Resume description

Created a multi-role recruitment workflow with resume text extraction, skill overlap ranking and employer review.
