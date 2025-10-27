# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A serverless multiplayer implementation of the Srelttes board game using React frontend and Python backend.

**Dual Backend Architecture:**
- **Local Development**: FastAPI backend (runs entirely locally, no cloud dependencies)
- **Production**: Cloudflare Workers + Durable Objects (scalable serverless deployment)

Both backends share the same game logic and API contract, allowing seamless development locally and deployment to Cloudflare.

## Tech Stack

- **Frontend**: React + TypeScript + Vite
- **Backend (Local)**: FastAPI + Python (local development)
- **Backend (Production)**: Cloudflare Workers with Python (first-class support)
- **State Management**: In-memory (local) or Durable Objects (Cloudflare)
- **Real-time**: WebSockets
- **Deployment**: Cloudflare Pages (frontend) + Workers (backend)

## Node Version Requirement

**CRITICAL**: This project requires Node.js v20+. The default shell uses Node v10.20.0 which is too old.

Always run this before any npm/node commands:
```bash
source ~/.nvm/nvm.sh && nvm use 22
```

## Development Commands

### Quick Start (Local Development - No Cloud Required)

**Easiest way to start both frontend and backend:**
```bash
./start-local.sh
```

This starts:
- Backend at http://localhost:8787 (FastAPI)
- Frontend at http://localhost:5173 (Vite)

### Manual Commands

#### Local Backend (FastAPI - Recommended for Development)
```bash
# Create virtual environment (first time only)
python3 -m venv backend-local/venv

# Activate virtual environment
source backend-local/venv/bin/activate

# Install dependencies
pip install -r backend-local/requirements.txt

# Run server
python backend-local/main.py
```

#### Cloudflare Backend (Production - Requires Cloudflare Account)
```bash
# Login to Cloudflare (first time only)
nvm use 22 && wrangler login

# Development server (uses Cloudflare's dev environment)
nvm use 22 && wrangler dev --config backend/wrangler.toml

# Deploy to production
nvm use 22 && wrangler deploy --config backend/wrangler.toml

# Tail logs from deployed worker
nvm use 22 && wrangler tail --config backend/wrangler.toml
```

#### Frontend (React + Vite)
```bash
# Install dependencies
nvm use 22 && npm install --prefix frontend

# Development server (http://localhost:5173)
nvm use 22 && npm run dev --prefix frontend

# Build for production
nvm use 22 && npm run build --prefix frontend

# Preview production build
nvm use 22 && npm run preview --prefix frontend
```

## Architecture

### Dual Backend Design

The project has **two backends with identical APIs**:

#### Local Backend (backend-local/)
- **Purpose**: Local development without cloud dependencies
- **Technology**: FastAPI + Python
- **State Storage**: In-memory (lost on restart)
- **Limitations**: Single server, no edge distribution
- **Advantages**: Zero setup, fast iteration, no costs

#### Cloudflare Backend (backend/)
- **Purpose**: Production deployment
- **Technology**: Cloudflare Workers + Durable Objects
- **State Storage**: Durable Objects (persistent, distributed)
- **Advantages**: Global edge network, automatic scaling, isolated game rooms

### Game Room System

Each game session is managed by a `GameRoom` instance:

**Local Mode:**
- GameRoom instances stored in Python dictionary
- WebSockets handled in-process
- State lost when server restarts

**Cloudflare Mode:**
- Each GameRoom is a Durable Object instance
- Isolated execution environment per room
- Automatic state persistence
- WebSockets with strong consistency

### Request Flow

**Local:**
```
Player Browser → FastAPI (/room/{id})
                      ↓
                 Get/Create GameRoom from dict
                      ↓
                 Handle WebSocket or HTTP request
```

**Cloudflare:**
```
Player Browser → Worker (index.py:on_fetch)
                      ↓
                 Parse room ID from URL
                      ↓
                 Get/Create Durable Object
                      ↓
                 Forward to GameRoom.fetch()
                      ↓
                 [WebSocket] or [HTTP] handling
```

