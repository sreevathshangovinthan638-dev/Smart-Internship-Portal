# Internship desk

[GitHub Pages](https://sreevathshangovinthan638-dev.github.io/Smart-Internship-Portal/) · React frontend with a Render API. Pages publishes on pushes to main.

[Live demo](https://sv638-internship.vercel.app) · [GitHub](https://github.com/sreevathshangovinthan638-dev/Smart-Internship-Portal) · Verified on 25 December 2026 at 390 px. Use fictional data only. Allow time for a cold start. [Verification](PROJECT_STATUS.md)

Publish and approve roles, match resume skills and track hiring decisions.

![Verified local screen](app/preview.png)

## Local setup

Use Python 3.14 and an isolated environment. From the repository root run the following in PowerShell.

```powershell
cd app
python -m venv .venv
.venv/Scripts/Activate.ps1
python -m pip install -r requirements.txt
python -c "import secrets,pathlib; p=pathlib.Path('.privatekey'); p.exists() or p.write_text(secrets.token_hex(48))"
npm ci
python manage.py migrate
python manage.py shell -c "exec(open('seed.py',encoding='utf8').read())"
python manage.py test
npm run build
python manage.py createsuperuser
python manage.py runserver 127.0.0.1:8003 --insecure
```

Use Node 24. In another terminal in app run `npm run dev -- --host 127.0.0.1` and visit http://127.0.0.1:5176. The admin site is http://127.0.0.1:8003/admin/. The insecure flag only serves local admin assets during development.

For PostgreSQL create database **internship** and set PGUSER, PGPASSWORD, PGHOST and PGPORT before migrating. Tests need database creation rights. Without PGPASSWORD or the local ignored .privatepg file a fresh checkout uses SQLite for evaluation. Never commit keys, database files or uploaded user material. The API uses POST /api/register, POST /api/login and GET or POST /api/work with a bearer token. Access expires after 45 minutes. Sign in again to continue.


## Walkthrough

Seed three fictional positions. Register as student and upload a text file with Python, SQL and statistics. Search by location and apply. For applicant review create a company account, submit a listing and approve it as staff first.

## Architecture

```mermaid
flowchart LR
  React --> Axios --> DRF --> PostgreSQL
  DRF --> JWT
  Admin --> PostgreSQL
```

## Workflow

```mermaid
flowchart TD
  N0["Company"] --> N1["Listing"] --> N2["Approval"] --> N3["Application"] --> N4["Decision"]
```

## Design and data

Skills are dictionary matches. Scores divide shared skills by recognized listing skills and use zero if none were recognized. A PDF or UTF-8 text file is limited to 4 MB, 80 PDF pages and 80,000 characters. Use made-up resumes for testing. Each application stores a snapshot of extracted text. Company accounts see only applications for their own listings.

See [project status](PROJECT_STATUS.md) for verification boundaries and remaining work.

## Follow-up verification

Staff confirm an independent identity check before approving a new employer listing. The application stores this decision as core.add_internship permission. It does not query an external registry. Tests cover rejected self-verification, the approval gate, skill overlap and accepted application counts. Edge filtered student listings by text and location.
