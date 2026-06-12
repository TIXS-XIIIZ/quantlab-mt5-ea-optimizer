import React, { useState } from 'react';
import { Parameter } from '../types';
import { ArrowRight, SlidersHorizontal, Calculator } from 'lucide-react';
import { cn } from '../lib/utils';

interface ParamConfigStepProps {
  parameters: Parameter[];
  onUpdateParams: (params: Parameter[]) => void;
  onNext: () => void;
}

export function ParamConfigStep({ parameters, onUpdateParams, onNext }: ParamConfigStepProps) {
  const toggleOptimize = (id: string, optimize: boolean) => {
    onUpdateParams(parameters.map(p => p.id === id ? { ...p, optimize } : p));
  };

  const updateParam = (id: string, field: keyof Parameter, value: number) => {
    onUpdateParams(parameters.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  // Calculate combinations
  const calculateCombinations = () => {
    let total = 1;
    parameters.forEach(p => {
      if (p.optimize && p.step > 0 && p.stop > p.start) {
        total *= Math.floor((p.stop - p.start) / p.step) + 1;
      }
    });
    return total;
  };

  const totalCombinations = calculateCombinations();

  return (
    <div className="max-w-5xl mx-auto w-full pt-8 flex flex-col h-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold text-white uppercase tracking-widest mb-1">Parameter Optimization Ranges</h2>
          <p className="text-xs text-slate-500">Define the boundaries and step increments for geometric generation.</p>
        </div>
        <div className="flex items-center gap-4 bg-slate-900 border border-slate-700 rounded p-3">
          <div className="flex items-center gap-2">
            <Calculator size={18} className="text-indigo-400" />
            <div>
              <div className="text-[10px] uppercase tracking-[0.2em] text-indigo-400 mb-1 block leading-none">Combinations</div>
              <div className="text-xl font-mono text-white leading-none">{totalCombinations.toLocaleString()}</div>
            </div>
          </div>
          <button 
            onClick={onNext}
            className="flex items-center gap-2 py-2.5 px-4 bg-indigo-500/10 border border-indigo-500 text-indigo-400 rounded text-xs font-bold uppercase hover:bg-indigo-500 hover:text-white transition-colors"
          >
            Deploy to Runner
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-[#0D1117] border border-slate-800 rounded overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-slate-800 bg-[#0F1219] text-[10px] uppercase tracking-[0.2em] text-slate-500">
          <div className="col-span-1 text-center">Opt</div>
          <div className="col-span-3">Variable Name</div>
          <div className="col-span-2">Value</div>
          <div className="col-span-2">Start</div>
          <div className="col-span-2">Step</div>
          <div className="col-span-2">Stop</div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2">
          {parameters.map((param) => (
            <div 
              key={param.id} 
              className={cn(
                "grid grid-cols-12 gap-4 p-3 items-center border-b border-slate-800/50 hover:bg-slate-900/50 transition-colors",
                !param.optimize && "opacity-60"
              )}
            >
              <div className="col-span-1 flex justify-center">
                <input 
                  type="checkbox" 
                  checked={param.optimize}
                  onChange={(e) => toggleOptimize(param.id, e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500/30 accent-indigo-500"
                />
              </div>
              <div className="col-span-3 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/50"></div>
                <span className="font-mono text-sm text-indigo-100">{param.name}</span>
                <span className="text-[10px] bg-slate-800 px-1.5 rounded text-slate-400 ml-1">{param.type}</span>
              </div>
              
              <div className="col-span-2">
                <input 
                  type="number" 
                  value={param.defaultVal}
                  onChange={(e) => updateParam(param.id, 'defaultVal', parseFloat(e.target.value))}
                  disabled={param.optimize}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-indigo-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none disabled:bg-slate-900/50 font-mono"
                />
              </div>
              
              <div className="col-span-2">
                <input 
                  type="number" 
                  value={param.start}
                  onChange={(e) => updateParam(param.id, 'start', parseFloat(e.target.value))}
                  disabled={!param.optimize}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-indigo-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none disabled:opacity-30 disabled:cursor-not-allowed font-mono"
                />
              </div>
              
              <div className="col-span-2">
                <input 
                  type="number" 
                  value={param.step}
                  onChange={(e) => updateParam(param.id, 'step', parseFloat(e.target.value))}
                  disabled={!param.optimize}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-indigo-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none disabled:opacity-30 disabled:cursor-not-allowed font-mono"
                />
              </div>
              
              <div className="col-span-2">
                <input 
                  type="number" 
                  value={param.stop}
                  onChange={(e) => updateParam(param.id, 'stop', parseFloat(e.target.value))}
                  disabled={!param.optimize}
                  className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-sm text-indigo-100 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none disabled:opacity-30 disabled:cursor-not-allowed font-mono"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
