"""
Local development server for Srelttes game.
Mimics Cloudflare Workers + Durable Objects architecture.

LIMITATIONS vs Cloudflare:
- Game rooms stored in memory (lost on restart)
- Single server instance (no edge distribution)
- No automatic scaling
- WebSockets handled in-process (not isolated like Durable Objects)

MIGRATION PATH:
- Game logic is identical (game_logic.py)
- API contract is the same
- WebSocket message format is the same
- Frontend code works with both backends
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List
import json
import asyncio
from game_logic import GameState

app = FastAPI(title="Srelttes Game API (Local)")

# CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage (simulates Durable Objects)
# Key: room_id, Value: GameRoom instance
game_rooms: Dict[str, "GameRoom"] = {}


class GameRoom:
    """
    Simulates a Durable Object.
    In local mode: stored in memory
    In Cloudflare: isolated Durable Object instance
    """

    def __init__(self, room_id: str):
        self.room_id = room_id
        self.game_state = GameState(room_id)
        self.connections: List[WebSocket] = []
        self.lock = asyncio.Lock()

    async def broadcast(self, message: dict, exclude: WebSocket = None):
        """Send message to all connected clients."""
        message_json = json.dumps(message)
        for connection in self.connections:
            if connection != exclude:
                try:
                    await connection.send_text(message_json)
                except:
                    # Connection closed, will be cleaned up later
                    pass

    async def handle_message(self, websocket: WebSocket, data: dict):
        """Handle incoming WebSocket message."""
        msg_type = data.get("type")
        player_id = data.get("player_id")
        payload = data.get("data", {})

        async with self.lock:
            if msg_type == "join_game":
                player_name = payload.get("name", "Player")
                color = payload.get("color", "blue")

                success = self.game_state.add_player(player_id, player_name, color)

                if success:
                    await self.broadcast({
                        "type": "player_joined",
                        "data": {
                            "player_id": player_id,
                            "player_name": player_name,
                            "color": color,
                        }
                    })

                    # Send current game state to the new player
                    await websocket.send_text(json.dumps({
                        "type": "game_state",
                        "data": self.game_state.to_dict()
                    }))
                else:
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "data": {"message": "Could not join game"}
                    }))

            elif msg_type == "start_game":
                if self.game_state.start_game():
                    await self.broadcast({
                        "type": "game_started",
                        "data": self.game_state.to_dict()
                    })

            elif msg_type == "get_state":
                await websocket.send_text(json.dumps({
                    "type": "game_state",
                    "data": self.game_state.to_dict()
                }))

            elif msg_type == "roll_dice":
                # Only the current player can roll dice
                current_player = self.game_state.get_current_player()
                if not current_player or current_player.id != player_id:
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "data": {"message": "Not your turn"}
                    }))
                    return

                # Can't roll if already rolled this turn
                if self.game_state.dice_roll is not None:
                    await websocket.send_text(json.dumps({
                        "type": "error",
                        "data": {"message": "Already rolled this turn"}
                    }))
                    return

                # Roll the dice
                dice_result = self.game_state.roll_dice()

                # Broadcast the dice roll to all players
                await self.broadcast({
                    "type": "dice_rolled",
                    "data": {
                        "player_id": player_id,
                        "dice": dice_result,
                        "total": sum(dice_result)
                    }
                })

                # Send updated game state to all players
                await self.broadcast({
                    "type": "game_state",
                    "data": self.game_state.to_dict()
                })

            # Add more message types as we develop game features
            # e.g., "build_settlement", "trade", etc.


@app.get("/")
async def root():
    """API info endpoint."""
    return {
        "message": "Srelttes Game API (Local Development)",
        "version": "0.1.0",
        "mode": "local",
        "note": "This is the local development backend. Use Cloudflare Workers for production."
    }


@app.get("/room/{room_id}")
async def get_room(room_id: str):
    """Get game room state via HTTP."""
    if room_id not in game_rooms:
        return {"error": "Room not found", "room_id": room_id}

    room = game_rooms[room_id]
    return {
        "room_id": room_id,
        "game_state": room.game_state.to_dict(),
        "connected_players": len(room.connections)
    }


@app.websocket("/room/{room_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str):
    """
    WebSocket endpoint for real-time game updates.
    Mimics Cloudflare Durable Object WebSocket handling.
    """
    await websocket.accept()

    # Get or create game room (simulates Durable Object.get())
    if room_id not in game_rooms:
        game_rooms[room_id] = GameRoom(room_id)

    room = game_rooms[room_id]
    room.connections.append(websocket)

    try:
        while True:
            # Receive message from client
            text_data = await websocket.receive_text()
            data = json.loads(text_data)

            # Handle the message
            await room.handle_message(websocket, data)

    except WebSocketDisconnect:
        if websocket in room.connections:
            room.connections.remove(websocket)
        # Could add cleanup logic here (e.g., remove player from game)
    except Exception as e:
        print(f"WebSocket error: {e}")
        if websocket in room.connections:
            room.connections.remove(websocket)


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "active_rooms": len(game_rooms),
        "total_connections": sum(len(room.connections) for room in game_rooms.values())
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8787)
