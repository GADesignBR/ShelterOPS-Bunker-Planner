import React from 'react';
import { GRID_SIZE } from '../types';

interface GridPatternProps {
  width: number;
  height: number;
}

const GridPattern: React.FC<GridPatternProps> = ({ width, height }) => {
  return (
    <defs>
      <pattern
        id="grid"
        width={GRID_SIZE}
        height={GRID_SIZE}
        patternUnits="userSpaceOnUse"
      >
        <path
          d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`}
          fill="none"
          stroke="rgba(34, 211, 238, 0.2)" /* Cyan-400 with opacity */
          strokeWidth="1"
        />
      </pattern>
      <pattern
        id="grid-large"
        width={GRID_SIZE * 5}
        height={GRID_SIZE * 5}
        patternUnits="userSpaceOnUse"
      >
        <rect width={GRID_SIZE * 5} height={GRID_SIZE * 5} fill="url(#grid)" />
        <path
          d={`M ${GRID_SIZE * 5} 0 L 0 0 0 ${GRID_SIZE * 5}`}
          fill="none"
          stroke="rgba(34, 211, 238, 0.5)"
          strokeWidth="2"
        />
      </pattern>
    </defs>
  );
};

export default GridPattern;