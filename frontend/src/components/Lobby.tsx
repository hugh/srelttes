import { Player } from '../types/game';
import './Lobby.css';

interface LobbyProps {
  roomId: string;
  players: Player[];
  currentPlayerId: string;
  onStartGame: () => void;
  onLeave: () => void;
}

export function Lobby({ roomId, players, currentPlayerId, onStartGame, onLeave }: LobbyProps) {
  const canStart = players.length >= 2;
  const isHost = players.length > 0 && players[0].id === currentPlayerId;

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomId);
    alert('Room code copied to clipboard!');
  };

  return (
    <div className="lobby">
      <div className="lobby-container">
        <div className="lobby-header">
          <h1>Game Lobby</h1>
          <button className="leave-button" onClick={onLeave}>
            Leave
          </button>
        </div>

        <div className="room-info">
          <div className="room-code">
            <span className="label">Room Code:</span>
            <span className="code">{roomId}</span>
            <button className="copy-button" onClick={copyRoomCode}>
              📋 Copy
            </button>
          </div>
          <p className="instruction">Share this code with friends to invite them!</p>
        </div>

        <div className="players-section">
          <h2>Players ({players.length}/4)</h2>
          <div className="players-list">
            {players.map((player, index) => (
              <div key={player.id} className="player-card">
                <div
                  className="player-color"
                  style={{ backgroundColor: player.color }}
                ></div>
                <div className="player-info">
                  <span className="player-name">
                    {player.name}
                    {player.id === currentPlayerId && ' (You)'}
                    {index === 0 && ' 👑'}
                  </span>
                </div>
              </div>
            ))}

            {/* Empty slots */}
            {Array.from({ length: 4 - players.length }).map((_, i) => (
              <div key={`empty-${i}`} className="player-card empty">
                <div className="player-color empty-color"></div>
                <div className="player-info">
                  <span className="player-name">Waiting for player...</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lobby-actions">
          {isHost ? (
            <>
              <button
                className="start-button"
                onClick={onStartGame}
                disabled={!canStart}
              >
                {canStart ? 'Start Game' : 'Waiting for players...'}
              </button>
              {!canStart && (
                <p className="hint">Need at least 2 players to start</p>
              )}
            </>
          ) : (
            <p className="waiting-message">Waiting for host to start the game...</p>
          )}
        </div>
      </div>
    </div>
  );
}
