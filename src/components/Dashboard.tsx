import React, { useMemo, useState } from 'react';
import { OptimizationResult } from '../types';
import { 
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, Cell,
  LineChart, Line, BarChart, Bar
} from 'recharts';
import { Trophy, Target, TrendingUp, Percent, BarChart3, LineChart as LineChartIcon } from 'lucide-react';

interface DashboardProps {
  results: OptimizationResult[];
}

export function Dashboard({ results }: DashboardProps) {
  const [selectedPassId, setSelectedPassId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'mt5'>('overview');

  if (!results.length) {
    return (
      <div className="h-full flex items-center justify-center text-gray-500">
        No mock data available. Run an optimization first.
      </div>
    );
  }

  const bestScorePass = results[0];
  const mostProfitablePass = useMemo(() => [...results].sort((a,b) => b.profit - a.profit)[0], [results]);
  const selectedPass = results.find(r => r.id === selectedPassId) || bestScorePass;

  return (
    <div className="h-full overflow-y-auto p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-sm font-bold text-white uppercase tracking-widest mb-1">Optimization Results</h1>
          <p className="text-xs text-slate-500">Calculated Ranking & Probability Models</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2.5 bg-indigo-500/10 border border-indigo-500 text-indigo-400 rounded text-xs font-bold uppercase tracking-widest hover:bg-indigo-500 hover:text-white transition-colors">
            Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div 
          onClick={() => {
            setSelectedPassId(mostProfitablePass.id);
            setActiveTab('mt5');
          }}
          className="bg-slate-900 border border-emerald-500/30 hover:border-emerald-500/60 cursor-pointer rounded p-4 flex flex-col justify-between transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-emerald-500/80 uppercase tracking-widest font-bold flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
              Highest Net Profit
            </span>
            <TrendingUp size={16} className="text-emerald-500 opacity-70" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold text-emerald-400 font-mono">${mostProfitablePass.profit.toFixed(2)}</span>
            <span className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Drawdown: <span className="text-slate-400">{mostProfitablePass.drawdown.toFixed(1)}%</span></span>
          </div>
        </div>

        {[
          { label: 'Lowest Drawdown', value: `${Math.min(...results.map(p => p.drawdown)).toFixed(1)}%`, icon: Target, color: 'text-blue-500' },
          { label: 'Best Win Rate', value: `${Math.max(...results.map(p => p.winRate)).toFixed(1)}%`, icon: Percent, color: 'text-purple-500' },
          { label: 'Total Combinations Tested', value: results.length, icon: Trophy, color: 'text-orange-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 rounded p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest">{stat.label}</span>
              <stat.icon size={16} className={stat.color + " opacity-70"} />
            </div>
            <span className="text-xl font-bold text-white font-mono">{stat.value}</span>
          </div>
        ))}
      </div>

      {/* Tabs Layout */}
      <div className="flex flex-col gap-6 flex-1 min-h-0">
        <div className="border-b border-slate-800 flex gap-6">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`pb-3 text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2 ${
              activeTab === 'overview' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <BarChart3 size={16} />
            Distribution & Rankings
          </button>
          <button 
            onClick={() => setActiveTab('mt5')}
            className={`pb-3 text-xs font-bold uppercase tracking-widest transition-colors flex items-center gap-2 ${
              activeTab === 'mt5' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <LineChartIcon size={16} />
            Detailed Backtest (Pass {selectedPass.pass})
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="flex flex-col gap-6 pb-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="col-span-2 bg-[#0D1117] border border-slate-800 rounded p-5 h-[400px] flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[10px] text-slate-500 uppercase tracking-widest">Risk vs Reward Distribution</h3>
                  <div className="flex gap-4 text-[9px] uppercase tracking-widest font-bold">
                    <span className="flex items-center gap-1.5 text-slate-400"><div className="w-2 h-2 rounded-full bg-indigo-500 opacity-40"></div>Normal</span>
                    <span className="flex items-center gap-1.5 text-amber-400"><div className="w-2 h-2 rounded-full bg-amber-400"></div>Optimal Balance</span>
                    <span className="flex items-center gap-1.5 text-emerald-400"><div className="w-2 h-2 rounded-full bg-emerald-400"></div>Highest Return</span>
                    {selectedPassId && selectedPassId !== mostProfitablePass.id && selectedPassId !== bestScorePass.id && (
                      <span className="flex items-center gap-1.5 text-indigo-300"><div className="w-2 h-2 rounded-full bg-indigo-300"></div>Selected</span>
                    )}
                  </div>
                </div>
                <div className="flex-1 w-full min-h-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                      <XAxis 
                        type="number" 
                        dataKey="drawdown" 
                        name="Drawdown %" 
                        stroke="#666" 
                        tick={{ fill: '#666', fontSize: 12 }}
                        domain={['dataMin', 'dataMax']}
                      />
                      <YAxis 
                        type="number" 
                        dataKey="profit" 
                        name="Profit $" 
                        stroke="#666" 
                        tick={{ fill: '#666', fontSize: 12 }}
                      />
                      <ZAxis type="number" range={[20, 100]} />
                      <Tooltip 
                        cursor={{ strokeDasharray: '3 3' }}
                        contentStyle={{ backgroundColor: '#161619', borderColor: '#333', color: '#fff', fontSize: '12px' }}
                        formatter={(value: number, name: string) => [
                          name === 'profit' ? `$${value.toFixed(2)}` : `${value.toFixed(2)}%`, 
                          name.charAt(0).toUpperCase() + name.slice(1)
                        ]}
                      />
                      <Scatter 
                        name="Passes" 
                        data={results} 
                        fill="#6366f1" 
                        fillOpacity={0.6}
                        onClick={(data: any) => {
                          if (data && data.payload) {
                            setSelectedPassId(data.payload.id);
                            setActiveTab('mt5');
                          }
                        }}
                        cursor="pointer"
                      >
                        {results.map((entry, index) => {
                          const isOptimal = entry.id === bestScorePass.id;
                          const isMostProfitable = entry.id === mostProfitablePass.id;
                          const isSelected = entry.id === selectedPassId;
                          
                          return (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={
                                isMostProfitable ? '#34d399' : // emerald-400
                                isOptimal ? '#fbbf24' : // amber-400
                                isSelected ? '#a5b4fc' : // indigo-300
                                '#6366f1' // indigo-500
                              }
                              fillOpacity={isOptimal || isMostProfitable || isSelected ? 1 : 0.4}
                            />
                          );
                        })}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="col-span-1 bg-[#0D1117] border border-slate-800 rounded p-5 flex flex-col relative overflow-hidden">
                {selectedPass.id === mostProfitablePass.id && (
                  <div className="absolute top-0 right-0 left-0 h-1 bg-emerald-500"></div>
                )}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex justify-between items-center w-full">
                    <h3 className="text-[10px] text-slate-500 uppercase tracking-widest">
                      Params (Pass {selectedPass.pass})
                    </h3>
                    {selectedPass.id === bestScorePass.id && selectedPass.id !== mostProfitablePass.id && (
                      <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded uppercase tracking-widest font-bold leading-tight">Best Score</span>
                    )}
                  </div>
                  {selectedPass.id === mostProfitablePass.id && (
                    <div className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded uppercase tracking-widest font-bold w-fit leading-tight mt-1">
                      Most Profitable Setup
                    </div>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {Object.entries(selectedPass.params).map(([key, val]) => (
                    <div key={key} className="flex flex-col gap-1 border-b border-slate-800/50 pb-2">
                      <span className="text-[10px] text-slate-500 font-mono uppercase">{key}</span>
                      <span className="text-indigo-400 font-mono text-lg">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#0D1117] border border-slate-800 rounded overflow-hidden">
              <div className="p-4 border-b border-slate-800 bg-slate-900">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Performance Analysis (Top 25)</h3>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-xs text-slate-400 font-mono relative border-collapse">
                  <thead className="text-[10px] uppercase bg-slate-900 border-b border-slate-800 text-slate-500 tracking-widest sticky top-0 z-10 shadow-md">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Rank</th>
                      <th className="px-6 py-4 font-semibold">Pass</th>
                      <th className="px-6 py-4 font-semibold text-right">Net Profit</th>
                      <th className="px-6 py-4 font-semibold text-right">Max Drawdown</th>
                      <th className="px-6 py-4 font-semibold text-right">Win Rate</th>
                      <th className="px-6 py-4 font-semibold text-right">Trades</th>
                      <th className="px-6 py-4 font-semibold text-right">Profit Factor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.slice(0, 25).map((res, i) => (
                      <tr 
                        key={res.id} 
                        onClick={() => {
                          setSelectedPassId(res.id);
                          setActiveTab('mt5');
                        }}
                        className={`border-b transition-colors cursor-pointer ${
                          selectedPass.id === res.id 
                            ? "bg-slate-800/80 border-slate-700 relative" 
                            : res.id === mostProfitablePass.id
                              ? "bg-emerald-500/5 hover:bg-emerald-500/10 border-emerald-500/20"
                              : "border-slate-800/50 hover:bg-slate-900"
                        }`}
                      >
                        <td className="px-6 py-3 font-medium relative">
                          {selectedPass.id === res.id && (
                            <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-indigo-500"></div>
                          )}
                          {res.id === mostProfitablePass.id && selectedPass.id !== res.id && (
                            <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-emerald-500"></div>
                          )}
                          {res.id === bestScorePass.id ? <Trophy size={14} className="text-indigo-400" /> : <span className="text-slate-500">#{i + 1}</span>}
                        </td>
                        <td className={`px-6 py-3 ${selectedPass.id === res.id ? 'text-indigo-300 font-bold' : 'text-white'}`}>{res.pass}</td>
                        <td className="px-6 py-3 text-right">
                          <span className={res.id === mostProfitablePass.id ? "text-emerald-400 font-bold" : res.profit >= 0 ? "text-emerald-400/80" : "text-red-400/80"}>
                            ${res.profit.toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right text-slate-300">{res.drawdown.toFixed(2)}%</td>
                        <td className="px-6 py-3 text-right text-slate-300">{res.winRate.toFixed(1)}%</td>
                        <td className="px-6 py-3 text-right text-slate-400">{res.trades}</td>
                        <td className="px-6 py-3 text-right text-slate-400">{res.profitFactor.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'mt5' && (
          <div className="flex flex-col gap-6 pb-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="col-span-3 bg-[#1C1F26] border border-slate-800 rounded flex flex-col overflow-hidden">
                <div className="bg-[#161920] px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                      Backtest Report Graph
                    </h3>
                  </div>
                  <div className="flex gap-4 text-[9px] uppercase tracking-widest font-bold text-slate-400">
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 bg-[#3b82f6]"></div>Balance</span>
                    <span className="flex items-center gap-1.5"><div className="w-2 h-2 bg-[#10b981]"></div>Equity</span>
                  </div>
                </div>
                
                <div className="flex flex-col bg-[#050508]">
                  <div className="h-[300px] w-full mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={selectedPass.equityCurve || []} syncId="mt5" margin={{ top: 10, right: 0, bottom: 0, left: 10 }}>
                        <CartesianGrid strokeDasharray="1 3" stroke="#222" />
                        <XAxis dataKey="date" hide />
                        <YAxis domain={['auto', 'auto']} tick={{ fill: '#555', fontSize: 10 }} orientation="right" width={60} stroke="#333" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1C1F26', borderColor: '#333', color: '#ccc', fontSize: '11px', borderRadius: '4px' }}
                          labelStyle={{ color: '#888', marginBottom: '4px' }}
                          formatter={(value: number, name: string) => [`$${value.toFixed(2)}`, name.charAt(0).toUpperCase() + name.slice(1)]}
                        />
                        <Line type="stepAfter" dataKey="balance" stroke="#3b82f6" dot={false} strokeWidth={1.5} isAnimationActive={false} />
                        <Line type="stepAfter" dataKey="equity" stroke="#10b981" dot={false} strokeWidth={1} isAnimationActive={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="h-[80px] w-full border-t border-[#222]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={selectedPass.equityCurve || []} syncId="mt5" margin={{ top: 0, right: 0, bottom: 0, left: 10 }}>
                        <CartesianGrid stroke="#222" vertical={false} />
                        <XAxis dataKey="date" tick={{ fill: '#555', fontSize: 10 }} minTickGap={30} stroke="#333" />
                        <YAxis type="number" hide domain={[0, 'dataMax']} orientation="right" width={60} />
                        <Tooltip cursor={{ fill: '#222' }} contentStyle={{ display: 'none' }} />
                        <Bar dataKey="margin" fill="#10b981" isAnimationActive={false} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="col-span-1 bg-[#0D1117] border border-slate-800 rounded p-5 flex flex-col relative overflow-hidden">
                {selectedPass.id === mostProfitablePass.id && (
                  <div className="absolute top-0 right-0 left-0 h-1 bg-emerald-500"></div>
                )}
                <div className="flex flex-col gap-2 mb-4">
                  <div className="flex justify-between items-center w-full">
                    <h3 className="text-[10px] text-slate-500 uppercase tracking-widest">
                      Tested Params
                    </h3>
                    {selectedPass.id === bestScorePass.id && selectedPass.id !== mostProfitablePass.id && (
                      <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded uppercase tracking-widest font-bold leading-tight">Best Score</span>
                    )}
                  </div>
                  {selectedPass.id === mostProfitablePass.id && (
                    <div className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded uppercase tracking-widest font-bold w-fit leading-tight mt-1">
                      Most Profitable Setup
                    </div>
                  )}
                </div>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                  {Object.entries(selectedPass.params).map(([key, val]) => (
                    <div key={key} className="flex flex-col gap-1 border-b border-slate-800/50 pb-2">
                      <span className="text-[10px] text-slate-500 font-mono uppercase">{key}</span>
                      <span className="text-indigo-400 font-mono text-lg">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#1C1F26] border border-slate-800 rounded overflow-x-auto">
              <div className="bg-[#161920] px-4 py-3 border-b border-slate-800">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-widest">Detailed Statistics</h3>
              </div>
              <table className="w-full text-[11px] font-sans text-slate-300 whitespace-nowrap">
                <tbody>
                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500 w-[20%]">Initial Deposit</td>
                    <td className="py-3 px-4 text-right font-mono font-medium w-[13%]">{selectedPass.initialDeposit?.toFixed(2) ?? '10000.00'}</td>
                    <td className="py-3 px-4"></td><td className="py-3 px-4"></td><td className="py-3 px-4"></td><td className="py-3 px-4"></td>
                  </tr>
                  <tr className="bg-black/20 hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Total Net Profit</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">{selectedPass.profit?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4 text-slate-500 w-[20%]">Gross Profit</td>
                    <td className="py-3 px-4 text-right font-mono text-slate-400 w-[13%]">{selectedPass.grossProfit?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4 text-slate-500 w-[20%]">Gross Loss</td>
                    <td className="py-3 px-4 text-right font-mono text-red-400 w-[13%]">-{selectedPass.grossLoss?.toFixed(2) ?? '0.00'}</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Profit Factor</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.profitFactor?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4 text-slate-500">Expected Payoff</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.expectedPayoff?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4"></td><td className="py-3 px-4"></td>
                  </tr>
                  <tr className="bg-black/20 hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Recovery Factor</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.recoveryFactor?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4 text-slate-500">Sharpe Ratio</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.sharpeRatio?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4"></td><td className="py-3 px-4"></td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Balance Drawdown Maximal</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.balanceDDMax?.toFixed(2) ?? '0.00'} ({selectedPass.balanceDDRel?.toFixed(2) ?? '0.00'}%)</td>
                    <td className="py-3 px-4 text-slate-500">Equity Drawdown Maximal</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.equityDDMax?.toFixed(2) ?? '0.00'} ({selectedPass.equityDDRel?.toFixed(2) ?? '0.00'}%)</td>
                    <td className="py-3 px-4"></td><td className="py-3 px-4"></td>
                  </tr>
                  <tr className="bg-black/20 hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Total Trades</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.trades ?? 0}</td>
                    <td className="py-3 px-4 text-slate-500">Short Trades (won %)</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.shortTrades ?? 0} ({((selectedPass.shortTradesWon || 0) / Math.max(1, selectedPass.shortTrades || 1) * 100).toFixed(2)}%)</td>
                    <td className="py-3 px-4 text-slate-500">Long Trades (won %)</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.longTrades ?? 0} ({((selectedPass.longTradesWon || 0) / Math.max(1, selectedPass.longTrades || 1) * 100).toFixed(2)}%)</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Profit Trades (% of total)</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.profitTrades ?? 0} ({((selectedPass.profitTrades || 0) / Math.max(1, selectedPass.trades || 1) * 100).toFixed(2)}%)</td>
                    <td className="py-3 px-4 text-slate-500">Loss Trades (% of total)</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.lossTrades ?? 0} ({((selectedPass.lossTrades || 0) / Math.max(1, selectedPass.trades || 1) * 100).toFixed(2)}%)</td>
                    <td className="py-3 px-4"></td><td className="py-3 px-4"></td>
                  </tr>
                  <tr className="bg-black/20 hover:bg-slate-800/30">
                    <td className="py-3 px-4 text-slate-500">Largest profit trade</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.largestProfitTrade?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4 text-slate-500">Largest loss trade</td>
                    <td className="py-3 px-4 text-right font-mono">-{selectedPass.largestLossTrade?.toFixed(2) ?? '0.00'}</td>
                    <td className="py-3 px-4 text-slate-500">Consecutive wins / losses</td>
                    <td className="py-3 px-4 text-right font-mono">{selectedPass.consecutiveWins ?? 0} / {selectedPass.consecutiveLosses ?? 0}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

