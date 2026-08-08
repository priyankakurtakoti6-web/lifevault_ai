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

The backend is a stateless Express app — containerize with a standard Node Dockerfile, put it behind Nginx/ALB, and point `DATA_DIR` at a persistent volume (or swap `db/store.js` for a managed database) for the Cloud Platform / Docker / Kubernetes / Auto-scaling deployment shown in the architecture diagram.
