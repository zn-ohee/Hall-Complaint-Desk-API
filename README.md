# Hall Complaint Desk API

REST API for university hall maintenance complaints with rule-based triage, status workflow enforcement, offline TF-IDF similarity search, and resilient English/Bangla AI reply drafting.

## Live Deployment
- **Base URL:** `https://hall-complaint-desk-api.onrender.com`
- **Repository:** `https://github.com/zn-ohee/Hall-Complaint-Desk-API`

## Tech Stack
- **Runtime & Framework:** Node.js, Express
- **Database:** PostgreSQL (Supabase)
- **Testing:** Jest, Supertest
- **AI / NLP:** Local TF-IDF + cosine similarity (`/similar`), Gemini API with deterministic EN/BN fallback templates (`/draft-reply`)

## Setup & Run Locally
```bash
npm install
cp .env.example .env
# Fill in DATABASE_URL (Supabase Session Pooler URI) and optional LLM_API_KEY
npm run dev
```

## Run Tests
```bash
npm test
```

## Environment Variables
| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | No | Server port (default `3000`; set automatically by Render) |
| `DATABASE_URL` | Yes | PostgreSQL connection URI (Supabase Session Pooler) |
| `DB_SSL` | No | Set to `true` for Supabase SSL |
| `LLM_API_KEY` | No | Gemini API key (service falls back cleanly when omitted) |
| `LLM_MODEL` | No | Gemini model name (default `gemini-3.5-flash-lite`) |
| `LLM_TIMEOUT_MS` | No | LLM request timeout in ms (default `6000`) |

## API Endpoints
- `GET /health`
- `POST /reset`
- `POST /complaints`
- `GET /complaints`
- `GET /complaints/:id`
- `PATCH /complaints/:id/assign`
- `PATCH /complaints/:id/status`
- `GET /stats`
- `GET /complaints/:id/similar`
- `POST /complaints/:id/draft-reply`

## AI Tools Used
- **Gemini:** Used for project scaffolding, code generation, debugging, and writing unit/integration tests.
- **Gemini API (`gemini-3.5-flash-lite`):** Used at runtime for `POST /complaints/:id/draft-reply` with server-side validation, prompt-injection defense, timeout handling, and offline EN/BN fallback templates.