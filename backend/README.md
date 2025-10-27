# Settlers Backend

Cloudflare Workers backend written in Python with Durable Objects for game state management.

## Prerequisites

- Node.js v20+ (for Wrangler CLI)
- Wrangler CLI (`npm install -g wrangler`)
- Cloudflare account

## Setup

1. Ensure you're using Node 22:
```bash
nvm use 22
```

2. Login to Cloudflare (if not already logged in):
```bash
wrangler login
```

## Development

Run the development server:
```bash
wrangler dev
```

This starts a local server at `http://localhost:8787`

## Deployment

Deploy to Cloudflare:
```bash
wrangler deploy
```

## Project Structure

- `src/index.py` - Main Worker entry point and GameRoom Durable Object
- `wrangler.toml` - Wrangler configuration

## API Endpoints

- `GET /` - API info
- `GET /room/{roomId}` - Get game room state
- WebSocket `/room/{roomId}` - Real-time game updates
