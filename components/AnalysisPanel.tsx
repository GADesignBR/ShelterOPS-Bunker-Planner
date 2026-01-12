import React from 'react';
import { AnalysisResult, PlacedPart } from '../types';
import { Activity, ShieldCheck, Users, Zap, AlertTriangle, PlayCircle } from 'lucide-react';

interface AnalysisPanelProps {
  parts: PlacedPart[];
  isAnalyzing: boolean;
  result: AnalysisResult | null;
  onAnalyze: () => void;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ parts, isAnalyzing, result, onAnalyze }) => {
  const totalCost = parts.reduce((sum, p) => {
    // In a real app we'd lookup cost from constants, simplified here for demo
    // assuming cost logic exists or we map it. 
    // We will just show item count for now or map it if we import constants.
    return sum + 100; // Placeholder cost logic
  }, 0);

  return (
    <div className="w-80 bg-slate-800/90 border-l border-slate-700 flex flex-col z-10 shadow-xl backdrop-blur-sm">
      <div className="p-4 border-b border-slate-700 bg-slate-900/50">
        <h2 className="text-cyan-400 font-bold text-lg tracking-wider">SISTEMA IA</h2>
        <p className="text-xs text-slate-400">Análise de Viabilidade</p>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {/* Status Display */}
        {!result && (
          <div className="text-center py-10 text-slate-500 opacity-60">
            <Activity className="w-16 h-16 mx-auto mb-4 text-slate-600" />
            <p>Aguardando dados...</p>
            <p className="text-xs mt-2">Construa o abrigo e inicie a simulação.</p>
          </div>
        )}

        {result && (
          <div className="space-y-6 animate-fade-in">
            {/* Overall Score */}
            <div className="text-center bg-slate-900/80 p-4 rounded-lg border border-slate-700">
              <span className="text-xs uppercase text-slate-400 tracking-widest">Índice de Sobrevivência</span>
              <div className={`text-4xl font-bold mt-2 ${result.score > 70 ? 'text-green-400' : result.score > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                {result.score}/100
              </div>
              <div className="text-sm text-cyan-400 mt-1 font-mono border-t border-slate-700 pt-1">
                STATUS: {result.survivalRating}
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-700/50 p-3 rounded border border-slate-600">
                <div className="flex items-center gap-2 text-slate-300 text-xs mb-1">
                  <Users size={14} /> População
                </div>
                <div className="text-xl font-mono text-white">{result.populationCapacity}</div>
              </div>
              <div className="bg-slate-700/50 p-3 rounded border border-slate-600">
                <div className="flex items-center gap-2 text-slate-300 text-xs mb-1">
                  <Zap size={14} /> Energia
                </div>
                <div className={`text-xl font-mono ${result.powerBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {result.powerBalance > 0 ? '+' : ''}{result.powerBalance}
                </div>
              </div>
            </div>

             {/* Food Security */}
             <div className="bg-slate-700/50 p-3 rounded border border-slate-600">
                <div className="flex items-center gap-2 text-slate-300 text-xs mb-1">
                  <ShieldCheck size={14} /> Segurança Alimentar
                </div>
                <div className="text-sm text-white">{result.foodSecurity}</div>
              </div>

            {/* Feedback List */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-2">
                <AlertTriangle size={12} /> Relatório Tático
              </h3>
              <ul className="space-y-2">
                {result.feedback.map((item, idx) => (
                  <li key={idx} className="text-xs text-slate-300 bg-slate-900/50 p-2 rounded border-l-2 border-cyan-500">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-900/50">
        <button
          onClick={onAnalyze}
          disabled={isAnalyzing || parts.length === 0}
          className={`w-full py-3 px-4 rounded font-bold flex items-center justify-center gap-2 transition-all
            ${isAnalyzing 
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
              : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-900/50'
            }`}
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-slate-400 border-t-transparent rounded-full" />
              PROCESSANDO...
            </>
          ) : (
            <>
              <PlayCircle size={18} />
              INICIAR SIMULAÇÃO
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AnalysisPanel;