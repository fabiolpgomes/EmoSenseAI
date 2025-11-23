
export interface SentimentData {
  emotion: string;
  confidence: number;
  description: string;
  emoji: string;
  latency?: number; // Tempo de resposta da API em ms
}

export enum AppState {
  IDLE = 'IDLE',
  SCANNING = 'SCANNING',
  ERROR = 'ERROR',
}

export interface AnalysisHistoryItem extends SentimentData {
  timestamp: number;
}
