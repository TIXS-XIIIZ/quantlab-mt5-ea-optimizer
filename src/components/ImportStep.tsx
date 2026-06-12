import React, { useState } from 'react';
import { UploadCloud, FileCode2, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { mockParameters } from '../lib/mockData';
import { ExpertAdvisor, Parameter } from '../types';

interface ImportStepProps {
  eas: ExpertAdvisor[];
  onNext: (fileName: string, params: Parameter[]) => void;
}

export function ImportStep({ eas, onNext }: ImportStepProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);

  const handleFile = (filename: string, customsParams?: Parameter[]) => {
    setFile(filename);
    setIsParsing(true);
    
    // Find matching EA by fileName if not provided directly
    let loadedParams = customsParams;
    if (!loadedParams) {
      const matched = eas.find(e => e.fileName.toLowerCase() === filename.toLowerCase());
      loadedParams = matched ? matched.parameters : mockParameters;
    }

    // Simulate parsing delay
    setTimeout(() => {
      setIsParsing(false);
      onNext(filename, loadedParams || mockParameters);
    }, 1500);
  };

  return (
    <div className="max-w-3xl mx-auto w-full pt-12">
      <div className="mb-8">
        <h2 className="text-sm font-bold text-white uppercase tracking-widest mb-1">Select Expert Advisor</h2>
        <p className="text-xs text-slate-500">Upload your compiled .ex5 file or raw .mq5 source to extract input parameters.</p>
      </div>

      <div 
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200",
          isDragActive ? "border-indigo-500 bg-indigo-500/5" : "border-slate-800 hover:border-slate-700 bg-slate-900/30",
          file ? "border-emerald-500/50 bg-emerald-500/5" : ""
        )}
        onDragOver={(e) => { e.preventDefault(); setIsDragActive(true); }}
        onDragLeave={() => setIsDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragActive(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFile(e.dataTransfer.files[0].name);
          }
        }}
        onClick={() => {
          if (!file && !isParsing) {
            handleFile('GoldScalper_v2.ex5');
          }
        }}
      >
        {isParsing ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center animate-pulse">
              <FileCode2 className="text-indigo-500" size={24} />
            </div>
            <div className="text-indigo-400 font-medium">Parsing EA Parameters...</div>
            <p className="text-sm text-slate-500">Decompiling definitions and extracting variables.</p>
          </div>
        ) : file ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
              <CheckCircle2 className="text-emerald-500" size={24} />
            </div>
            <div className="text-emerald-400 font-medium">{file} Successfully Parsed</div>
            <p className="text-sm text-slate-500">Ready for configuration.</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 cursor-pointer">
            <div className="w-16 h-16 rounded border border-slate-800 bg-[#0D1117] flex items-center justify-center group-hover:scale-110 transition-transform">
              <UploadCloud className="text-slate-500" size={32} />
            </div>
            <div>
              <div className="text-slate-300 text-sm font-medium mb-1">Click to browse or drag and drop</div>
              <p className="text-xs text-slate-500">Supports .ex5 and .mq5 files limit 50MB</p>
            </div>
          </div>
        )}
      </div>

      <div className="mt-12 bg-[#0D1117] rounded-xl border border-slate-800 p-6">
        <h3 className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.2em] mb-4">Available Library EAs</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {eas.slice(0, 4).map((ea) => (
            <div 
              key={ea.id}
              onClick={() => handleFile(ea.fileName, ea.parameters)}
              className="flex items-center justify-between p-3 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-3">
                <FileCode2 size={16} className="text-indigo-400" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white">{ea.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono">{ea.fileName}</span>
                </div>
              </div>
              <span className="text-[10px] text-slate-600 font-mono">{ea.addedAt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
