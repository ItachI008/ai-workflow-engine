# AI Workflow Engine

An AI-powered Request Intake system where users submit requests (name, email, message), and the backend automatically enriches each submission using an AI model — categorising, summarising, and assigning urgency — before storing it in MongoDB.

## Features Implemented

- Submission form with React Hook Form validation, loading spinner, success and error states
- Dashboard with skeleton loading, empty state, and error boundary
- Category filtering via real API calls with `?category=X`, reflected in the URL
- Paginated request list showing name, email, category badge, urgency, summary, and date
- AI enrichment via OpenRouter — category, summary, and urgency generated automatically
- Async fire-and-forget AI processing — POST responds 201 immediately
- Graceful fallback — if AI fails, record is saved with null fields, nothing is lost
- Full TypeScript on both client and server

---

## Environment Variables

### Server — `server/.env`

```env
MONGODB_URI=mongodb://localhost:27017/ai-workflow-engine
OPENROUTER_API_KEY=your_openrouter_api_key_here
PORT=4000
CLIENT_URL=http://localhost:3000
```

### Client — `client/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

---

## Running Locally

### Prerequisites
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas URI
- An OpenRouter account with a free API key from https://openrouter.ai/keys

### 1. Start the Server

```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI and OPENROUTER_API_KEY in .env
npm install
npm run start:dev
```

Server runs at `http://localhost:4000`

### 2. Start the Client

```bash
cd client
cp .env.local.example .env.local
npm install
npm run dev
```

Client runs at `http://localhost:3000`

---

## Known Limitations & Trade-offs

<<<<<<< HEAD
- **No real-time updates** : the dashboard does not auto-refresh when AI enrichment completes. You need to manually reload the page to see the category, summary, and urgency appear after submission.
- **Basic background processing** : AI enrichment uses `setImmediate()` which is sufficient but not production-grade. A proper job queue (BullMQ) would add retries and failure tracking.
- **Free tier rate limits** : OpenRouter free models allow roughly 20 requests/minute and 200 requests/day. Submitting too many requests quickly will result in failed enrichments (records are still saved with null AI fields).
- **No authentication** : this is a prototype build; there is no login or access control.
=======
| Method | Endpoint     | Description                                        |
|--------|--------------|----------------------------------------------------|
| POST   | `/requests`  | Submit a new request; responds 201 immediately     |
| GET    | `/requests`  | List requests — `?page=1&limit=10&category=billing`|

---

## Architecture Decisions

### NestJS Module Separation

The project uses two distinct feature modules: `RequestsModule` and `AiModule`.

- **RequestsModule** owns the HTTP layer — controller, service, DTO validation, and the Mongoose schema. It handles all CRUD concerns.
- **AiModule** owns the AI integration in isolation, it imports `HttpModule` and `ConfigModule` and exposes only `AiService`. The requests module imports `AiModule` to inject `AiService`.

This separation means the AI layer can be swapped, tested, or rate-limited independently without touching any request-handling logic.

### Async AI Processing

The `POST /requests` handler saves the document first and responds with HTTP 201 immediately. Then, using `setImmediate()`, the controller invokes `AiService.enrichRequest()` as a fire-and-forget background task. If the AI call fails for any reason (network error, rate limit, malformed JSON), the error is logged and the record remains in MongoDB with `null` AI fields — the submission is never lost.

### What I'd Improve With More Time

- Add a WebSocket or Server-Sent Events channel so the dashboard auto-refreshes when AI enrichment completes, instead of requiring a manual page reload.
- Add a Bull/BullMQ job queue for more robust background processing with retry logic and dead-letter handling.
- Add per-email rate limiting on the POST endpoint to prevent abuse.

---

## AI System Prompt

```
You are an intelligent support triage assistant for a SaaS platform. Your job is to analyse incoming user requests and classify them accurately.

Given a user submission, you must respond ONLY with a valid JSON object — no markdown, no code fences, no explanation, no preamble. Just raw JSON.

The JSON object must match this exact shape:
{
  "category": "<one of: billing | support | feedback | general>",
  "summary": "<a single clear sentence summarising the core issue or request>",
  "urgency": "<one of: low | medium | high>"
}

Classification rules:
- "billing": any mention of charges, invoices, payments, subscriptions, refunds, pricing
- "support": technical issues, bugs, errors, features not working, account access problems
- "feedback": suggestions, feature requests, compliments, improvement ideas
- "general": anything that does not clearly fit the above categories

Urgency rules:
- "high": financial loss, complete service outage, security issue, data loss, or explicit urgency signals
- "medium": degraded functionality, billing disputes, time-sensitive but not critical
- "low": general questions, feature requests, feedback, minor issues

Remember: respond with ONLY the JSON object. No other text.
```

---

## Known Limitations / Trade-offs

- Dashboard uses Next.js Server Components with full page re-fetch on filter change. This is correct and simple, but a React Query approach would give smoother client-side transitions.
- The `setImmediate()` fire-and-forget is sufficient but not production grade; a proper queue (Bull, Inngest) would add retries and observability.
- No authentication, this is a prototype/assessment build.
>>>>>>> f1e76bdc1fc02960227c97085b66a43762c0899e