### Python on Cloudflare Workers

This project uses Cloudflare's **first-class Python support** (not experimental):
- Full access to Durable Objects, KV, D1, R2, etc.
- Standard library support
- FFI to JavaScript APIs when needed
- Pyodide runtime (WebAssembly-based)

### State Management

Game state lives in two places:
1. **In-memory** (GameState class in game_logic.py) - active game state
2. **Persisted** (Durable Object storage) - for recovery after restarts

The `GameState` class in `backend/src/game_logic.py` is the source of truth for:
- Player list and turn order
- Board configuration (hexes, resources, ports)
- Current game phase (waiting, setup, playing, finished)
- Individual player resources, settlements, cities, roads

## Project Structure

```
/
├── frontend/              # React application
│   ├── src/              # React components and game UI
│   ├── .env.development  # Local backend config
│   ├── .env.production   # Cloudflare backend config
│   └── vite.config.ts
├── backend-local/        # Local development backend (FastAPI)
│   ├── main.py          # FastAPI server + GameRoom
│   ├── game_logic.py    # SHARED: Core game logic
│   └── requirements.txt
├── backend/              # Cloudflare Workers (production)
│   ├── src/
│   │   ├── index.py       # Worker entry point + GameRoom Durable Object
│   │   └── game_logic.py  # SHARED: Core game logic (copy from backend-local)
│   └── wrangler.toml      # Worker configuration
├── start-local.sh        # Quick start script for local dev
└── CLAUDE.md             # This file
```

**Important**: `game_logic.py` is shared between both backends. When you modify game logic, update both copies (or use symlinks).

## Key Implementation Notes

### Adding New Game Actions

When implementing new game actions (e.g., "build settlement", "trade resources"):

1. Add the game logic to `GameState` class in **both** `game_logic.py` files:
   - `backend-local/game_logic.py`
   - `backend/src/game_logic.py`
2. Handle the action in:
   - Local: `backend-local/main.py` → `GameRoom.handle_message()`
   - Cloudflare: `backend/src/index.py` → `GameRoom.handle_websocket()`
3. Broadcast the state update to all connected players via WebSocket
4. Update the React frontend to send/receive the action

**Tip**: Develop using local backend first, then copy game_logic.py to Cloudflare backend when deploying.

### WebSocket Message Format

Messages between frontend and backend should follow this pattern:
```python
{
    "type": "action_name",  # e.g., "join_game", "roll_dice", "build_settlement"
    "player_id": "...",
    "data": { ... }         # Action-specific data
}
```

### Durable Object Storage

To persist game state across Durable Object restarts:
```python
# Save state
await self.state.storage.put("game_state", game.to_dict())

# Load state
data = await self.state.storage.get("game_state")
if data:
    game = GameState.from_dict(data)
```

## Authentication & Player Management

Currently, player IDs are unverified. For production, consider:
- Cloudflare Access for authentication
- Zero Trust policies
- JWT tokens for player sessions

## Testing Strategy

- **Frontend**: Vite + Vitest for component testing
- **Backend (Local)**: pytest for game logic unit tests
- **Backend (Cloudflare)**: wrangler dev for testing with Cloudflare features
- **Integration**: `./start-local.sh` for full-stack local testing

## Migration Path: Local → Cloudflare

When ready to deploy to production:

1. **Copy game logic**: Ensure `backend/src/game_logic.py` matches `backend-local/game_logic.py`
2. **Test Cloudflare backend**: `wrangler dev --config backend/wrangler.toml`
3. **Update frontend env**: Change `.env.production` to point to your Worker URL
4. **Deploy Worker**: `wrangler deploy --config backend/wrangler.toml`
5. **Deploy frontend**: `wrangler pages deploy frontend/dist`

The frontend code doesn't change - it uses environment variables to switch between backends.
