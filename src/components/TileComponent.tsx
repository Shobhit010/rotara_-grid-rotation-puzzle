/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Edge } from '../types';

interface TileComponentProps {
  connections: Edge[];
  rotation: number;
  onClick: () => void;
  isSolved: boolean;
  size: number;
}

export default function TileComponent({
  connections,
  rotation,
  onClick,
  isSolved,
  size,
}: TileComponentProps) {
  // Helper to get coordinates for an edge
  const getEdgePoint = (edge: Edge) => {
    switch (edge) {
      case Edge.TOP:
        return { x: 50, y: 0 };
      case Edge.RIGHT:
        return { x: 100, y: 50 };
      case Edge.BOTTOM:
        return { x: 50, y: 100 };
      case Edge.LEFT:
        return { x: 0, y: 50 };
    }
  };

  // Generate paths based on connections
  const renderPaths = () => {
    return connections.map((edge, i) => {
      const point = getEdgePoint(edge);
      // Use a path with a slight rounding towards the center
      return (
        <path
          key={i}
          d={`M 50 50 L ${point.x} ${point.y}`}
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      );
    });
  };

  return (
    <motion.div
      onClick={onClick}
      className={`relative cursor-pointer rounded-2xl border-2 transition-all duration-500 overflow-hidden flex items-center justify-center
        ${isSolved ? 'border-emerald-400 bg-emerald-50/80 text-emerald-600' : 'border-zinc-200 bg-white hover:border-zinc-400 hover:bg-zinc-50 text-zinc-800'}
        shadow-[0_4px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] active:scale-95
      `}
      style={{
        width: size,
        height: size,
      }}
      animate={{ rotate: rotation * 90 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full p-2"
      >
        {/* Central dot */}
        <circle cx="50" cy="50" r="6" fill="currentColor" />
        {renderPaths()}
      </svg>
      
      {/* Subtle indicator for rotation - purely aesthetic */}
      <div className="absolute top-1 left-1 w-1 h-1 rounded-full bg-zinc-200" />
    </motion.div>
  );
}
