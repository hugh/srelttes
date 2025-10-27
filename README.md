# Srelttes Multiplayer Game

A serverless multiplayer implementation of Srelttes, built with React and Python.

## Features

- **Real-time multiplayer gameplay** via WebSockets
- **Dual backend architecture** for flexible development and deployment
- **Srelttes game mechanics** - board, resources, building, trading
- **Responsive web UI** built with React

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend (Local)**: FastAPI + Python
- **Backend (Production)**: Cloudflare Workers (Python) + Durable Objects
- **Real-time**: WebSockets
- **Deployment**: Cloudflare Pages + Workers

## Quick Start (Local Development)

**No cloud credentials needed!**

1. Ensure you have Node.js v20+ and Python 3.8+:
```bash
nvm use 22
python3 --version
```

2. Run the local development environment:
```bash
./start-local.sh
```

3. Open your browser:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:8787

That's it! The game runs entirely locally.

## Project Structure

- `frontend/` - React application
- `backend-local/` - FastAPI backend (local development)
- `backend/` - Cloudflare Workers (production deployment)
- `start-local.sh` - Quick start script

## Architecture

This project uses a **dual backend approach**:

| Mode | Backend | State | Use Case |
|------|---------|-------|----------|
| **Local** | FastAPI | In-memory | Development, testing, no setup required |
| **Production** | Cloudflare Workers | Durable Objects | Deployed game, global scale, persistent state |

Both backends:
- Share identical game logic
- Use the same API endpoints
- Support WebSockets for real-time updates
- Work with the same frontend code

## Development

See individual README files:
- `frontend/README.md` - React frontend
- `backend-local/README.md` - Local FastAPI backend
- `backend/README.md` - Cloudflare Workers backend

## Deployment to Cloudflare

When ready for production:

1. Login to Cloudflare:
```bash
nvm use 22 && wrangler login
```

2. Deploy backend:
```bash
wrangler deploy --config backend/wrangler.toml
```

3. Deploy frontend:
```bash
npm run build --prefix frontend
wrangler pages deploy frontend/dist
```

See `CLAUDE.md` for detailed migration instructions.
