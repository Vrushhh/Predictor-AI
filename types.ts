
export interface TeamStats {
  winProbability: number;
  name: string;
}

export interface BookmakerOdds {
  provider: string;
  home: number;
  draw: number;
  away: number;
  openingHome?: number;
  openingDraw?: number;
  openingAway?: number;
}

export interface KeyBattle {
  players: string;
  analysis: string;
}

export interface FormMatch {
  result: string; // 'W', 'D', 'L'
  score: string;  // '2-1'
}

export interface MatchAnalysis {
  matchup: string;
  homeTeam: string;
  awayTeam: string;
  league: string;
  probabilities: {
    homeWin: number;
    draw: number;
    awayWin: number;
  };
  predictedScore: string;
  totalGoalsPrediction: string;
  cardsPrediction: string;
  bttsProbability: number;
  cornersPrediction: string;
  safeBets: string[];
  keyInsights: string[]; // Bullet points
  fullReport: string; // The raw markdown-like text
  sources: Array<{
    title: string;
    url: string;
  }>;
  lineupStatus: string; // 'Official' | 'Predicted'
  odds: BookmakerOdds[];
  recentForm: {
    home: FormMatch[];
    away: FormMatch[];
  };
  likelyScorers: string[];
  keyBattle: KeyBattle;
}

export interface Fixture {
  homeTeam: string;
  awayTeam: string;
  date: string;
  time: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface LeagueOption {
  id: string;
  name: string;
  icon: string; // Emoji for simplicity
}
