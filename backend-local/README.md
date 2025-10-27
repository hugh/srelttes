# Srelttes Backend (Local Development)

Local Python backend using FastAPI. Runs entirely locally without cloud dependencies.

## Purpose

This is a **local development version** that mimics the Cloudflare Workers architecture:
- Same game logic
- Same API endpoints
- Same WebSocket message format
- **No cloud credentials needed**

## Limitations vs Cloudflare

| Feature | Local | Cloudflare |
|---------|-------|------------|
| Game state persistence | In-memory only | Durable Objects (persistent) |
| Scalability | Single server | Global edge network |
| Room isolation | In-process | Separate Durable Object instances |
| Cost | Free | Free tier, then usage-based |
| Setup | Python only | Cloudflare account required |

## Setup

1. Create a Python virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running

Start the server:
```bash
python main.py
```

Server runs at `http://localhost:8787` (same port as Cloudflare Workers dev mode)

## API Endpoints

- `GET /` - API info
- `GET /health` - Health check
- `GET /room/{roomId}` - Get game room state (HTTP)
- `WebSocket /room/{roomId}` - Real-time game updates (WebSocket)

## WebSocket Message Format

All messages follow this structure:
```json
{
  "type": "message_type",
  "player_id": "unique_player_id",
  "data": { /* message-specific data */ }
}
```

### Supported Messages

**Client → Server:**
- `join_game` - Join a game room
- `start_game` - Start the game
- `get_state` - Request current game state

**Server → Client:**
- `player_joined` - A player joined the room
- `game_started` - Game has started
- `game_state` - Current state of the game
- `error` - Error message

## Migration to Cloudflare

When ready to deploy to Cloudflare:
1. Copy `game_logic.py` to `backend/src/`
2. Update `backend/src/index.py` with any new message types
3. Deploy with `wrangler deploy`
4. Update frontend to use Cloudflare Worker URL

The API contract is identical, so frontend code requires no changes.
