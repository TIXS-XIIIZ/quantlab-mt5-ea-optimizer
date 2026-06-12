import { Parameter, OptimizationResult, ExpertAdvisor } from '../types';

export const mockParameters: Parameter[] = [
  { id: '1', name: 'TakeProfit', type: 'int', defaultVal: 50, start: 50, step: 10, stop: 100, optimize: true },
  { id: '2', name: 'StopLoss', type: 'int', defaultVal: 50, start: 30, step: 10, stop: 80, optimize: true },
  { id: '3', name: 'MA_Fast_Period', type: 'int', defaultVal: 14, start: 10, step: 2, stop: 24, optimize: true },
  { id: '4', name: 'MA_Slow_Period', type: 'int', defaultVal: 50, start: 40, step: 5, stop: 80, optimize: false },
  { id: '5', name: 'RiskPercent', type: 'double', defaultVal: 1.0, start: 0.5, step: 0.5, stop: 2.0, optimize: false },
  { id: '6', name: 'UseTrailingStop', type: 'bool', defaultVal: 1, start: 0, step: 1, stop: 1, optimize: false },
];

export const initialEAs: ExpertAdvisor[] = [
  {
    id: 'ea-1',
    name: 'GoldScalper',
    fileName: 'GoldScalper_v2.ex5',
    description: 'High frequency scalping expert advisor designed for XAUUSD (Gold) pairs during low-volatility sessions with dynamically trailing stop limits.',
    addedAt: '2 days ago',
    parameters: [
      { id: 'p1_1', name: 'TakeProfit', type: 'int', defaultVal: 50, start: 30, step: 5, stop: 90, optimize: true },
      { id: 'p1_2', name: 'StopLoss', type: 'int', defaultVal: 40, start: 20, step: 5, stop: 80, optimize: true },
      { id: 'p1_3', name: 'SpreadLimit', type: 'double', defaultVal: 1.5, start: 1.0, step: 0.1, stop: 3.0, optimize: false },
      { id: 'p1_4', name: 'TrailingTrigger', type: 'int', defaultVal: 15, start: 10, step: 2, stop: 30, optimize: false },
    ]
  },
  {
    id: 'ea-2',
    name: 'TrendFollower PRO',
    fileName: 'TrendFollower_PRO.ex5',
    description: 'Multi-indicator trend correlation EA utilizing exponential moving averages and MACD convergence filters to ride massive swings.',
    addedAt: '2 days ago',
    parameters: [
      { id: 'p2_1', name: 'MA_Fast_Period', type: 'int', defaultVal: 14, start: 8, step: 2, stop: 24, optimize: true },
      { id: 'p2_2', name: 'MA_Slow_Period', type: 'int', defaultVal: 50, start: 30, step: 5, stop: 100, optimize: true },
      { id: 'p2_3', name: 'Signal_Period', type: 'int', defaultVal: 9, start: 5, step: 1, stop: 15, optimize: false },
    ]
  },
  {
    id: 'ea-3',
    name: 'MACD Strategy',
    fileName: 'MACD_Strategy.mq5',
    description: 'Classic MACD intersection breakout algorithm optimized for EURUSD and GBPUSD major currency pairs on H1 timeframe.',
    addedAt: '3 days ago',
    parameters: [
      { id: 'p3_1', name: 'MACD_Fast', type: 'int', defaultVal: 12, start: 8, step: 1, stop: 20, optimize: true },
      { id: 'p3_2', name: 'MACD_Slow', type: 'int', defaultVal: 26, start: 20, step: 2, stop: 40, optimize: true },
    ]
  },
  {
    id: 'ea-4',
    name: 'GridBot v1',
    fileName: 'GridBot_v1.ex5',
    description: 'A grid averaging expert advisor that hedges orders at specific intervals. Recommended for highly range-bound environments.',
    addedAt: '5 days ago',
    parameters: [
      { id: 'p4_1', name: 'GridSpacing', type: 'int', defaultVal: 25, start: 15, step: 5, stop: 50, optimize: true },
      { id: 'p4_2', name: 'Multiplier', type: 'double', defaultVal: 1.5, start: 1.1, step: 0.1, stop: 2.0, optimize: true },
    ]
  }
];

