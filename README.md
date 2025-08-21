# Teknito AI Policy API

A tiny Node/Express API that fetches a URL, extracts page text, runs heuristic policy checks,
and returns a compliance score + issues/fixes. Designed for Render/Vercel/Railway.

## Endpoints
POST /api/scan
Body: { "url": "https://example.com" }
Response: { "score": 83, "issues": [ { "issue": "...", "fix": "..." } ] }

## Deploy to Render (simple)
1) Create a new **GitHub repo** (empty), upload these files (package.json, server.js).
   - On GitHub: New repo → **Add file → Upload files** → drag files → Commit.
2) Go to **render.com** → New + → **Web Service** → connect your GitHub, pick this repo.
3) Set:
   - Start command: `npm start`
   - Region: close to your audience
   - Environment: Node 18+
   - (Optional) ALLOWED_ORIGIN: `https://YOUR-DOMAIN.com` (for stricter CORS)
4) Click **Deploy**. After deploy, Render shows a URL like `https://xyz.onrender.com`.

## Connect your frontend
Edit your frontend `index.html` and set:
  const BACKEND_URL = "https://xyz.onrender.com";

## Optional: OpenAI enhancement
If you later want LLM-based suggestions, add OpenAI code and set env var `OPENAI_API_KEY` on Render.
