# AI Interview Prep Assistant

Upload your resume (PDF), paste a job description and a short self-description, and get an AI-generated interview report: a match score, likely technical and behavioral questions with suggested answers, skill gaps, and a day-wise preparation plan. It can also generate a resume tailored to the job as a downloadable PDF.

> Based on [ankurdotio's interview-ai tutorial](https://github.com/ankurdotio/interview-ai-yt); extended with an ownership-check fix and tiered rate limiting.

## What I added

- **Ownership-check fix:** the resume PDF route used `findById`, so any logged-in user could generate a resume from another user's report. It now queries by both report id and user id, and malformed ids return 404 instead of a server error.
- **Tiered rate limiting** (`Backend/src/middlewares/rateLimit.middleware.js`):

  | Scope | Routes | Limit | Keyed by |
  |---|---|---|---|
  | Global | all `/api` | 100 / 15 min | IP |
  | Auth | login, register | 10 / 15 min | IP |
  | AI | report generation, resume PDF | 10 / hour | user id |

  Trusting `X-Forwarded-For` is opt-in through `TRUST_PROXY`, so the client IP cannot be spoofed when no proxy is in front.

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

Requirements: Node.js 20.19+ or 22.12+, MongoDB, a Google Gemini API key.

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
