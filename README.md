# LifeVault AI — Rural Healthcare Triage & Referral System

A working full-stack prototype implementing the LifeVault AI system architecture:
**User Layer → Application Layer → AI & Intelligence Layer → Data Layer → External Integrations**,
plus Security/Compliance headers and a Deployment-ready structure.

## Quick Start

```bash
cd backend
npm install
npm run seed      # populates 6 demo hospitals + 5 demo users
npm start          # starts server on http://localhost:4000
```

Then open **http://localhost:4000** in your browser (the backend also serves the frontend).

### Demo accounts (password for all: `password123`)
| Role | Phone |
|---|---|
| Patient | 9000000001 |
| Health Worker (PHC) | 9000000002 |
| Doctor / Hospital | 9000000003 |
| Ambulance | 9000000004 |
| Doctor (2nd hospital) | 9000000005 |

Or register a brand-new account from the homepage — all 4 roles from the architecture
(Patients, PHC/Health Workers, Doctors/Hospitals, Ambulance/Emergency Services) are supported.

## Architecture → Code Mapping

| Diagram Layer | Implementation |
|---|---|
| **User Layer** | `role` field on User model (patient / health_worker / doctor / ambulance) — role-based sidebar in dashboard |
| **Application Layer** | `routes/auth.js`, `routes/symptoms.js`, `routes/healthRecords.js`, `routes/qrEmergency.js`, `routes/hospitals.js`, `routes/referrals.js`, `routes/alerts.js` + `frontend/pages/dashboard.html` |
| **AI & Intelligence Layer** | `ai/symptomAnalysis.js` (NLP symptom extraction), `ai/riskPrediction.js` (Low/Medium/High scoring), `ai/hospitalRecommendation.js` (location + specialty + bed matching), `ai/ocrNlp.js` (report text explainer), `ai/voiceAssistant.js` (multi-language reply generator) |
| **Data Layer** | `db/store.js` — JSON-file-backed store with 6 collections (users, healthRecords, hospitals, referrals, alerts, analytics). Swap this module for Postgres/Mongo without touching route logic. |
| **External Integrations** | `routes/externalIntegrations.js` — stubbed GPS/Mapping, Hospital Information Systems, Ambulance dispatch, Govt Health Portal, SMS/WhatsApp, Payment Gateway endpoints, ready to wire to real providers |
| **Security & Compliance** | JWT auth (`middleware/auth.js`), bcrypt password hashing, role-based access control on routes, request logging, CORS |
| **Deployment Environment** | Stateless Node/Express app — see "Deploying" below for Docker/Cloud notes |

## Key Features Implemented

- 🩺 **Symptom Input & AI Chat** — free-text symptom description → NLP keyword/pattern extraction → risk scoring → hospital suggestions, in one call (`POST /api/symptoms/analyze`)
- 🚦 **Risk Prediction** — Low / Medium / High urgency with rationale and recommended action
- 🏥 **Hospital Referral Dashboard** — bed availability, ICU/emergency flags, specialty matching, match scoring
- 🔗 **QR Emergency Access** — generates a scannable QR (`/api/qr/generate`) linking to a public, no-login page (`/emergency.html`) showing blood group, allergies, chronic conditions, emergency contact, and recent records — for first responders
- 📁 **Health Records** — add reports/prescriptions/vaccination records; **OCR & NLP Engine** stub explains pasted report text in plain language
- 🔔 **Alerts & Notifications** — auto-generated on high-risk triage and new referrals
- 🎙️ **Voice Input** — Web Speech API hook in the symptom chat (browser-native, no server dependency)
- 🌐 **Multi-language** — English / Hindi / Kannada / Tamil UI strings + language-aware AI voice replies
- 🔐 **Security** — JWT sessions, bcrypt hashing, role-based route guards, audit-style request logging

## Project Structure

