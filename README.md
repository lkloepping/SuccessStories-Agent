# Success Stories Agent

A conversational agent that helps collect success stories from development teams through a natural, low-friction interview process. Supports both text and voice input.

## Features

- **Conversational Interview**: Guides contributors through a structured interview to capture:
  - The problem/challenge they faced
  - The solution they implemented
  - Barriers and obstacles overcome
  - Results and success metrics

- **Voice Input**: Browser-based speech recognition for hands-free storytelling

- **Smart Follow-ups**: AI-powered conversation that asks relevant follow-up questions based on responses

- **Multiple Export Formats**: Export stories as Markdown, JSON, HTML, or Slack blocks

- **Services-Based Architecture**: Clean, modular backend designed for easy integration and provider swapping

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (React)                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │ Chat UI  │  │  Voice   │  │  Story   │  │    API Client    │ │
│  │          │  │  Input   │  │ Preview  │  │                  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Backend (Express/Node.js)                    │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                     API Layer (Routes)                       ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                 Application Services                         ││
│  │  ConversationService │ StoryService │ ExportService         ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │              Infrastructure (Providers)                      ││
│  │  ILLMProvider: OpenAI, Anthropic                            ││
│  │  IStorageProvider: FileSystem, InMemory                     ││
│  └─────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                   DI Container                               ││
│  └─────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────┘
```

## Deploy to GitHub Pages (share with others)

You can host the frontend on **GitHub Pages** and the backend on **Render** (free tier) so anyone can use the app via a link.

### 1. Push the repo to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

Create the repo on GitHub first (e.g. `SuccessStories-Agent`) if you haven’t already.

### 2. Deploy the backend on Render

1. Go to [render.com](https://render.com) and sign in (or use GitHub).
2. **New → Blueprint** and connect this repo, or **New → Web Service** and connect the repo and set:
   - **Root Directory:** `backend`
   - **Build Command:** `npm ci && npm run build`
   - **Start Command:** `node dist/index.js`
3. In the service **Environment** tab, add:
   - `OPENAI_API_KEY` (your key)
   - `CORS_ORIGIN` = `https://YOUR_USERNAME.github.io` (your GitHub Pages origin; add your repo path if using project Pages, e.g. `https://YOUR_USERNAME.github.io/YOUR_REPO_NAME`)
   - Optionally `OPENAI_MODEL` = `gpt-4o-mini`
4. Deploy. Copy the service URL (e.g. `https://success-stories-api.onrender.com`).

**Note:** On Render’s free tier, the filesystem is ephemeral, so stories are lost on redeploy unless you add a database later.

### 3. Deploy the frontend (choose one)

**Option A — Deploy from `main` (no GitHub Actions)**  
Build locally and have GitHub Pages serve the `docs/` folder on `main`.

1. From the repo root, run (use your repo name and backend URL):
   ```bash
   chmod +x scripts/deploy-pages.sh
   REPO_NAME=SuccessStories-Agent VITE_API_URL=https://success-stories-api.onrender.com ./scripts/deploy-pages.sh
   ```
2. Commit and push the generated `docs/` folder:
   ```bash
   git add docs
   git commit -m "Deploy frontend to GitHub Pages"
   git push origin main
   ```
3. In GitHub: **Settings → Pages** → **Source:** “Deploy from a branch” → Branch: **main** → Folder: **/docs** → Save.

Your site will be at **`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`**. To update the site after changes, run the script again, then commit and push `docs/`.

**Option B — Deploy with GitHub Actions**  
Let a workflow build and deploy on every push to `main`.

1. In your GitHub repo: **Settings → Secrets and variables → Actions** → New repository secret:
   - Name: `VITE_API_URL`
   - Value: your Render backend URL (e.g. `https://success-stories-api.onrender.com`) — no trailing slash.
2. **Settings → Pages** → **Source:** “GitHub Actions”.
3. Push to `main` (or run the “Deploy to GitHub Pages” workflow from the Actions tab).

The workflow will build the frontend and deploy it. Your app will be at **`https://YOUR_USERNAME.github.io/YOUR_REPO_NAME/`**.

---

## Quick Start (local)

### Prerequisites

- Node.js 18+
- An OpenAI or Anthropic API key

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment template and add your API key
cp env.example .env
# Edit .env and add your OPENAI_API_KEY or ANTHROPIC_API_KEY

# Start development server
npm run dev
```

The backend will start on `http://localhost:3001`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will start on `http://localhost:3000`

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `LLM_PROVIDER` | LLM provider to use (`openai` or `anthropic`) | `openai` |
| `OPENAI_API_KEY` | OpenAI API key | - |
| `OPENAI_MODEL` | OpenAI model to use | `gpt-4-turbo-preview` |
| `ANTHROPIC_API_KEY` | Anthropic API key | - |
| `ANTHROPIC_MODEL` | Anthropic model to use | `claude-3-sonnet-20240229` |
| `STORAGE_PROVIDER` | Storage provider (`file` or `memory`) | `file` |
| `STORAGE_PATH` | Path for file storage | `./data/stories` |
| `PORT` | Server port | `3001` |
| `CORS_ORIGIN` | Allowed CORS origin(s); comma-separated for multiple (e.g. GitHub Pages + localhost) | `http://localhost:3000` |

## API Endpoints

### Conversations

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/conversations` | POST | Start a new interview session |
| `/api/conversations/:id` | GET | Get session details |
| `/api/conversations/:id/messages` | POST | Send a message |
| `/api/conversations/:id/complete` | POST | Complete session, save story |
| `/api/conversations/:id/changes` | POST | Request changes to summary |

### Stories

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/stories` | GET | List all stories (with filtering) |
| `/api/stories/:id` | GET | Get a single story |
| `/api/stories/:id` | PATCH | Update a story |
| `/api/stories/:id` | DELETE | Delete a story |
| `/api/stories/:id/export` | GET | Export story (markdown/json/html/slack) |

### Health

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Basic health check |
| `/health/detailed` | GET | Detailed service status |

## Interview Flow

1. **Greeting**: Welcome and context setting
2. **Problem Discovery**: Understanding the challenge faced
3. **Solution Discovery**: Learning about the implemented solution
4. **Barriers Discovery**: Identifying obstacles overcome
5. **Resolution & Metrics**: Capturing results and success indicators
6. **Summary**: Review and approval
7. **Complete**: Story saved

## Extending the Agent

### Adding a New LLM Provider

1. Create a new class implementing `ILLMProvider` in `backend/src/infrastructure/llm/`
2. Register it in `backend/src/config/services.config.ts`
3. Add configuration options to `backend/src/config/index.ts`

### Adding a New Storage Provider

1. Create a new class implementing `IStorageProvider` in `backend/src/infrastructure/storage/`
2. Register it in `backend/src/config/services.config.ts`

### Customizing the Interview

- Modify questions in `backend/src/config/prompts.config.ts`
- Adjust phase behavior in `backend/src/domain/value-objects/StoryPhase.ts`
- Update the conversation service in `backend/src/application/services/ConversationService.ts`

## Tech Stack

### Backend
- Node.js with TypeScript
- Express.js
- OpenAI / Anthropic SDKs
- Zod for validation
- Custom DI container

### Frontend
- React 18 with TypeScript
- Vite
- Web Speech API for voice input
- CSS custom properties for theming

## License

MIT
