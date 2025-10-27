"""
Game logic for Srelttes.
This module contains the core game rules and state management.
"""

from typing import List, Dict, Optional
from dataclasses import dataclass
import json


@dataclass
class Player:
    """Represents a player in the game."""
    id: str
    name: str
    color: str
    resources: Dict[str, int]
    victory_points: int
    settlements: List[tuple]
    roads: List[tuple]
    cities: List[tuple]

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "color": self.color,
            "resources": self.resources,
            "victory_points": self.victory_points,
            "settlements": self.settlements,
            "roads": self.roads,
            "cities": self.cities,
        }


class GameState:
    """Manages the state of a Srelttes game."""

    def __init__(self, room_id: str):
        self.room_id = room_id
        self.players: List[Player] = []
        self.current_player_index = 0
        self.phase = "waiting"  # waiting, setup, playing, finished
        self.board = self._initialize_board()
        self.dice_roll: Optional[tuple] = None

    def _initialize_board(self):
        """Initialize the game board with hexes, resources, etc."""
        # This will be expanded with actual board generation logic
        return {
            "hexes": [],
            "ports": [],
            "robber_position": None,
        }

    def add_player(self, player_id: str, player_name: str, color: str) -> bool:
        """Add a player to the game."""
        if len(self.players) >= 4:
            return False

        if any(p.id == player_id for p in self.players):
            return False

        player = Player(
            id=player_id,
            name=player_name,
            color=color,
            resources={"wood": 0, "brick": 0, "sheep": 0, "wheat": 0, "ore": 0},
            victory_points=0,
            settlements=[],
            roads=[],
            cities=[],
        )
        self.players.append(player)
        return True

    def start_game(self) -> bool:
        """Start the game if enough players have joined."""
        if len(self.players) < 2:
            return False

        self.phase = "setup"
        return True

    def get_current_player(self) -> Optional[Player]:
        """Get the player whose turn it is."""
        if not self.players:
            return None
        return self.players[self.current_player_index]

    def next_turn(self):
        """Move to the next player's turn."""
        self.current_player_index = (self.current_player_index + 1) % len(self.players)
        self.dice_roll = None

    def roll_dice(self) -> tuple:
        """Roll two dice and return the result."""
        import random
        die1 = random.randint(1, 6)
        die2 = random.randint(1, 6)
        self.dice_roll = (die1, die2)
        return self.dice_roll

    def to_dict(self):
        """Convert game state to dictionary for serialization."""
        return {
            "room_id": self.room_id,
            "players": [p.to_dict() for p in self.players],
            "current_player_index": self.current_player_index,
            "phase": self.phase,
            "board": self.board,
            "dice_roll": self.dice_roll,
        }

    def to_json(self) -> str:
        """Convert game state to JSON string."""
        return json.dumps(self.to_dict())

    @classmethod
    def from_dict(cls, data: dict) -> "GameState":
        """Create a GameState from a dictionary."""
        game = cls(data["room_id"])
        game.current_player_index = data["current_player_index"]
        game.phase = data["phase"]
        game.board = data["board"]
        game.dice_roll = data.get("dice_roll")

        # Reconstruct players
        game.players = [
            Player(
                id=p["id"],
                name=p["name"],
                color=p["color"],
                resources=p["resources"],
                victory_points=p["victory_points"],
                settlements=p["settlements"],
                roads=p["roads"],
                cities=p["cities"],
            )
            for p in data["players"]
        ]

        return game
