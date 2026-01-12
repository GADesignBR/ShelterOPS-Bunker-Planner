import React, { useState, useRef } from 'react';
import BlueprintCanvas from './components/BlueprintCanvas';
import ComponentMenu from './components/ComponentMenu';
import AnalysisPanel from './components/AnalysisPanel';
import { PlacedPart, AnalysisResult, PartType } from './types';
import { analyzeShelterLayout } from './services/geminiService';
import { Terminal, Download, Upload, Save, DollarSign, HelpCircle, X } from 'lucide-react';

const App: React.FC = () => {
  const [parts, setParts] = useState<PlacedPart[]>([]);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [budget, setBudget] = useState(2000); // Initial Budget
  const [showTips, setShowTips] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragStart = (e: React.DragEvent, type: PartType) => {
    e.dataTransfer.setData('partType', type);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);
    try {
      const result = await analyzeShelterLayout(parts);
      setAnalysisResult(result);
      
      // Economy Logic: Earn money based on the score
      if (result.score > 0) {
        const earnings = Math.floor(result.score * 20); // e.g. Score 50 = $1000
        setBudget(prev => prev + earnings);
        // Optional: Could add a toast notification here
      }
    } catch (error) {
      console.error(error);
      alert("Erro na análise. Verifique o console ou tente novamente.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Economy Handlers
  const handleSpend = (amount: number) => {
    setBudget(prev => prev - amount);
  };

  const handleRefund = (amount: number) => {
    setBudget(prev => prev + amount);
  };

  // Save Project to JSON file
  const handleSaveProject = () => {
    const projectData = JSON.stringify({ parts, budget }, null, 2);
    const blob = new Blob([projectData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shelter-blueprint-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Trigger File Input
  const handleLoadClick = () => {
    fileInputRef.current?.click();
  };

  // Handle File Upload
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        const data = JSON.parse(json);
        
        // Support both old array format and new object format
        if (Array.isArray(data)) {
          setParts(data);
          setAnalysisResult(null);
        } else if (data.parts) {
          setParts(data.parts);
          setBudget(data.budget || 2000);
          setAnalysisResult(null);
        } else {
          alert("Arquivo de projeto inválido.");
        }
      } catch (err) {
        console.error(err);
        alert("Erro ao ler o arquivo.");
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-200 overflow-hidden relative">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />

      {/* Financial Tips Modal */}
      {showTips && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-cyan-500/50 w-96 rounded-lg shadow-[0_0_30px_rgba(34,211,238,0.15)] overflow-hidden">
            <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
              <h2 className="text-cyan-400 font-bold flex items-center gap-2">
                <DollarSign size={18} /> GESTÃO DE RECURSOS
              </h2>
              <button onClick={() => setShowTips(false)} className="text-slate-400 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex gap-3">
                <div className="min-w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 font-bold border border-green-500/50">1</div>
                <div>
                  <h3 className="text-slate-200 font-bold text-sm">Orçamento Inicial</h3>
                  <p className="text-slate-400 text-xs mt-1">Você começa com <span className="text-green-400">$2000</span>. Use com sabedoria para construir a estrutura básica.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="min-w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/50">2</div>
                <div>
                  <h3 className="text-slate-200 font-bold text-sm">Simulação & Lucro</h3>
                  <p className="text-slate-400 text-xs mt-1">Execute a análise de IA. Projetos com alto índice de sobrevivência atraem investidores.</p>
                  <p className="text-xs text-yellow-500 mt-1 font-mono">Recompensa = Score x $20</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="min-w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-400 font-bold border border-purple-500/50">3</div>
                <div>
                  <h3 className="text-slate-200 font-bold text-sm">Reembolso</h3>
                  <p className="text-slate-400 text-xs mt-1">Durante o planejamento, demolir partes devolve 100% do valor investido.</p>
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
              <button 
                onClick={() => setShowTips(false)}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded transition-colors"
              >
                ENTENDIDO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="h-14 bg-slate-900 border-b border-slate-700 flex items-center px-6 justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-900/30 rounded border border-cyan-800 text-cyan-400">
            <Terminal size={20} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-widest text-cyan-50">SHELTER<span className="text-cyan-500">OPS</span></h1>
            <span className="text-[10px] text-slate-500 uppercase tracking-[0.2em]">Sistema de Arquitetura Subterrânea v1.0</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          {/* Budget Display */}
          <div className="flex items-center gap-2 bg-slate-950 px-4 py-1.5 rounded border border-slate-700 relative group cursor-help" onClick={() => setShowTips(true)}>
             <div className="bg-green-500/20 p-1 rounded-full">
               <DollarSign size={14} className="text-green-400" />
             </div>
             <span className={`font-mono font-bold text-lg ${budget < 500 ? 'text-red-400' : 'text-green-400'}`}>
               {budget.toLocaleString()}
             </span>
             <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-32 bg-slate-800 text-center text-[10px] text-slate-300 p-2 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-slate-600">
               Clique para dicas
             </div>
          </div>

          <div className="h-6 w-px bg-slate-700 mx-2"></div>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleSaveProject}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold rounded border border-slate-600 transition-colors"
              title="Salvar Projeto (JSON)"
            >
              <Save size={14} />
              <span>SALVAR</span>
            </button>
            <button 
              onClick={handleLoadClick}
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-yellow-400 text-xs font-bold rounded border border-slate-600 transition-colors"
              title="Carregar Projeto (JSON)"
            >
              <Upload size={14} />
              <span>CARREGAR</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar */}
        <ComponentMenu 
          onDragStart={handleDragStart} 
          currentBudget={budget}
        />

        {/* Center Canvas */}
        <main className="flex-1 relative bg-black shadow-inner">
           <div className="absolute top-4 left-4 z-10 pointer-events-none">
              <div className="bg-slate-900/80 backdrop-blur px-3 py-1 rounded border border-slate-700 text-[10px] text-cyan-600 font-mono">
                GRID: 1m x 1m
              </div>
           </div>
           <BlueprintCanvas 
             parts={parts} 
             setParts={setParts} 
             currentBudget={budget}
             onSpend={handleSpend}
             onRefund={handleRefund}
           />
        </main>

        {/* Right Sidebar */}
        <AnalysisPanel 
          parts={parts}
          isAnalyzing={isAnalyzing}
          result={analysisResult}
          onAnalyze={handleAnalyze}
        />
      </div>
    </div>
  );
};

export default App;