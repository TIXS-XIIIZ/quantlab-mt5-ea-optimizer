import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ImportStep } from './components/ImportStep';
import { ParamConfigStep } from './components/ParamConfigStep';
import { RunnerStep } from './components/RunnerStep';
import { Dashboard } from './components/Dashboard';
import { EALibrary } from './components/EALibrary';
import { Parameter, OptimizationResult, WorkflowState, ExpertAdvisor } from './types';
import { generateMockResults, mockParameters, initialEAs } from './lib/mockData';

export default function App() {
  const [currentView, setCurrentView] = useState<'wizard' | 'dashboard' | 'ea-library'>('wizard');
  const [eas, setEas] = useState<ExpertAdvisor[]>(initialEAs);
  
  const [state, setState] = useState<WorkflowState>({
    currentStep: 0,
    selectedFile: null,
    parameters: [],
    isRunning: false,
    progress: 0,
    results: []
  });

  const handleImportNext = (file: string, params: Parameter[]) => {
    setState(s => ({ ...s, selectedFile: file, parameters: params, currentStep: 1 }));
  };

  const handleConfigNext = () => {
    setState(s => ({ ...s, currentStep: 2 }));
  };

  const handleRunnerComplete = () => {
    setCurrentView('dashboard');
    setState(s => ({ ...s, currentStep: 0, isRunning: false, progress: 0 }));
  };

  const handleAddEA = (newEa: ExpertAdvisor) => {
    setEas(prev => [newEa, ...prev]);
  };

  const handleDeleteEA = (id: string) => {
    setEas(prev => prev.filter(e => e.id !== id));
  };

  const handleSelectEAForOptimization = (ea: ExpertAdvisor) => {
    setState(s => ({
      ...s,
      selectedFile: ea.fileName,
      parameters: JSON.parse(JSON.stringify(ea.parameters)), // Deep clone to avoid mutating library defaults
      currentStep: 1 // Go straight to Parameter Configuration!
    }));
    setCurrentView('wizard');
  };

  return (
    <div className="flex h-screen w-full bg-[#0B0E14] text-slate-300 font-sans overflow-hidden selection:bg-indigo-500/30">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      
      <main className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Simple top gradient for visual depth */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-indigo-900/10 to-transparent pointer-events-none"></div>
        
        {currentView === 'dashboard' ? (
          <Dashboard results={state.results} />
        ) : currentView === 'ea-library' ? (
          <EALibrary 
            eas={eas} 
            onAddEA={handleAddEA} 
            onDeleteEA={handleDeleteEA} 
            onSelectEAForOptimization={handleSelectEAForOptimization} 
          />
        ) : (
          <div className="flex-1 w-full flex flex-col p-6 lg:p-8 overflow-y-auto">
            {/* Minimal Wizard Steps Indicator */}
            <div className="flex items-center gap-2 mb-8 select-none">
              {['Data Import', 'Grid Setup', 'Execution'].map((label, idx) => (
                <div key={label} className="flex items-center gap-2">
                  <div className={`flex items-center justify-center h-6 px-2.5 rounded-full text-[10px] uppercase font-bold tracking-widest border
                    ${state.currentStep === idx 
                      ? 'bg-indigo-500/10 border-indigo-500/50 text-indigo-400' 
                      : state.currentStep > idx 
                        ? 'bg-slate-900 border-slate-700 text-slate-300'
                        : 'bg-transparent border-slate-800 text-slate-600'
                    }`}
                  >
                    {idx + 1}. {label}
                  </div>
                  {idx < 2 && <div className="w-4 h-px bg-slate-800"></div>}
                </div>
              ))}
            </div>

            <div className="flex-1">
              {state.currentStep === 0 && (
                <ImportStep eas={eas} onNext={handleImportNext} />
              )}
              {state.currentStep === 1 && (
                <ParamConfigStep 
                  parameters={state.parameters}
                  onUpdateParams={(p) => setState(s => ({ ...s, parameters: p }))}
                  onNext={handleConfigNext}
                />
              )}
              {state.currentStep === 2 && (
                <RunnerStep 
                  progress={state.progress}
                  isRunning={state.isRunning}
                  onComplete={handleRunnerComplete}
                  setProgress={(p) => setState(s => ({ ...s, progress: p }))}
                  setIsRunning={(r) => setState(s => ({ ...s, isRunning: r }))}
                  setResults={(r) => setState(s => ({ ...s, results: r }))}
                  eaPath={state.selectedFile}
                  parameters={state.parameters}
                />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
