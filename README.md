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