```
lifevault-ai/
├── backend/
│   ├── ai/                  # AI & Intelligence Layer
│   ├── routes/               # Application Layer APIs
│   ├── middleware/auth.js    # Security & Compliance
│   ├── db/store.js           # Data Layer (JSON file store)
│   ├── scripts/seed.js
│   └── server.js
├── frontend/
│   ├── index.html            # Landing + Login/Register
│   ├── emergency.html        # Public QR emergency view
│   ├── pages/dashboard.html  # Full app: symptoms, records, QR, hospitals, referrals, alerts, profile
│   ├── css/style.css
│   └── js/{api.js, dashboard.js}
└── README.md
```

## Notes on the Prototype

- **Data store**: uses a lightweight JSON-file store (`backend/db/data/*.json`) instead of a real database so the whole thing runs with zero external services. It is written behind a small interface (`db/store.js`) so it can be swapped for Postgres/MongoDB later without changing any route code.
- **AI Layer**: uses rule-based / weighted-keyword NLP (transparent and dependency-free) rather than a hosted LLM, so it works fully offline. It's structured so any engine (`symptomAnalysis.js`, `riskPrediction.js`, etc.) can be swapped for a real ML/LLM call later.
- **External Integrations** (GPS, HIS, SMS/WhatsApp, Payment): implemented as clearly-labeled stub endpoints returning realistic mock responses, ready to be pointed at real provider APIs (Google Maps, Twilio, Razorpay/Stripe, etc.).
- **Voice input** uses the browser's built-in Web Speech API — no server-side speech service required.

## Deploying

The app ships with a `Dockerfile` and `docker-compose.yml`, and stores data in `backend/db/data/*.json`.
**That folder must sit on a persistent volume** — the data layer is a real (if simple) database, not
scratch space, so any host whose filesystem resets on redeploy/restart will silently wipe every user,
triage record, and referral.

### Push to GitHub

```bash
git remote add origin https://github.com/<your-username>/lifevault-ai.git
git branch -M main
git push -u origin main
```

(`.gitignore` already excludes `node_modules/`, `backend/db/data/`, and `.env` — verify with
`git status` before your first push that none of those show up staged.)

### Option A — Railway (easiest, supports persistent volumes on the free trial)

1. [railway.app](https://railway.app) → New Project → **Deploy from GitHub repo** → select this repo.
   Railway auto-detects the `Dockerfile`.
2. Add a **Volume**, mount path `/app/backend/db/data`.
3. Add environment variables: `JWT_SECRET` (generate one — see `backend/.env.example`) and
   `PUBLIC_BASE_URL` (Railway's generated `*.up.railway.app` URL, for the QR emergency-access links).
4. Deploy. Railway gives you a public HTTPS URL immediately.

Railway's free trial includes a small usage credit and volume storage, then runs ~$5/mo (Hobby plan)
for an always-on service with a persistent volume — reasonable for a live demo or small pilot.

### Option B — Fly.io (more control, usage-based billing, persistent volumes)

```bash
fly launch          # detects the Dockerfile, creates fly.toml
fly volumes create lifevault_data --size 1
# in fly.toml, mount it: [[mounts]] source="lifevault_data" destination="/app/backend/db/data"
fly secrets set JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")
fly deploy
```

### Option C — Your own VPS (Docker Compose, as already configured)

```bash
git clone https://github.com/<your-username>/lifevault-ai.git
cd lifevault-ai
echo "JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(48).toString('hex'))")" > .env
docker compose up -d --build
```

`docker-compose.yml` already mounts `backend/db/data` as a named volume, so data survives
`docker compose down` / container restarts.

### ⚠️ A platform to avoid for this app specifically

**Render's free web-service tier has no persistent disk** — its filesystem is ephemeral and resets on
every redeploy or spin-down, which would silently delete all patient/user data. Render works fine for
this app *only* on a paid tier with an attached persistent disk, or if you first migrate `db/store.js`
to Render's managed Postgres.

### Before going live with real users

- Set a real `JWT_SECRET` (the code falls back to a hardcoded dev secret if the env var is missing —
  fine for local testing, not for production).
- Consider migrating off the JSON-file store to Postgres/MongoDB and adding encryption at rest for
  health-record fields (symptoms, chronic conditions, allergies) — see the "Notes on the Prototype"
  section above.
- Set up regular backups of the data volume regardless of which host you choose.
