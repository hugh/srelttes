# Testing the Srelttes Game

## What's Been Built

✅ **Landing Page** - Create or join game rooms
✅ **Game Lobby** - Wait for players and start the game
✅ **Game Board** - View game state, players, and turn order
✅ **Player Hand** - See your resources and available actions
✅ **WebSocket Connection** - Real-time multiplayer communication

## How to Test

### 1. Start the Servers

If you haven't already, run:
```bash
./start-local.sh
```

Or manually:
```bash
# Terminal 1 - Backend
python3 -m venv backend-local/venv
source backend-local/venv/bin/activate
pip install -r backend-local/requirements.txt
python backend-local/main.py

# Terminal 2 - Frontend
nvm use 22
npm run dev --prefix frontend
```

### 2. Test Single Player

1. Open http://localhost:5173
2. Enter your name (e.g., "Alice")
3. Click "Create Room"
4. You'll see the lobby with your player card
5. Room code is displayed (e.g., "ABC123")

### 3. Test Multiplayer (Open 2+ Browser Windows)

**Window 1 (Create Game):**
1. Go to http://localhost:5173
2. Enter name "Alice"
3. Click "Create Room"
4. Copy the room code (e.g., "ABC123")

**Window 2 (Join Game):**
1. Go to http://localhost:5173
2. Click "Join Game" tab
3. Enter name "Bob"
4. Enter the room code from Window 1
5. Click "Join Room"

**Back to Window 1:**
1. You should see Bob appear in the player list (real-time!)
2. Click "Start Game" (host only)

**Both Windows:**
- Should transition to the game board
- See all players listed on the left
- See turn indicator at top
- See your resources and actions on the right

### 4. Check Backend API

Visit these URLs to verify the backend:
- http://localhost:8787 - API info
- http://localhost:8787/health - Health check

## Current Features

✅ Create/join rooms with unique codes
✅ Real-time player joining
✅ Player colors automatically assigned
✅ Host can start the game
✅ Turn indicator shows whose turn it is
✅ Resource cards displayed (currently all at 0)
✅ Victory points and building counts tracked

## What's Not Implemented Yet

🔨 Actual game board with hex tiles
🔨 Dice rolling
🔨 Resource distribution
🔨 Building settlements/roads/cities
🔨 Trading between players
🔨 Victory point calculation
🔨 Win condition

## Known Issues

- Game state is lost if backend restarts (in-memory storage)
- No reconnection logic if WebSocket drops
- Action buttons are disabled (not yet implemented)
- Board is a placeholder

## Next Steps

1. **Implement dice rolling** - Add backend logic and wire up the button
2. **Resource distribution** - Give players resources based on dice roll
3. **Build the hex board** - Render actual Srelttes board with tiles
4. **Building placement** - Allow players to place settlements and roads
5. **Trading system** - Player-to-player and bank trades
