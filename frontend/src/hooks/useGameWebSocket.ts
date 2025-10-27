import { useEffect, useRef, useState, useCallback } from 'react';
import { GameState, WebSocketMessage } from '../types/game';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8787';

interface UseGameWebSocketProps {
  roomId: string;
  playerId: string;
  onGameState?: (state: GameState) => void;
  onPlayerJoined?: (data: any) => void;
  onGameStarted?: (state: GameState) => void;
  onError?: (message: string) => void;
}

export function useGameWebSocket({
  roomId,
  playerId,
  onGameState,
  onPlayerJoined,
  onGameStarted,
  onError,
}: UseGameWebSocketProps) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);

  useEffect(() => {
    // Connect to WebSocket
    const ws = new WebSocket(`${WS_URL}/room/${roomId}`);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected to room:', roomId);
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const message: WebSocketMessage = JSON.parse(event.data);
      console.log('Received message:', message);

      switch (message.type) {
        case 'game_state':
          setGameState(message.data);
          onGameState?.(message.data);
          break;
        case 'player_joined':
          onPlayerJoined?.(message.data);
          break;
        case 'game_started':
          setGameState(message.data);
          onGameStarted?.(message.data);
          break;
        case 'dice_rolled':
          console.log('Dice rolled:', message.data);
          // Game state will be updated by the following game_state message
          break;
        case 'error':
          onError?.(message.data?.message || 'Unknown error');
          break;
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      onError?.('Connection error');
    };

    ws.onclose = (event) => {
      console.log('WebSocket disconnected', event.code, event.reason);
      setIsConnected(false);
    };

    return () => {
      console.log('Cleaning up WebSocket connection');
      ws.close();
    };
  }, [roomId]);

  const sendMessage = useCallback((message: WebSocketMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        ...message,
        player_id: playerId,
      }));
    } else {
      console.error('WebSocket is not connected');
    }
  }, [playerId]);

  const joinGame = useCallback((playerName: string, color: string) => {
    sendMessage({
      type: 'join_game',
      data: { name: playerName, color: color },
    });
  }, [sendMessage]);

  const startGame = useCallback(() => {
    sendMessage({
      type: 'start_game',
      data: {},
    });
  }, [sendMessage]);

  const requestState = useCallback(() => {
    sendMessage({
      type: 'get_state',
      data: {},
    });
  }, [sendMessage]);

  const rollDice = useCallback(() => {
    sendMessage({
      type: 'roll_dice',
      data: {},
    });
  }, [sendMessage]);

  return {
    isConnected,
    gameState,
    joinGame,
    startGame,
    requestState,
    rollDice,
    sendMessage,
  };
}
