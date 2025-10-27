export interface Player {
  id: string
  name: string
  color: string
  resources: {
    wood: number
    brick: number
    sheep: number
    wheat: number
    ore: number
  }
  victory_points: number
  settlements: [number, number][]
  roads: [number, number][]
  cities: [number, number][]
}

export interface GameBoard {
  hexes: any[]
  ports: any[]
  robber_position: number | null
}

export interface GameState {
  room_id: string
  players: Player[]
  current_player_index: number
  phase: 'waiting' | 'setup' | 'playing' | 'finished'
  board: GameBoard
  dice_roll: [number, number] | null
}

export type MessageType =
  | 'join_game'
  | 'start_game'
  | 'get_state'
  | 'player_joined'
  | 'game_started'
  | 'game_state'
  | 'error'

export interface WebSocketMessage {
  type: MessageType
  player_id?: string
  data?: any
}
