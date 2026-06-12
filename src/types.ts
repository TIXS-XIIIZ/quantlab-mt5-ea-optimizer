export interface Parameter {
  id: string;
  name: string;
  type: 'int' | 'double' | 'bool';
  defaultVal: number;
  start: number;
  step: number;
  stop: number;
  optimize: boolean;
}

export interface EquityPoint {
  date: string;
  profit: number;
  balance: number;
  equity: number;
  margin: number;
}

export interface OptimizationResult {
  id: string;
  pass: number;
  profit: number;
  drawdown: number;
  trades: number;
  winRate: number;
  profitFactor: number;
  expectedPayoff: number;
  customScore: number;
  params: Record<string, number>;
  equityCurve: EquityPoint[];

  // MT5 Detailed Report Metrics
  initialDeposit: number;
  grossProfit: number;
  grossLoss: number;
  recoveryFactor: number;
  sharpeRatio: number;
  shortTrades: number;
  shortTradesWon: number;
  longTrades: number;
  longTradesWon: number;
  profitTrades: number;
  lossTrades: number;
  largestProfitTrade: number;
  largestLossTrade: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  balanceDDMax: number;
  balanceDDRel: number;
  equityDDMax: number;
  equityDDRel: number;
}

export interface WorkflowState {
  currentStep: number;
  selectedFile: string | null;
  parameters: Parameter[];
  isRunning: boolean;
  progress: number;
  results: OptimizationResult[];
}

export interface ExpertAdvisor {
  id: string;
  name: string;
  fileName: string;
  description: string;
  addedAt: string;
  isCustom?: boolean;
  parameters: Parameter[];
}
