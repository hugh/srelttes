import { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { useGameWebSocket } from '../hooks/useGameWebSocket';
import { GameState } from '../types/game';
import { Lobby } from '../components/Lobby';
import { GameBoard } from '../components/GameBoard';
import './Game.css';

const PLAYER_COLORS = ['red', 'blue', 'orange', 'white'];

export function Game() {
  const { roomId } = useParams<{ roomId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const playerName = searchParams.get('name');

  const [playerId] = useState(() => Math.random().toString(36).substring(2, 15));
  const [playerColor, setPlayerColor] = useState<string>('');
  const [hasJoined, setHasJoined] = useState(false);
  const [error, setError] = useState<string>('');

  if (!roomId || !playerName) {
    navigate('/');
    return null;
  }

  const {
    isConnected,
    gameState,
    joinGame,
    startGame,
    rollDice,
  } = useGameWebSocket({
    roomId,
    playerId,
    onGameState: (state: GameState) => {
      console.log('Game state updated:', state);
      setError(''); // Clear any previous errors
    },
    onPlayerJoined: (data) => {
      console.log('Player joined:', data);
      setError(''); // Clear any previous errors
    },
    onGameStarted: (state: GameState) => {
      console.log('Game started!', state);
      setError(''); // Clear any previous errors
    },
    onError: (message) => {
      setError(message);
    },
  });

  // Clear error when connection is established
  useEffect(() => {
    if (isConnected) {
      setError('');
    }
  }, [isConnected]);

  // Auto-join when connected
  useEffect(() => {
    if (isConnected && !hasJoined && playerName) {
      // Pick a color that's not taken
      const takenColors = gameState?.players.map(p => p.color) || [];
      const availableColor = PLAYER_COLORS.find(c => !takenColors.includes(c)) || PLAYER_COLORS[0];
      setPlayerColor(availableColor);

      joinGame(playerName, availableColor);
      setHasJoined(true);
    }
  }, [isConnected, hasJoined, playerName]);

  const handleStartGame = () => {
    startGame();
  };

  const handleLeaveRoom = () => {
    navigate('/');
  };

  if (!isConnected) {
    return (
      <div className="game-loading">
        <div className="spinner"></div>
        <p>Connecting to room {roomId}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="game-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={handleLeaveRoom}>Back to Home</button>
      </div>
    );
  }

  // Show lobby if game hasn't started
  if (!gameState || gameState.phase === 'waiting') {
    return (
      <Lobby
        roomId={roomId}
        players={gameState?.players || []}
        currentPlayerId={playerId}
        onStartGame={handleStartGame}
        onLeave={handleLeaveRoom}
      />
    );
  }

  // Show game board once started
  return (
    <GameBoard
      gameState={gameState}
      currentPlayerId={playerId}
      onLeave={handleLeaveRoom}
      onRollDice={rollDice}
    />
  );
}