export const generateMockResults = (params: Parameter[]): OptimizationResult[] => {
  const results: OptimizationResult[] = [];
  const optimizedParams = params.filter(p => p.optimize);
  
  // Calculate total combinations (mock approximation)
  let totalCombs = 1;
  optimizedParams.forEach(p => {
    if (p.step > 0 && p.stop > p.start) {
      totalCombs *= Math.floor((p.stop - p.start) / p.step) + 1;
    }
  });
  
  // Cap mock results
  const resultCount = Math.min(totalCombs, 100);
  
  for (let i = 0; i < resultCount; i++) {
    const profit = (Math.random() * 10000) - 2000; // -2000 to +8000
    const drawdown = (Math.random() * 30) + 5; // 5% to 35%
    const winRate = (Math.random() * 40) + 30; // 30% to 70%
    const trades = Math.floor(Math.random() * 500) + 50;
    const profitFactor = profit > 0 ? (Math.random() * 1.5) + 1.0 : (Math.random() * 0.5) + 0.5;
    
    // Generate mock param values
    const passParams: Record<string, number> = {};
    params.forEach(p => {
      if (p.optimize && p.step > 0 && p.stop > p.start) {
        const steps = Math.floor((p.stop - p.start) / p.step);
        const randomStep = Math.floor(Math.random() * (steps + 1));
        passParams[p.name] = p.start + (randomStep * p.step);
      } else {
        passParams[p.name] = p.defaultVal;
      }
    });

    const initialDeposit = 10000;
    const equityCurve = [];
    let balance = initialDeposit;
    const days = 100; // More points for MT5 chart representation
    const avgDailyProfit = profit / days;
    const volatility = Math.abs(profit) * 0.15 + 100;
    
    let currentDate = new Date();
    currentDate.setDate(currentDate.getDate() - days);

    // Initial point
    equityCurve.push({
      date: currentDate.toISOString().split('T')[0],
      profit: 0,
      balance: balance,
      equity: balance,
      margin: 0
    });
    
    for (let j = 1; j <= days; j++) {
      currentDate.setDate(currentDate.getDate() + 1);
      const isLast = j === days;
      let dailyProfit = avgDailyProfit + ((Math.random() * 2) - 1) * volatility;
      
      balance += dailyProfit;
      
      if (isLast) {
        // Adjust to exactly match target profit
        const diff = profit - (balance - initialDeposit - dailyProfit);
        dailyProfit = diff;
        balance = initialDeposit + profit;
      }

      // Simulate MT5 equity diverging from balance
      let equity = balance - (Math.random() * (balance * 0.02)); // Floating drawdown
      if (Math.random() > 0.8) equity = balance + (Math.random() * (balance * 0.01)); // Occasional floating profit
      
      // Simulate margin level/volume
      let margin = Math.random() * 80 + 10;
      
      equityCurve.push({
        date: currentDate.toISOString().split('T')[0],
        profit: dailyProfit,
        balance: balance,
        equity: equity,
        margin: margin
      });
    }

    // MT5 specific stats computation
    const grossProfit = profit > 0 ? profit + (Math.random() * 2000 + 500) : (Math.random() * 2000 + 500);
    const grossLoss = grossProfit - profit;
    const recoveryFactor = drawdown > 0 ? profit / ((initialDeposit * drawdown) / 100) : 0;
    const sharpeRatio = ((profit / initialDeposit) / (drawdown / 100 + 0.01)) * 0.1;
    
    const shortTrades = Math.floor(trades * (0.3 + Math.random() * 0.4));
    const longTrades = trades - shortTrades;
    
    const profitTrades = Math.max(1, Math.floor(trades * (winRate / 100)));
    const lossTrades = Math.max(1, trades - profitTrades);
    
    const shortTradesWon = Math.floor(shortTrades * (winRate / 100) * (0.9 + Math.random() * 0.2));
    const longTradesWon = profitTrades - shortTradesWon;

    const largestProfitTrade = (grossProfit / profitTrades) * (Math.random() * 4 + 2);
    const largestLossTrade = (grossLoss / lossTrades) * (Math.random() * 4 + 2);
    
    const consecutiveWins = Math.floor(Math.random() * 8 + 3);
    const consecutiveLosses = Math.floor(Math.random() * 6 + 2);
    
    const balanceDDMax = (initialDeposit * drawdown) / 100;
    const balanceDDRel = drawdown;
    const equityDDMax = balanceDDMax * (1.1 + Math.random() * 0.3);
    const equityDDRel = balanceDDRel * (1.1 + Math.random() * 0.3);

    results.push({
      id: `pass-${i}`,
      pass: i + 1,
      profit,
      drawdown,
      trades,
      winRate,
      profitFactor,
      expectedPayoff: profit / trades,
      customScore: (profit / drawdown) * (winRate / 100),
      params: passParams,
      equityCurve,
      initialDeposit,
      grossProfit,
      grossLoss,
      recoveryFactor,
      sharpeRatio,
      shortTrades,
      shortTradesWon,
      longTrades,
      longTradesWon,
      profitTrades,
      lossTrades,
      largestProfitTrade,
      largestLossTrade,
      consecutiveWins,
      consecutiveLosses,
      balanceDDMax,
      balanceDDRel,
      equityDDMax,
      equityDDRel
    });
  }
  
  // Sort by custom score descending for better leaderboard
  return results.sort((a, b) => b.customScore - a.customScore);
};
