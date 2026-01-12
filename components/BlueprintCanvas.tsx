import React, { useRef, useState, useEffect } from 'react';
import { PlacedPart, GRID_SIZE } from '../types';
import { SHELTER_PARTS } from '../constants';
import GridPattern from './GridPattern';
import { Trash2, RotateCw } from 'lucide-react';

interface BlueprintCanvasProps {
  parts: PlacedPart[];
  setParts: React.Dispatch<React.SetStateAction<PlacedPart[]>>;
  currentBudget: number;
  onSpend: (amount: number) => void;
  onRefund: (amount: number) => void;
}

const BlueprintCanvas: React.FC<BlueprintCanvasProps> = ({ 
  parts, 
  setParts, 
  currentBudget, 
  onSpend, 
  onRefund 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Viewport State (Pan and Zoom)
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const [isPanning, setIsPanning] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });

  // Part Interaction State
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [draggedPartId, setDraggedPartId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 }); // Offset in World Coordinates

  // --- Coordinate Helpers ---

  // Convert Screen coordinates (Mouse Event) to World coordinates (Canvas/Grid)
  const screenToWorld = (screenX: number, screenY: number) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const x = (screenX - rect.left - view.x) / view.scale;
    const y = (screenY - rect.top - view.y) / view.scale;
    return { x, y };
  };

  // --- Event Handlers ---

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const zoomSensitivity = 0.001;
    const minScale = 0.2;
    const maxScale = 5;

    // Calculate new scale
    let newScale = view.scale - e.deltaY * zoomSensitivity * view.scale;
    newScale = Math.min(Math.max(newScale, minScale), maxScale);

    // Zoom relative to mouse pointer
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Calculate world position before zoom
    const worldX = (mouseX - view.x) / view.scale;
    const worldY = (mouseY - view.y) / view.scale;

    // Calculate new pan position to keep world position under mouse
    const newX = mouseX - worldX * newScale;
    const newY = mouseY - worldY * newScale;

    setView({ x: newX, y: newY, scale: newScale });
  };

  const handleMouseDownCanvas = (e: React.MouseEvent) => {
    // If clicking on background (not dragging a part), deselect
    if (!draggedPartId) {
      setSelectedPartId(null);
    }

    // Middle mouse or Left mouse on background starts panning
    if (e.button === 1 || e.button === 0) {
      setIsPanning(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseDownPart = (e: React.MouseEvent, id: string, partX: number, partY: number) => {
    e.stopPropagation(); // Prevent panning when clicking a part
    
    // Select the part
    setSelectedPartId(id);

    // Bring to front (move to end of array)
    setParts(prev => {
      const part = prev.find(p => p.id === id);
      if (!part) return prev;
      const others = prev.filter(p => p.id !== id);
      return [...others, part];
    });
    
    // Calculate offset in World Space
    const worldMouse = screenToWorld(e.clientX, e.clientY);
    const partPixelX = partX * GRID_SIZE;
    const partPixelY = partY * GRID_SIZE;

    setDragOffset({
      x: worldMouse.x - partPixelX,
      y: worldMouse.y - partPixelY
    });
    setDraggedPartId(id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    // 1. Handle Panning
    if (isPanning) {
      const dx = e.clientX - lastMousePos.x;
      const dy = e.clientY - lastMousePos.y;
      
      setView(prev => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
      setLastMousePos({ x: e.clientX, y: e.clientY });
      return;
    }

    // 2. Handle Part Dragging
    if (draggedPartId) {
      const worldMouse = screenToWorld(e.clientX, e.clientY);
      
      // Apply offset to get top-left corner in World Space
      const intendedX = worldMouse.x - dragOffset.x;
      const intendedY = worldMouse.y - dragOffset.y;

      // Snap to grid
      const gridX = Math.round(intendedX / GRID_SIZE);
      const gridY = Math.round(intendedY / GRID_SIZE);

      setParts(prev => prev.map(p => {
        if (p.id === draggedPartId) {
          if (p.x === gridX && p.y === gridY) return p;
          return { ...p, x: gridX, y: gridY };
        }
        return p;
      }));
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggedPartId(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('partType');
    if (!type) return;

    const definition = SHELTER_PARTS.find(p => p.type === type);
    if (!definition) return;

    // Check Budget
    if (definition.cost > currentBudget) {
      alert(`Fundos insuficientes! Custo: $${definition.cost}, Disponível: $${currentBudget}`);
      return;
    }

    // Get drop coordinates in World Space
    const worldMouse = screenToWorld(e.clientX, e.clientY);

    // Center the new part
    const partWidthPx = definition.width * GRID_SIZE;
    const partHeightPx = definition.height * GRID_SIZE;
    const centeredX = worldMouse.x - (partWidthPx / 2);
    const centeredY = worldMouse.y - (partHeightPx / 2);

    const gridX = Math.round(centeredX / GRID_SIZE);
    const gridY = Math.round(centeredY / GRID_SIZE);

    const newId = Math.random().toString(36).substr(2, 9);

    const newPart: PlacedPart = {
      id: newId,
      type: type as any,
      x: gridX,
      y: gridY,
      rotation: 0
    };

    onSpend(definition.cost);
    setParts(prev => [...prev, newPart]);
    setSelectedPartId(newId); // Select the new part immediately
  };

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();

  const removePart = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Find part to refund logic
    const partToRemove = parts.find(p => p.id === id);
    if (partToRemove) {
      const def = SHELTER_PARTS.find(d => d.type === partToRemove.type);
      if (def) {
        onRefund(def.cost);
      }
    }

    setParts(prev => prev.filter(p => p.id !== id));
    if (selectedPartId === id) setSelectedPartId(null);
  };

  const rotatePart = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setParts(prev => prev.map(p => {
      if (p.id === id) {
        const nextRot = (p.rotation + 90) % 360 as 0 | 90 | 180 | 270;
        return { ...p, rotation: nextRot };
      }
      return p;
    }));
  };

  const renderInnerGrid = (widthUnits: number, heightUnits: number, wPx: number, hPx: number) => {
    const lines = [];
    for (let i = 1; i < widthUnits; i++) {
      lines.push(
        <line key={`v-${i}`} x1={i * GRID_SIZE} y1={0} x2={i * GRID_SIZE} y2={hPx} stroke="rgba(34, 211, 238, 0.2)" strokeWidth="1" strokeDasharray="2 2"/>
      );
    }
    for (let i = 1; i < heightUnits; i++) {
      lines.push(
        <line key={`h-${i}`} x1={0} y1={i * GRID_SIZE} x2={wPx} y2={i * GRID_SIZE} stroke="rgba(34, 211, 238, 0.2)" strokeWidth="1" strokeDasharray="2 2"/>
      );
    }
    return lines;
  };

  // Define a huge world size for the background grid to feel "infinite"
  const WORLD_SIZE = 10000; 

  return (
    <div 
      ref={containerRef}
      className="flex-1 bg-slate-900 relative overflow-hidden cursor-crosshair h-full select-none"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onWheel={handleWheel}
      onMouseDown={handleMouseDownCanvas}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <svg
        width="100%"
        height="100%"
        className="absolute top-0 left-0 pointer-events-none"
      >
        <GridPattern width={WORLD_SIZE} height={WORLD_SIZE} />
        
        {/* Transform Group: Handles Pan and Zoom */}
        <g transform={`translate(${view.x}, ${view.y}) scale(${view.scale})`}>
          
          {/* Infinite Grid Background Area */}
          <rect 
            x={-WORLD_SIZE/2} 
            y={-WORLD_SIZE/2} 
            width={WORLD_SIZE} 
            height={WORLD_SIZE} 
            fill="url(#grid-large)" 
          />

          {parts.map(part => {
            const def = SHELTER_PARTS.find(p => p.type === part.type);
            if (!def) return null;

            const isRotated = part.rotation === 90 || part.rotation === 270;
            const widthUnits = isRotated ? def.height : def.width;
            const heightUnits = isRotated ? def.width : def.height;
            const w = widthUnits * GRID_SIZE;
            const h = heightUnits * GRID_SIZE;
            
            const px = part.x * GRID_SIZE;
            const py = part.y * GRID_SIZE;

            const isDragging = draggedPartId === part.id;
            const isSelected = selectedPartId === part.id;
            
            const minDim = Math.min(w, h);
            const iconSize = Math.max(24, minDim * 0.4); 

            return (
              <g 
                key={part.id} 
                transform={`translate(${px}, ${py})`}
                onMouseDown={(e) => handleMouseDownPart(e, part.id, part.x, part.y)}
                className={`${isDragging ? 'opacity-90' : 'opacity-100'} pointer-events-auto group`}
                style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
              >
                {/* Entrance Animation Wrapper */}
                <g className="part-enter">
                  {/* Interaction Animation Wrapper */}
                  <g 
                    style={{ 
                      transform: isDragging ? 'scale(1.05)' : 'scale(1)',
                      transition: 'transform 0.15s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                      transformBox: 'fill-box',
                      transformOrigin: 'center'
                    }}
                  >
                    <rect
                      width={w}
                      height={h}
                      fill="#0f172a"
                      stroke={isSelected ? "#facc15" : (isDragging ? "#ffffff" : "#22d3ee")}
                      strokeWidth={isSelected ? "3" : "2"}
                      vectorEffect="non-scaling-stroke" 
                      className="transition-colors duration-200"
                    />
                    
                    {renderInnerGrid(widthUnits, heightUnits, w, h)}
                    
                    <rect
                      width={w}
                      height={h}
                      fill="none"
                      className="pointer-events-none filter drop-shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                    />

                    {/* Corner Accents - Color changes on selection */}
                    <path d={`M 0 10 L 0 0 L 10 0`} fill="none" stroke={isSelected ? "#facc15" : "#22d3ee"} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
                    <path d={`M ${w-10} 0 L ${w} 0 L ${w} 10`} fill="none" stroke={isSelected ? "#facc15" : "#22d3ee"} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
                    <path d={`M ${w} ${h-10} L ${w} ${h} L ${w-10} ${h}`} fill="none" stroke={isSelected ? "#facc15" : "#22d3ee"} strokeWidth="2" vectorEffect="non-scaling-stroke"/>
                    <path d={`M 10 ${h} L 0 ${h} L 0 ${h-10}`} fill="none" stroke={isSelected ? "#facc15" : "#22d3ee"} strokeWidth="2" vectorEffect="non-scaling-stroke"/>

                    <foreignObject x={0} y={0} width={w} height={h} className="pointer-events-none">
                      <div className="w-full h-full flex flex-col items-center justify-center text-center p-1 overflow-hidden">
                        <def.icon 
                          size={iconSize} 
                          className={`${isSelected ? 'text-yellow-400' : 'text-cyan-400'} mb-1 filter drop-shadow-[0_0_2px_rgba(34,211,238,0.5)]`} 
                          strokeWidth={1.5}
                        />
                        <span 
                          className={`${isSelected ? 'text-yellow-200' : 'text-cyan-200'} uppercase font-bold tracking-wider leading-none truncate w-full px-1`}
                          style={{ fontSize: Math.max(10, Math.min(14, w/10)) + 'px' }}
                        >
                          {def.label}
                        </span>
                      </div>
                    </foreignObject>

                    {/* Controls - ONLY visible when selected */}
                    {isSelected && (
                      <g className="animate-fade-in">
                        {/* Delete Button (Top Right) */}
                        <g transform={`translate(${w}, 0) scale(${1/view.scale})`} 
                           onClick={(e) => removePart(part.id, e)}
                           className="cursor-pointer hover:scale-125 transition-transform origin-top-left">
                          <circle r="14" fill="#ef4444" stroke="#0f172a" strokeWidth="2" cx="0" cy="0"/>
                          <Trash2 size={14} color="white" x={-7} y={-7} />
                        </g>

                        {/* Rotate Button (Bottom Right) */}
                        <g transform={`translate(${w}, ${h}) scale(${1/view.scale})`} 
                           onClick={(e) => rotatePart(part.id, e)}
                           className="cursor-pointer hover:scale-125 transition-transform origin-top-left">
                           <circle r="14" fill="#3b82f6" stroke="#0f172a" strokeWidth="2" cx="0" cy="0"/>
                           <RotateCw size={14} color="white" x={-7} y={-7} />
                        </g>
                      </g>
                    )}
                  </g>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
      
      {/* Zoom Indicator */}
      <div className="absolute bottom-4 right-4 bg-slate-900/80 backdrop-blur px-3 py-1 rounded border border-slate-700 text-xs text-cyan-500 font-mono pointer-events-none">
        ZOOM: {Math.round(view.scale * 100)}%
      </div>
    </div>
  );
};

export default BlueprintCanvas;