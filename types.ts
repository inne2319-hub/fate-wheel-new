
export enum DrawResult {
  WIN = 'WIN',
  LOSE = 'LOSE',
  PENDING = 'PENDING'
}

export interface Participant {
  id: string;
  name: string;
  result: DrawResult;
  decree?: string;
}

export interface WheelConfig {
  totalParticipants: number;
  totalWinners: number;
}
