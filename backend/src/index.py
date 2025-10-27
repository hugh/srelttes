from js import Response, Headers
from pyodide.ffi import to_js

class GameRoom:
    """
    Durable Object that manages a single game room.
    Each instance handles one game session with multiple players.
    """

    def __init__(self, state, env):
        self.state = state
        self.env = env
        self.sessions = []

    async def fetch(self, request):
        """Handle HTTP and WebSocket requests for this game room."""
        url = request.url

        # Handle WebSocket upgrade for real-time game updates
        if request.headers.get("Upgrade") == "websocket":
            return await self.handle_websocket(request)

        # Handle HTTP requests for game state
        return await self.handle_http(request)

    async def handle_websocket(self, request):
        """Set up WebSocket connection for a player."""
        # WebSocket handling will be implemented here
        # This allows real-time communication between players
        pair = self.env.WebSocketPair()
        client = pair[0]
        server = pair[1]

        # Accept the WebSocket connection
        server.accept()
        self.sessions.append(server)

        # Listen for messages
        async def on_message(event):
            message = event.data
            # Broadcast to all connected players
            for session in self.sessions:
                if session != server:
                    session.send(message)

        server.addEventListener("message", on_message)

        # Return the WebSocket response
        headers = Headers.new()
        headers.set("Upgrade", "websocket")
        return Response.new(None, to_js({"status": 101, "webSocket": client, "headers": headers}))

    async def handle_http(self, request):
        """Handle regular HTTP requests for game state."""
        headers = Headers.new()
        headers.set("Content-Type", "application/json")

        return Response.new(
            '{"status": "ok", "message": "Game room active"}',
            to_js({"headers": headers})
        )


async def on_fetch(request, env):
    """
    Main entry point for the Worker.
    Routes requests to appropriate game rooms.
    """
    url = request.url

    # Parse the room ID from the URL
    # Example: /room/abc123
    path = url.split("/")

    if len(path) >= 3 and path[-2] == "room":
        room_id = path[-1]

        # Get the Durable Object stub for this room
        id = env.GAME_ROOM.idFromName(room_id)
        stub = env.GAME_ROOM.get(id)

        # Forward the request to the Durable Object
        return await stub.fetch(request)

    # Default response for root path
    headers = Headers.new()
    headers.set("Content-Type", "application/json")
    headers.set("Access-Control-Allow-Origin", "*")

    return Response.new(
        '{"message": "Srelttes Game API", "version": "0.1.0"}',
        to_js({"headers": headers})
    )
