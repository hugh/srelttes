import { Player } from '../types/game';
import './PlayerHand.css';

interface PlayerHandProps {
  player: Player;
  isMyTurn: boolean;
  hasRolled: boolean;
  onRollDice: () => void;
}

const RESOURCE_ICONS: Record<string, string> = {
  wood: '🌲',
  brick: '🧱',
  sheep: '🐑',
  wheat: '🌾',
  ore: '⛰️',
};

const RESOURCE_COLORS: Record<string, string> = {
  wood: '#8B4513',
  brick: '#CD5C5C',
  sheep: '#90EE90',
  wheat: '#FFD700',
  ore: '#708090',
};

export function PlayerHand({ player, isMyTurn, hasRolled, onRollDice }: PlayerHandProps) {
  const totalResources = Object.values(player.resources).reduce((a, b) => a + b, 0);

  return (
    <div className="player-hand">
      <div className="hand-header">
        <h3>Your Hand</h3>
        <span className="total-resources">{totalResources} cards</span>
      </div>

      <div className="resources-grid">
        {Object.entries(player.resources).map(([resource, count]) => (
          <div key={resource} className="resource-card">
            <div
              className="resource-icon"
              style={{ backgroundColor: RESOURCE_COLORS[resource] }}
            >
              <span>{RESOURCE_ICONS[resource]}</span>
            </div>
            <div className="resource-info">
              <span className="resource-name">{resource}</span>
              <span className="resource-count">{count}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="actions-section">
        <h4>Actions</h4>
        {isMyTurn ? (
          <div className="action-buttons">
            <button
              className="action-btn"
              onClick={onRollDice}
              disabled={hasRolled}
            >
              🎲 Roll Dice {hasRolled && '✓'}
            </button>
            <button className="action-btn" disabled>
              🏠 Build Settlement
            </button>
            <button className="action-btn" disabled>
              🛤️ Build Road
            </button>
            <button className="action-btn" disabled>
              🏛️ Upgrade to City
            </button>
            <button className="action-btn" disabled>
              🔄 Trade
            </button>
            <button className="action-btn end-turn" disabled>
              ✅ End Turn
            </button>
          </div>
        ) : (
          <p className="waiting-message">Waiting for your turn...</p>
        )}
      </div>

      <div className="player-stats-detail">
        <h4>Your Progress</h4>
        <div className="stat-row">
          <span>Victory Points</span>
          <span className="stat-value">{player.victory_points}</span>
        </div>
        <div className="stat-row">
          <span>Settlements</span>
          <span className="stat-value">{player.settlements.length}/5</span>
        </div>
        <div className="stat-row">
          <span>Cities</span>
          <span className="stat-value">{player.cities.length}/4</span>
        </div>
        <div className="stat-row">
          <span>Roads</span>
          <span className="stat-value">{player.roads.length}/15</span>
        </div>
      </div>
    </div>
  );
}
