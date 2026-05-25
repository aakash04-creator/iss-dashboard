# 🛸 Real-Time ISS & News Dashboard

A full-stack React dashboard featuring live ISS tracking, news aggregation, AI chatbot, and interactive charts.

## Features

- **Part 1: ISS Live Tracking** — Live position every 15s via Leaflet map, Haversine speed calc, path trajectory, people in space
- **Part 2: News Dashboard** — 5 categories × 10 articles, search, sort, localStorage caching (15min), skeleton loaders
- **Part 3: AI Chatbot** — Mistral-7B via Hugging Face, restricted to dashboard data only, persists 30 messages
- **Part 4: Charts** — ISS Speed line chart (30 readings), News doughnut chart (click to filter), Leaflet map
- **Part 5: UI/UX** — Dark/light mode, fully responsive, toast notifications, error states, loading skeletons

---

## Setup

### 1. Clone & Install

```bash
git clone <https://github.com/aakash04-creator/iss-dashboard.git>
cd iss-dashboard
npm install
```

### 2. Environment Variables

Create a `.env` file in the root:

```env
VITE_NEWS_API_KEY= https://newsapi.org/v2/top-headlines
VITE_AI_TOKEN= https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2
```

- **NewsAPI key**: Sign up at https://newsapi.org with your student email
- **Hugging Face token**: Sign up at https://huggingface.co → Settings → Access Tokens

### 3. Run Locally

```bash
npm run dev
```

Open http://localhost:5173

### 4. Build

```bash
npm run build
```

---

## Deployment (Vercel)

### Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/aakash04-creator/iss-dashboard.git
git push -u origin main
```

### Step 2 — Deploy via Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
vercel --prod
```

### Step 3 — Add Environment Variables in Vercel Dashboard

1. Go to your project → Settings → Environment Variables
2. Add:
   - `VITE_NEWS_API_KEY` = `https://newsapi.org/v2/top-headlines`
   - `VITE_AI_TOKEN` = `https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2`
3. Redeploy: `vercel --prod`

---

## APIs Used

| Service | Endpoint |
|---------|----------|
| ISS Position | `http://api.open-notify.org/iss-now.json` |
| People in Space | `http://api.open-notify.org/astros.json` |
| News | `https://newsapi.org/v2/top-headlines` |
| AI Model | `https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2` |

---

## Assignment Answer

**Question: Which LLM model did you use in this application, and why?**

I used **Mistral-7B-Instruct-v0.2** by MistralAI, accessed via the Hugging Face Inference API.

**Reasons:**
1. **Instruction-following**: The `-Instruct` variant is fine-tuned to follow specific instructions, making it ideal for restricting the chatbot to only use dashboard data (ISS + news).
2. **Free access**: Available via Hugging Face free tier, no paid subscription needed.
3. **Context handling**: Mistral-7B efficiently handles the large context window needed to inject ISS position, speed, astronaut names, and news article summaries as a system prompt.
4. **Performance**: Despite being a 7B parameter model, it produces coherent, relevant answers — sufficient for a dashboard Q&A chatbot.
5. **Prompt format**: Supports `[INST]...[/INST]` instruction format with `<<SYS>>` system prompts, giving precise control over the bot's behavior and knowledge scope.

---

## Tech Stack

- **Framework**: React 18 + Vite
- **Map**: Leaflet.js + react-leaflet
- **Charts**: Chart.js + react-chartjs-2
- **Styling**: Pure CSS with CSS variables (dark/light themes)
- **AI**: Hugging Face Inference API (Mistral-7B-Instruct-v0.2)
- **Deployment**: Vercel
