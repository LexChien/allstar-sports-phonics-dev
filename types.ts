
export enum GameMode {
  MENU = 'MENU',
  BASEBALL = 'BASEBALL',
  SOCCER = 'SOCCER',
  TENNIS = 'TENNIS',
  BASKETBALL = 'BASKETBALL'
}

export enum GameState {
  IDLE = 'IDLE',       // Waiting for user input
  CORRECT = 'CORRECT', // Animation playing
  WRONG = 'WRONG',     // Shake effect
  LOADING = 'LOADING'  // Fetching next question/audio
}

export interface Question {
  target: string;
  options: string[];
}

export interface LeaderboardRecord {
  id: string;
  name: string;
  score: number;
  maxStreak: number;
  date: number; // timestamp
}
