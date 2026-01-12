export type PartType = 'airlock' | 'corridor' | 'bunk' | 'generator' | 'farm' | 'medbay' | 'storage' | 'water' | 'solar' | 'ration_storage' | 'battery';

export interface PartDefinition {
  type: PartType;
  label: string;
  width: number; // in grid cells
  height: number; // in grid cells
  cost: number;
  description: string;
  icon: React.ComponentType<any>;
}

export interface PlacedPart {
  id: string;
  type: PartType;
  x: number; // Grid X coordinate
  y: number; // Grid Y coordinate
  rotation: 0 | 90 | 180 | 270;
}

export interface AnalysisResult {
  score: number;
  populationCapacity: number;
  powerBalance: number;
  foodSecurity: string;
  feedback: string[];
  survivalRating: string;
}

export const GRID_SIZE = 40; // Pixels per grid cell