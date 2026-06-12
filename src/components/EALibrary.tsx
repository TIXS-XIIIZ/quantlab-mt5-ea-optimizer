import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  FileCode2, 
  Trash2, 
  Play, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle,
  X,
  Sliders,
  Maximize2
} from 'lucide-react';
import { ExpertAdvisor, Parameter } from '../types';
import { cn } from '../lib/utils';

interface EALibraryProps {
  eas: ExpertAdvisor[];
  onAddEA: (ea: ExpertAdvisor) => void;
  onDeleteEA: (id: string) => void;
  onSelectEAForOptimization: (ea: ExpertAdvisor) => void;
}

export function EALibrary({ eas, onAddEA, onDeleteEA, onSelectEAForOptimization }: EALibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [eaName, setEaName] = useState('');
  const [eaFileName, setEaFileName] = useState('');
  const [eaDescription, setEaDescription] = useState('');
  const [parameters, setParameters] = useState<Parameter[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Parameter form state helper
  const [newParamName, setNewParamName] = useState('');
  const [newParamType, setNewParamType] = useState<'int' | 'double' | 'bool'>('int');
  const [newParamDefault, setNewParamDefault] = useState('50');
  const [newParamStart, setNewParamStart] = useState('30');
  const [newParamStep, setNewParamStep] = useState('5');
  const [newParamStop, setNewParamStop] = useState('80');

  const filteredEAs = eas.filter(ea => 
    ea.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ea.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ea.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddParam = () => {
    if (!newParamName.trim()) {
      setError('Please provide a parameter name.');
      return;
    }
    if (parameters.some(p => p.name.toLowerCase() === newParamName.trim().toLowerCase())) {
      setError('A parameter with this name already exists.');
      return;
    }

    const val = parseFloat(newParamDefault) || 0;
    const start = parseFloat(newParamStart) || 0;
    const step = parseFloat(newParamStep) || 0;
    const stop = parseFloat(newParamStop) || 0;

    const newParam: Parameter = {
      id: `custom-p-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      name: newParamName.trim(),
      type: newParamType,
      defaultVal: val,
      start: start,
      step: step,
      stop: stop,
      optimize: true
    };

    setParameters([...parameters, newParam]);
    setNewParamName('');
    setNewParamDefault(newParamType === 'bool' ? '1' : '50');
    setNewParamStart(newParamType === 'bool' ? '0' : '30');
    setNewParamStep(newParamType === 'bool' ? '1' : '5');
    setNewParamStop(newParamType === 'bool' ? '1' : '80');
    setError(null);
  };

  const handleRemoveParam = (index: number) => {
    setParameters(parameters.filter((_, idx) => idx !== index));
  };

  const handleCreateEA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eaName.trim()) {
      setError('Expert Advisor Name is required');
      return;
    }
    if (!eaFileName.trim()) {
      setError('Compiled File Name is required (e.g. MyEA.ex5)');
      return;
    }
    if (parameters.length === 0) {
      setError('Please add at least one input parameter to optimize.');
      return;
    }

    const fileExt = eaFileName.trim().split('.').pop()?.toLowerCase();
    if (fileExt !== 'ex5' && fileExt !== 'mq5') {
      setError('File must have a .ex5 or .mq5 extension.');
      return;
    }

    const newEA: ExpertAdvisor = {
      id: `ea-custom-${Date.now()}`,
      name: eaName.trim(),
      fileName: eaFileName.trim(),
      description: eaDescription.trim() || 'Custom registered trading system expert advisor.',
      addedAt: 'Just now',
      isCustom: true,
      parameters: parameters
    };

    onAddEA(newEA);
    resetForm();
  };

  const resetForm = () => {
    setEaName('');
    setEaFileName('');
    setEaDescription('');
    setParameters([]);
    setIsAddOpen(false);
    setError(null);
  };

  const loadPresetParams = (preset: 'scalping' | 'trend' | 'grid') => {
    if (preset === 'scalping') {
      setParameters([
        { id: `p-${Date.now()}-1`, name: 'TakeProfit', type: 'int', defaultVal: 40, start: 20, step: 5, stop: 80, optimize: true },
        { id: `p-${Date.now()}-2`, name: 'StopLoss', type: 'int', defaultVal: 35, start: 15, step: 5, stop: 70, optimize: true },
        { id: `p-${Date.now()}-3`, name: 'MaxSpread', type: 'double', defaultVal: 1.8, start: 1.0, step: 0.1, stop: 3.5, optimize: false },
      ]);
    } else if (preset === 'trend') {
      setParameters([
        { id: `p-${Date.now()}-1`, name: 'MA_Fast', type: 'int', defaultVal: 12, start: 8, step: 2, stop: 24, optimize: true },
        { id: `p-${Date.now()}-2`, name: 'MA_Slow', type: 'int', defaultVal: 26, start: 20, step: 2, stop: 48, optimize: true },
        { id: `p-${Date.now()}-3`, name: 'MinMomentum', type: 'double', defaultVal: 0.05, start: 0.01, step: 0.01, stop: 0.1, optimize: false },
      ]);
    } else if (preset === 'grid') {
      setParameters([
        { id: `p-${Date.now()}-1`, name: 'GridDistance', type: 'int', defaultVal: 20, start: 10, step: 5, stop: 40, optimize: true },
        { id: `p-${Date.now()}-2`, name: 'Multiplier', type: 'double', defaultVal: 1.4, start: 1.1, step: 0.1, stop: 2.0, optimize: true },
        { id: `p-${Date.now()}-3`, name: 'MaxOrders', type: 'int', defaultVal: 8, start: 5, step: 1, stop: 15, optimize: false },
      ]);
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col p-6 lg:p-8 overflow-y-auto relative">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileCode2 className="text-indigo-400" size={22} />
            Expert Advisor Library
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Register and manage MetaTrader 5 Expert Advisors (.ex5/.mq5) and define their parameters for testing.
          </p>
        </div>
        
        <button
          onClick={() => {
            setIsAddOpen(true);
            setError(null);
          }}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 rounded transition-all duration-150 shadow-lg shadow-indigo-600/15"
        >
          <Plus size={16} />
          Register New EA
        </button>
      </div>

      {/* Search and filter toolbar */}
      <div className="bg-[#0F1219] p-4 rounded-xl border border-slate-800/80 mb-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-2.5 text-slate-500" size={16} />
          <input
            type="text"
            placeholder="Search within Expert Advisors or files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#090C12] text-sm text-slate-200 pl-10 pr-4 py-2 border border-slate-800 rounded focus:border-indigo-500/50 focus:outline-none transition-colors placeholder:text-slate-600"
          />
        </div>
        <div className="text-[11px] text-slate-500 font-mono">
          Showing <span className="text-indigo-400 font-bold">{filteredEAs.length}</span> of {eas.length} EAs
        </div>
      </div>

      {/* Grid List */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {filteredEAs.map((ea) => (
          <div 
            key={ea.id} 
            className="bg-[#0D1117] border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700/80 hover:bg-[#0E131C] transition-all group flex flex-col h-full"
          >
            {/* Header / Info portion */}
            <div className="p-5 border-b border-slate-800/60 flex-1">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300 group-hover:border-indigo-500/30 transition-colors">
                    <FileCode2 size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
                      {ea.name}
                      {ea.isCustom && (
                        <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1 py-0.2 rounded uppercase tracking-wider font-bold">User EA</span>
                      )}
                    </h3>
                    <code className="text-[10px] text-slate-500 font-mono">{ea.fileName}</code>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-600">{ea.addedAt}</span>
                  {ea.isCustom && (
                    <button 
                      onClick={() => onDeleteEA(ea.id)}
                      className="p-1 px-1.5 text-slate-600 hover:text-red-400 rounded transition-colors"
                      title="De-register this Expert Advisor"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed min-h-[40px] mb-4">
                {ea.description}
              </p>

              {/* Parameter Preview Pill Tag chips */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ea.parameters.map((param) => (
                  <div 
                    key={param.id} 
                    className="flex items-center gap-1.5 bg-[#090C12] border border-slate-800/80 rounded px-2.5 py-1 text-[10px] font-mono"
                    title={`Default value: ${param.defaultVal}`}
                  >
                    <span className="text-slate-500">{param.name}</span>
                    <span className={cn(
                      "text-[9px] px-1 py-0.2 rounded font-bold uppercase",
                      param.type === 'int' ? 'text-amber-400/80' : 
                      param.type === 'double' ? 'text-emerald-400/80' : 'text-indigo-400/80'
                    )}>
                      {param.type}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom bar with Call-To-Action (CTAs) */}
            <div className="bg-[#090C12]/50 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-500 font-mono">
                {ea.parameters.length} Input Variables
              </span>

              <button
                onClick={() => onSelectEAForOptimization(ea)}
                className="flex items-center gap-1.5 bg-indigo-500/10 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/20 py-1.5 px-3 rounded text-[11px] font-bold uppercase tracking-wider transition-all duration-150 cursor-pointer"
              >
                <Play size={12} fill="currentColor" className="text-current" />
                Optimize Grid
              </button>
            </div>
          </div>
        ))}

        {filteredEAs.length === 0 && (
          <div className="col-span-1 xl:col-span-2 bg-[#0D1117] border border-slate-800 border-dashed rounded-xl p-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
            <AlertCircle size={32} className="text-slate-600 animate-pulse" />
            <div>
              <p className="text-sm font-semibold text-white">No Expert Advisors Found</p>
              <p className="text-xs text-slate-600 mt-1">Try refining your search keyword or create a new EA from the top button.</p>
            </div>
          </div>
        )}
      </div>

      {/* Add New EA Overlay / Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
          <div className="relative bg-[#0A0D14] border border-slate-800 max-w-2xl w-full rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="bg-[#0F1219] p-5 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-indigo-600/10 flex items-center justify-center text-indigo-400">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wide">Register New Expert Advisor</h3>
                  <p className="text-[10px] text-slate-500">Configure parameters setup for genetic backtesting sweeps.</p>
                </div>
              </div>
              <button 
                onClick={resetForm}
                className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Scroll Content */}
            <form onSubmit={handleCreateEA} className="flex-1 overflow-y-auto p-6 space-y-6">
              {error && (
                <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded text-xs">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              {/* Section 1: Core details */}
              <div className="space-y-4">
                <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">
                  1. EA Metadata
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-300">Expert Advisor Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. PivotReversal_Scalp"
                      value={eaName}
                      onChange={(e) => setEaName(e.target.value)}
                      className="bg-[#080B10] border border-slate-800 focus:border-indigo-500 text-sm text-slate-100 rounded p-2 focus:outline-none placeholder:text-slate-755 transition-colors"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                      Compiled MT5 File Name
                      <span className="text-[9px] font-mono text-slate-500 font-normal">(.ex5 or .mq5)</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. PivotReversal_Scalp.ex5"
                      value={eaFileName}
                      onChange={(e) => setEaFileName(e.target.value)}
                      className="bg-[#080B10] border border-slate-800 focus:border-indigo-500 text-sm text-slate-100 rounded p-2 focus:outline-none placeholder:text-slate-755 transition-colors"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-semibold text-slate-300">Strategy Description</label>
                  <textarea
                    placeholder="Provide a description of the trading rules/timeframe designed for this bot."
                    value={eaDescription}
                    onChange={(e) => setEaDescription(e.target.value)}
                    rows={2}
                    className="bg-[#080B10] border border-slate-800 focus:border-indigo-500 text-sm text-slate-100 rounded p-2 focus:outline-none placeholder:text-slate-700 transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Section 2: Input Parameter list builder */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-500">
                    2. Parameters Register
                  </h4>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => loadPresetParams('scalping')}
                      className="text-[9px] font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-indigo-400 hover:text-indigo-300 hover:border-slate-700 transition-colors"
                    >
                      Preset: Scalp
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPresetParams('trend')}
                      className="text-[9px] font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-amber-400 hover:text-amber-300 hover:border-slate-700 transition-colors"
                    >
                      Preset: MA Trend
                    </button>
                    <button
                      type="button"
                      onClick={() => loadPresetParams('grid')}
                      className="text-[9px] font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-emerald-400 hover:text-emerald-300 hover:border-slate-700 transition-colors"
                    >
                      Preset: Grid
                    </button>
                  </div>
                </div>

                {/* Sub-form to compile param */}
                <div className="p-4 rounded-lg border border-slate-800/80 bg-[#0F1219] grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500">Param Name</label>
                    <input
                      type="text"
                      placeholder="e.g. TargetRatio"
                      value={newParamName}
                      onChange={(e) => setNewParamName(e.target.value)}
                      className="bg-[#080B10] border border-slate-800 focus:border-indigo-500/50 text-xs text-slate-200 rounded p-1.5 focus:outline-none transition-colors"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500">Data Type</label>
                    <select
                      value={newParamType}
                      onChange={(e) => {
                        const t = e.target.value as 'int' | 'double' | 'bool';
                        setNewParamType(t);
                        if (t === 'bool') {
                          setNewParamDefault('1');
                          setNewParamStart('0');
                          setNewParamStep('1');
                          setNewParamStop('1');
                        }
                      }}
                      className="bg-[#080B10] border border-slate-800 text-xs text-slate-200 rounded p-1.5 focus:outline-none transition-colors"
                    >
                      <option value="int">Integer (int)</option>
                      <option value="double">Decimal (double)</option>
                      <option value="bool">Boolean (bool)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-slate-500">Default Value</label>
                    <input
                      type="text"
                      placeholder="e.g. 50"
                      value={newParamDefault}
                      onChange={(e) => setNewParamDefault(e.target.value)}
                      className="bg-[#080B10] border border-slate-800 text-xs text-slate-200 rounded p-1.5 focus:outline-none transition-colors"
                    />
                  </div>

                  {newParamType !== 'bool' && (
                    <>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-mono uppercase text-slate-500">Opt. Start Range</label>
                        <input
                          type="text"
                          placeholder="e.g. 10"
                          value={newParamStart}
                          onChange={(e) => setNewParamStart(e.target.value)}
                          className="bg-[#080B10] border border-slate-800 text-xs text-slate-200 rounded p-1.5 focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-mono uppercase text-slate-500">Opt. Step Interval</label>
                        <input
                          type="text"
                          placeholder="e.g. 5"
                          value={newParamStep}
                          onChange={(e) => setNewParamStep(e.target.value)}
                          className="bg-[#080B10] border border-slate-800 text-xs text-slate-200 rounded p-1.5 focus:outline-none transition-colors"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-mono uppercase text-slate-500">Opt. Stop Range</label>
                        <input
                          type="text"
                          placeholder="e.g. 100"
                          value={newParamStop}
                          onChange={(e) => setNewParamStop(e.target.value)}
                          className="bg-[#080B10] border border-slate-800 text-xs text-slate-200 rounded p-1.5 focus:outline-none transition-colors"
                        />
                      </div>
                    </>
                  )}

                  <div className="col-span-1 sm:col-span-3 flex justify-end mt-2">
                    <button
                      type="button"
                      onClick={handleAddParam}
                      className="flex items-center gap-1.5 bg-indigo-500/15 hover:bg-indigo-500 text-indigo-400 hover:text-white border border-indigo-500/30 text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded transition-all cursor-pointer"
                    >
                      <Plus size={12} />
                      Append Parameter
                    </button>
                  </div>
                </div>

                {/* Added parameter list preview */}
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {parameters.map((p, idx) => (
                    <div 
                      key={p.id}
                      className="flex items-center justify-between p-2.5 rounded bg-slate-900 border border-slate-800 text-xs"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-slate-500">#{idx + 1}</span>
                        <div>
                          <span className="font-semibold text-slate-200">{p.name} </span>
                          <span className={cn(
                            "text-[8px] px-1 rounded uppercase font-bold tracking-wider",
                            p.type === 'int' ? 'bg-amber-500/10 text-amber-500/80' : 
                            p.type === 'double' ? 'bg-emerald-500/10 text-emerald-500/80' : 'bg-indigo-500/10 text-indigo-500/80'
                          )}>
                            {p.type}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 font-mono text-[11px]">
                        <div>
                          <span className="text-slate-500">Default: </span>
                          <span className="text-slate-300">{p.defaultVal}</span>
                        </div>
                        {p.type !== 'bool' && (
                          <div className="text-slate-400 hidden sm:block">
                            <span>[{p.start} : {p.step} : {p.stop}]</span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveParam(idx)}
                          className="text-slate-600 hover:text-red-400 p-0.5 rounded transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {parameters.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-6 border border-dashed border-slate-800 rounded-lg text-slate-600 text-xs gap-1.5">
                      <Sliders size={18} />
                      <span>No parameters added yet. Create one or load a preset above.</span>
                    </div>
                  )}
                </div>
              </div>
            </form>

            {/* Modal Actions */}
            <div className="bg-[#0F1219] p-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={resetForm}
                className="bg-transparent hover:bg-slate-800 text-slate-400 font-bold text-xs uppercase tracking-wider py-2 px-4 rounded transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateEA}
                className="bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider py-2 px-5 rounded transition-colors shadow-lg shadow-indigo-600/15"
              >
                Save EA
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
