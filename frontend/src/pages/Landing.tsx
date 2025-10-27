import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

export function Landing() {
  const navigate = useNavigate();
  const [roomId, setRoomId] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [isCreating, setIsCreating] = useState(true);

  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleCreateRoom = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    const newRoomId = generateRoomId();
    navigate(`/game/${newRoomId}?name=${encodeURIComponent(playerName)}`);
  };

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!roomId.trim()) {
      alert('Please enter a room code');
      return;
    }
    navigate(`/game/${roomId.toUpperCase()}?name=${encodeURIComponent(playerName)}`);
  };

  return (
    <div className="landing">
      <div className="landing-container">
        <h1>🎲 Srelttes</h1>
        <p className="subtitle">Multiplayer Board Game</p>

        <div className="tabs">
          <button
            className={`tab ${isCreating ? 'active' : ''}`}
            onClick={() => setIsCreating(true)}
          >
            Create Game
          </button>
          <button
            className={`tab ${!isCreating ? 'active' : ''}`}
            onClick={() => setIsCreating(false)}
          >
            Join Game
          </button>
        </div>

        <div className="form">
          <div className="input-group">
            <label htmlFor="playerName">Your Name</label>
            <input
              id="playerName"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              maxLength={20}
            />
          </div>

          {!isCreating && (
            <div className="input-group">
              <label htmlFor="roomId">Room Code</label>
              <input
                id="roomId"
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="Enter room code"
                maxLength={6}
              />
            </div>
          )}

          <button
            className="primary-button"
            onClick={isCreating ? handleCreateRoom : handleJoinRoom}
          >
            {isCreating ? 'Create Room' : 'Join Room'}
          </button>
        </div>

        <div className="info">
          <h3>How to Play</h3>
          <ul>
            <li>Create a new game room or join an existing one</li>
            <li>Share the room code with 2-4 friends</li>
            <li>Wait for everyone to join, then start the game</li>
            <li>Build settlements, trade resources, and win!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
