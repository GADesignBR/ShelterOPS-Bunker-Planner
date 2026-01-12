import React, { useState } from 'react';
import { SHELTER_PARTS } from '../constants';
import { PartType, PartDefinition } from '../types';

interface ComponentMenuProps {
  onDragStart: (e: React.DragEvent, type: PartType) => void;
  currentBudget: number;
}

const ComponentMenu: React.FC<ComponentMenuProps> = ({ onDragStart, currentBudget }) => {
  const [hoveredPart, setHoveredPart] = useState<PartDefinition | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    // Update mouse position for tooltip
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div className="w-64 bg-slate-800/90 border-r border-slate-700 flex flex-col z-10 shadow-xl backdrop-blur-sm relative">
      {/* Tooltip Popup */}
      {hoveredPart && (
        <div 
          className="fixed z-50 pointer-events-none bg-slate-900/95 border border-cyan-500/50 p-3 rounded-md shadow-[0_0_15px_rgba(34,211,238,0.2)] w-56 animate-fade-in backdrop-blur-md"
          style={{ 
            top: mousePos.y + 10, 
            left: mousePos.x + 20 
          }}
        >
          <div className="flex items-center gap-2 mb-2 border-b border-slate-700 pb-2">
            <div className="text-cyan-400">
              <hoveredPart.icon size={16} />
            </div>
            <span className="font-bold text-slate-100 text-sm tracking-wide">{hoveredPart.label}</span>
          </div>
          
          <p className="text-xs text-slate-300 mb-3 leading-relaxed font-sans">
            {hoveredPart.description}
          </p>
          
          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-slate-800 pt-2">
            <div className="flex flex-col">
              <span className="text-slate-500 uppercase">Custo</span>
              <span className={`font-bold ${currentBudget >= hoveredPart.cost ? 'text-yellow-400' : 'text-red-400'}`}>${hoveredPart.cost}</span>
            </div>
            <div className="flex flex-col text-right">
              <span className="text-slate-500 uppercase">Dimensões</span>
              <span className="text-cyan-300 font-bold">{hoveredPart.width}x{hoveredPart.height}m</span>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 border-b border-slate-700 bg-slate-900/50">
        <h2 className="text-cyan-400 font-bold text-lg tracking-wider">MÓDULOS</h2>
        <p className="text-xs text-slate-400">Arraste para o blueprint</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {SHELTER_PARTS.map((part) => {
          const canAfford = currentBudget >= part.cost;

          return (
            <div
              key={part.type}
              draggable={canAfford}
              onDragStart={(e) => {
                if (!canAfford) {
                  e.preventDefault();
                  return;
                }
                setHoveredPart(null);
                onDragStart(e, part.type);
              }}
              onMouseEnter={() => setHoveredPart(part)}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setHoveredPart(null)}
              className={`group bg-slate-800 border rounded-md p-3 transition-all select-none relative
                ${canAfford 
                  ? 'border-slate-600 cursor-grab active:cursor-grabbing hover:border-cyan-400 hover:bg-slate-700' 
                  : 'border-slate-700 opacity-50 cursor-not-allowed grayscale'
                }`}
            >
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded ${canAfford ? 'bg-slate-900 text-cyan-400 group-hover:text-cyan-300' : 'bg-slate-800 text-slate-500'}`}>
                  <part.icon size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200">{part.label}</h3>
                  <span className={`text-xs font-mono ${canAfford ? 'text-cyan-600' : 'text-red-900'}`}>${part.cost}</span>
                </div>
              </div>
              <div className="text-[10px] text-slate-400 leading-tight line-clamp-2">
                {part.description}
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-slate-500 font-mono">
                <span>{part.width}x{part.height} Un.</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ComponentMenu;