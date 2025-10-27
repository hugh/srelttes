import { GameState, Player } from '../types/game';
import { PlayerHand } from './PlayerHand';
import './GameBoard.css';

interface GameBoardProps {
  gameState: GameState;
  currentPlayerId: string;
  onLeave: () => void;
  onRollDice: () => void;
}

export function GameBoard({ gameState, currentPlayerId, onLeave, onRollDice }: GameBoardProps) {
  const currentPlayer = gameState.players.find(p => p.id === currentPlayerId);
  const activePlayer = gameState.players[gameState.current_player_index];
  const isMyTurn = activePlayer?.id === currentPlayerId;
  const hasRolled = gameState.dice_roll !== null;

  return (
    <div className="game-board">
      <div className="game-header">
        <div className="game-info">
          <h1>🎲 Srelttes</h1>
          <span className="room-id">Room: {gameState.room_id}</span>
        </div>
        <div className="game-status">
          <span className="phase-badge">{gameState.phase}</span>
          <button className="leave-btn" onClick={onLeave}>Leave</button>
        </div>
      </div>

      <div className="game-content">
        {/* Left sidebar - Other players */}
        <div className="players-sidebar">
          <h3>Players</h3>
          {gameState.players.map((player, index) => (
            <div
              key={player.id}
              className={`player-info-card ${
                index === gameState.current_player_index ? 'active' : ''
              } ${player.id === currentPlayerId ? 'current-user' : ''}`}
            >
              <div
                className="player-color-indicator"
                style={{ backgroundColor: player.color }}
              ></div>
              <div className="player-details">
                <div className="player-name-row">
                  <span className="player-name">{player.name}</span>
                  {player.id === currentPlayerId && <span className="you-badge">You</span>}
                </div>
                <div className="player-stats">
                  <span className="victory-points">🏆 {player.victory_points} VP</span>
                  <span className="resources">
                    📦 {Object.values(player.resources).reduce((a, b) => a + b, 0)}
                  </span>
                </div>
                <div className="player-buildings">
                  <span>🏠 {player.settlements.length}</span>
                  <span>🏛️ {player.cities.length}</span>
                  <span>🛤️ {player.roads.length}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Center - Game board */}
        <div className="board-area">
          <div className="turn-indicator">
            {isMyTurn ? (
              <div className="your-turn">
                <span className="turn-text">Your Turn!</span>
                {gameState.dice_roll && (
                  <span className="dice-result">
                    🎲 Rolled: {gameState.dice_roll[0]} + {gameState.dice_roll[1]} = {gameState.dice_roll[0] + gameState.dice_roll[1]}
                  </span>
                )}
              </div>
            ) : (
              <div className="waiting-turn">
                <span className="turn-text">
                  {activePlayer?.name}'s Turn
                </span>
              </div>
            )}
          </div>

          {/* Placeholder board - will be enhanced later */}
          <div className="board-placeholder">
            <div className="board-message">
              <h2>🗺️ Game Board</h2>
              <p>Board visualization coming soon!</p>
              <p className="hint">
                The hex-based board with resources, settlements, cities, and roads will be displayed here.
              </p>
            </div>
          </div>
        </div>

        {/* Right sidebar - Current player's hand */}
        {currentPlayer && (
          <div className="player-hand-sidebar">
            <PlayerHand
              player={currentPlayer}
              isMyTurn={isMyTurn}
              hasRolled={hasRolled}
              onRollDice={onRollDice}
            />
          </div>
        )}
      </div>
    </div>
  );
}
