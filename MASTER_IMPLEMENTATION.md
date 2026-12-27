# Internship desk · master implementation guide

[Overview](README.md) · [Architecture](#architecture) · [Setup](#local-setup) · [Checks](#checks) · [Release](#release) · [Source map](#source-map)

Publish and approve roles, match resume skills and track hiring decisions.

**Reference revision** [ede2c78f](https://github.com/sreevathshangovinthan638-dev/Smart-Internship-Portal/tree/ede2c78f6eb00dc5a361d300b498b1118f5d9def) · React · Vite · Django REST · PostgreSQL

## Reproduce the reference

Use Git and PowerShell in a new directory. The optional detached checkout reproduces the source before this manual was added. Keep the guide open on main. For active development skip the checkout and create a branch.

```powershell
git clone https://github.com/sreevathshangovinthan638-dev/Smart-Internship-Portal.git
cd Smart-Internship-Portal
git checkout --detach ede2c78f6eb00dc5a361d300b498b1118f5d9def
```

Use an isolated environment. Python requirements are not a full dependency lock. Record working versions with `python -m pip freeze`. 

## Implementation order

1. Separate students, companies and staff. Parse a fictional CV and extract skills.
2. Gate listings on company verification and staff approval. Rank approved positions by skill overlap.
3. Save the submitted resume. Reject repeat applications and restrict decisions to the listing owner.

Follow requests from [React](app/main.jsx) through [routing](app/server/urls.py), [authentication](app/core/base.py), [handlers](app/core/views.py) and [models](app/core/models.py).

- Domain models include Internship, Application, Profile. Apply migrations in order.
- Use the React request payloads as examples. The workspace dispatches on `action`. Handlers include profile, post, verify, approve, apply, review. Role and project settings restrict availability.
- Request the workspace without credentials and expect HTTP 401. Register a fictional user, log in and repeat with the returned bearer token. Keep tokens out of the repository.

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

## Checks

- [test_apply](app/core/tests.py)

**Recorded checks** — Edge registered a student. API test posted a listing, blocked self-approval, extracted TXT, enforced approval, prevented duplicate applications and saved a company decision.

**Public smoke test** — Remote job filter, fictional CV upload and application submission. Repeat at 390 px and compare [desktop](app/preview.png) and [mobile](app/mobile.png) previews. Record the commit, inputs, expected output and actual result.

**Limitations and open checks** — Employer identity checks, scanned resume OCR, broader skill vocabulary and large-scale validation. Verification currently applies to listings. Uploaded originals are discarded after extraction.

## Release

1. Run the local tests above. [Application CI](.github/workflows/verify-app.yml) and [Pages](.github/workflows/pages.yml) run independently. A successful static deployment alone cannot verify the backend.
2. Build with npm ci and the repository base path in [pages.yml](.github/workflows/pages.yml). For a fork change the base path, VITE_API_URL and menu URL where present. Update allowed origins in Django. Verify /healthz and sign-in.
3. Follow [deployment settings](DEPLOYMENT.md). Replace original account names and service addresses in a fork. Keep secrets outside Git and use fictional inputs only.
4. Open [the demo](https://sreevathshangovinthan638-dev.github.io/Smart-Internship-Portal/) and repeat the walkthrough. If a release fails, redeploy the last passing revision and compatible configuration. Back up data before migrations. Code rollback alone cannot undo database changes.

## Passkey pilot

The [private Worker implementation](cloudflare/passkey-pilot/README.md) was tested separately on 27 December 2026 using virtual authenticators and a fictional account. The D1 snapshot was refreshed to 88 application and Django rows. It does not continuously synchronize. The public UI still uses Django authentication. Keep Render active until feature and recovery parity are established.

## Storage and migration

Cloudflare D1 `sv638-internship` contains a 25 December 2026 snapshot of 78 rows from Render PostgreSQL excluding active sessions. It does not receive live writes. Recreate locally without production data or cloud credentials.

Keep PostgreSQL active until a replacement supports access controls, atomic writes and concurrency. Compare a separate copy and reconcile new writes at cutover.

## Troubleshooting

For a blank page check the repository base path and JS response. For failed login check the API origin, CORS, migrations and token age. For missing demo data check the selected database.

## Source map

Keep the following tracked files in their relative locations.

- [.github/workflows/pages.yml](.github/workflows/pages.yml)
- [.github/workflows/verify-app.yml](.github/workflows/verify-app.yml)
- [app/.dockerignore](app/.dockerignore)
- [app/.gitignore](app/.gitignore)
- [app/.vercelignore](app/.vercelignore)
- [app/Dockerfile](app/Dockerfile)
- [app/core/__init__.py](app/core/__init__.py)
- [app/core/admin.py](app/core/admin.py)
- [app/core/apps.py](app/core/apps.py)
- [app/core/base.py](app/core/base.py)
- [app/core/documents.py](app/core/documents.py)
- [app/core/migrations/0001_initial.py](app/core/migrations/0001_initial.py)
- [app/core/migrations/__init__.py](app/core/migrations/__init__.py)
- [app/core/models.py](app/core/models.py)
- [app/core/tests.py](app/core/tests.py)
- [app/core/views.py](app/core/views.py)
- [app/index.html](app/index.html)
- [app/main.jsx](app/main.jsx)
- [app/manage.py](app/manage.py)
- [app/package-lock.json](app/package-lock.json)
- [app/package.json](app/package.json)
- [app/requirements.txt](app/requirements.txt)
- [app/seed.py](app/seed.py)
- [app/server/__init__.py](app/server/__init__.py)
- [app/server/asgi.py](app/server/asgi.py)
- [app/server/settings.py](app/server/settings.py)
- [app/server/urls.py](app/server/urls.py)
- [app/server/wsgi.py](app/server/wsgi.py)
- [app/start.sh](app/start.sh)
- [app/theme.css](app/theme.css)
- [app/vercel.json](app/vercel.json)
- [app/vite.config.js](app/vite.config.js)
