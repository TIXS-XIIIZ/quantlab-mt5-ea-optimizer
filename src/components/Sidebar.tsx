import React from 'react';
import { cn } from '../lib/utils';
import { ArrowUpRight, CopyPlus, SquareTerminal, LineChart, Settings2, Activity, Play, FolderOpen } from 'lucide-react';

interface SidebarProps {
  currentView: 'wizard' | 'dashboard' | 'ea-library';
  setCurrentView: (view: 'wizard' | 'dashboard' | 'ea-library') => void;
}

export function Sidebar({ currentView, setCurrentView }: SidebarProps) {
  return (
    <div className="w-64 bg-[#0D1117] border-r border-slate-800 h-screen flex flex-col font-sans text-sm text-slate-400 select-none">
      <div className="p-4 sm:p-6 flex items-center gap-3 border-b border-slate-800 bg-[#0F1219]">
        <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center text-white font-bold uppercase text-xl">
          <Activity size={18} />
        </div>
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">QuantLab</h1>
          <p className="text-xs text-indigo-400">EA Optimizer</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-1">
        <p className="px-3 text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-2 block">Workspace</p>
        
        <button
          onClick={() => setCurrentView('wizard')}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left w-full",
            currentView === 'wizard' 
              ? "bg-indigo-500/10 text-indigo-400" 
              : "hover:bg-white/5 hover:text-slate-300"
          )}
        >
          <Play size={16} />
          New Optimization
        </button>
        
        <button
          onClick={() => setCurrentView('dashboard')}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left w-full",
            currentView === 'dashboard' 
              ? "bg-indigo-500/10 text-indigo-400" 
              : "hover:bg-white/5 hover:text-slate-300"
          )}
        >
          <LineChart size={16} />
          Analysis Dashboard
        </button>

        <p className="px-3 text-[10px] uppercase tracking-[0.2em] text-slate-500 mb-2 mt-6 block">Resources</p>
        
        <button 
          onClick={() => setCurrentView('ea-library')}
          className={cn(
            "flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left w-full",
            currentView === 'ea-library'
              ? "bg-indigo-500/10 text-indigo-400"
              : "hover:bg-white/5 hover:text-slate-300"
          )}
        >
          <FolderOpen size={16} />
          EA Library
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left hover:bg-white/5 hover:text-slate-300 opacity-50 cursor-not-allowed">
          <SquareTerminal size={16} />
          MT5 Instances
        </button>
        <button className="flex items-center gap-3 px-3 py-2 rounded-md transition-colors text-left hover:bg-white/5 hover:text-slate-300 opacity-50 cursor-not-allowed">
          <Settings2 size={16} />
          Settings
        </button>
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase text-slate-500">
          <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
          MT5 Terminal Connected
        </div>
      </div>
    </div>
  );
}
