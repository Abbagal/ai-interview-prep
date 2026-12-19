# AI Interview Prep Assistant

Upload your resume (PDF), paste a job description and a short self-description, and get an AI-generated interview report: a match score, likely technical and behavioral questions with suggested answers, skill gaps, and a day-wise preparation plan. It can also generate a resume tailored to the job as a downloadable PDF.

> Based on [ankurdotio's interview-ai tutorial](https://github.com/ankurdotio/interview-ai-yt); extended with an ownership-check fix, tiered rate limiting, hardened cookies and a Render + Vercel deployment.

## What I added

- **Ownership-check fix:** the resume PDF route used `findById`, so any logged-in user could generate a resume from another user's report. It now queries by both report id and user id, and malformed ids return 404 instead of a server error.
- **Tiered rate limiting** (`Backend/src/middlewares/rateLimit.middleware.js`):

  | Scope | Routes | Limit | Keyed by |
  |---|---|---|---|
  | Global | all `/api` | 100 / 15 min | IP |
  | Auth | login, register | 10 / 15 min | IP |
  | AI | report generation, resume PDF | 10 / hour | user id |

  Trusting `X-Forwarded-For` is opt-in through `TRUST_PROXY`, so the client IP cannot be spoofed when no proxy is in front.

- **Hardened auth cookie:** the JWT cookie is now `HttpOnly` (unreadable from JavaScript), `SameSite=Lax`, `Secure` in production, and expires with the token after one day.
- **Deployment:** backend on Render (`render.yaml` Blueprint), frontend on Vercel. Vercel rewrites `/api/*` to the backend, so the browser only ever talks to one origin: the cookie stays first-party and works in Safari too, with no cross-site CORS. API responses are sent with `Cache-Control: no-store` so the CDN never caches per-user data.

## Tech stack

- **Frontend:** React 19, Vite, React Router, Axios, SCSS
- **Backend:** Node.js, Express 5, JWT (cookie) auth, bcrypt, Multer, pdf-parse
- **Database:** MongoDB with Mongoose
- **AI:** Google Gemini (`@google/genai`) with Zod schemas for structured JSON output
- **PDF:** Puppeteer (HTML to PDF)

## API

| Method | Route | Auth |
|---|---|---|
| POST | `/api/auth/register` | public |
| POST | `/api/auth/login` | public |
| GET | `/api/auth/logout` | public |
| GET | `/api/auth/get-me` | required |
| POST | `/api/interview/` | required (multipart, field `resume`) |
| GET | `/api/interview/` | required |
| GET | `/api/interview/report/:interviewId` | required |
| POST | `/api/interview/resume/pdf/:interviewReportId` | required |

## Run locally

Requirements: Node.js 20.19+ or 22.12+, MongoDB, a Google Gemini API key. In development Vite proxies `/api` to the backend on port 3000.

```bash
# Backend (http://localhost:3000)
cd Backend
cp .env.example .env   # then fill in the values
npm install
npm run dev

# Frontend (http://localhost:5173)
cd Frontend
npm install
npm run dev
```

## Deploy

1. **Database:** create a free MongoDB Atlas cluster and allow access from anywhere (`0.0.0.0/0`), since Render's free tier has no fixed outbound IP.
2. **Backend (Render):** New → Blueprint → this repo. Render reads `render.yaml`; fill in `MONGO_URI`, `GOOGLE_GENAI_API_KEY` and `CLIENT_URL` (the Vercel URL). `JWT_SECRET` is generated.
3. **Frontend (Vercel):** import this repo with Root Directory `Frontend`. If the Render URL differs from the one in `Frontend/vercel.json`, update it there.
