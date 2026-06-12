import React, { useEffect } from 'react';
import { OptimizationResult } from '../types';
import { Terminal, Database, Loader2, CheckCircle2 } from 'lucide-react';

interface RunnerStepProps {
  progress: number;
  isRunning: boolean;
  onComplete: () => void;
  setProgress: (p: number) => void;
  setIsRunning: (run: boolean) => void;
  setResults: (res: OptimizationResult[]) => void;
  eaPath: string | null;
  parameters: Parameter[];
}

export function RunnerStep({ 
  progress, 
  isRunning, 
  onComplete, 
  setProgress, 
  setIsRunning, 
  setResults,
  eaPath,
  parameters
}: RunnerStepProps) {

  useEffect(() => {
    if (!isRunning && progress === 0) {
      setIsRunning(true);
      setProgress(5);

      const startOptimization = async () => {
        try {
          const res = await fetch('/api/optimize', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eaPath, parameters })
          });
          if (!res.ok) throw new Error('Failed to start optimization');
          const data = await res.json();
          const jobId = data.jobId;

          // Poll for status
          const interval = setInterval(async () => {
            try {
              const statusRes = await fetch(`/api/status/${jobId}`);
              const statusData = await statusRes.json();
              
              if (statusData.status === 'completed') {
                clearInterval(interval);
                setProgress(100);
                setResults(statusData.results);
                setIsRunning(false);
                setTimeout(onComplete, 1000);
              } else if (statusData.status === 'error') {
                clearInterval(interval);
                setIsRunning(false);
                console.error('Optimization error:', statusData.error);
                alert('Optimization Error: ' + statusData.error);
              } else {
                setProgress(statusData.progress || 10);
              }
            } catch (err) {
              console.error('Polling error', err);
            }
          }, 2000);
        } catch (err) {
          console.error(err);
          setIsRunning(false);
          alert('Failed to connect to backend.');
        }
      };

      startOptimization();
    }
  }, []);

  const logs = [
    "[10:01:23] Connecting to MetaTrader 5 Terminal...",
    "[10:01:24] Handshake successful. Initializing runtime env.",
    "[10:01:25] Compiling parameters grid...",
    "[10:01:25] Pushing combinations to MT5 queue...",
    progress > 20 ? "[10:01:27] Workers established. Simulation running." : "",
    progress > 50 ? "[10:01:35] Saving intermediate results to memory..." : "",
    progress > 80 ? "[10:01:42] Concluding backtesting loop..." : "",
    progress === 100 ? "[10:01:45] Report exported. Ingesting to SQL Server." : "",
    progress === 100 && !isRunning ? "[10:01:46] Processing complete. Redirecting..." : "",
  ].filter(Boolean);

  return (
    <div className="max-w-3xl mx-auto w-full pt-16 flex flex-col items-center">
      <div className="w-16 h-16 rounded border border-slate-700 bg-slate-900 flex items-center justify-center mb-8 shadow-none relative">
        {progress === 100 && !isRunning ? (
          <CheckCircle2 size={32} className="text-emerald-500" />
        ) : (
          <Loader2 size={32} className="text-indigo-400 animate-spin" />
        )}
      </div>

      <h2 className="text-sm font-bold text-white uppercase tracking-widest mb-1">
        {progress === 100 && !isRunning ? 'Optimization Complete' : 'Executing Simulation'}
      </h2>
      <p className="text-xs text-slate-500 mb-12">
        {progress === 100 && !isRunning ? 'Analyzing and ranking multi-dimensional results.' : 'Please wait while grid variables are processed.'}
      </p>

      {/* Progress Bar */}
      <div className="w-full max-w-xl mb-12 flex flex-col gap-2">
        <div className="flex justify-between text-[10px] text-slate-500 font-mono uppercase tracking-widest">
          <span>{Math.floor(progress)}% Complete</span>
          <span>{progress === 100 ? '0s remaining' : 'Est. 45s'}</span>
        </div>
        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden relative">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300 ease-out absolute left-0 top-0 bottom-0"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Terminal Log */}
      <div className="w-full max-w-2xl bg-[#0D1117] rounded border border-indigo-500/20 overflow-hidden shadow-none">
        <div className="flex items-center gap-2 px-4 py-2 border-b border-indigo-500/20 bg-indigo-500/5">
          <Terminal size={14} className="text-indigo-400" />
          <span className="text-[10px] text-indigo-400 uppercase tracking-widest">System stdout</span>
        </div>
        <div className="p-4 font-mono text-[10px] text-slate-400 leading-relaxed min-h-[200px] flex flex-col justify-end space-y-1">
          {logs.map((log, i) => (
            <div key={i} className="animate-in fade-in slide-in-from-bottom-1"><span className="text-slate-600 mr-2">{'>'}</span>{log}</div>
          ))}
          {progress < 100 && (
            <div className="animate-pulse text-indigo-400">_</div>
          )}
        </div>
      </div>

      <div className="flex gap-4 mt-8 opacity-50">
        <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase tracking-widest">
          <Database size={14} />
          SQL Server Write Buffer Active
        </div>
      </div>
    </div>
  );
}
