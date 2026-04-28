/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { RotateCw, RefreshCw, Trophy, LayoutGrid, Info, ChevronRight, CheckCircle2 } from 'lucide-react';
import { TileState } from './types';
import { generateGrid, isPuzzleSolved } from './lib/gameLogic';
import TileComponent from './components/TileComponent';

const LEVELS = [
  { size: 3, label: 'Easily Simple' },
  { size: 4, label: 'Slightly Complex' },
  { size: 5, label: 'Quite Challenging' },
  { size: 6, label: 'Masters Only' },
];

export default function App() {
  const [difficulty, setDifficulty] = useState(0);
  const [grid, setGrid] = useState<TileState[][]>([]);
  const [moves, setMoves] = useState(0);
  const [isSolved, setIsSolved] = useState(false);
  const [bestScores, setBestScores] = useState<Record<number, number>>({});
  const [showLevelSelect, setShowLevelSelect] = useState(true);

  const initGame = useCallback((levelIdx: number) => {
    const size = LEVELS[levelIdx].size;
    const newGrid = generateGrid(size);
    setGrid(newGrid);
    setMoves(0);
    setIsSolved(false);
    setShowLevelSelect(false);
  }, []);

  useEffect(() => {
    // Check for win condition whenever grid changes
    if (grid.length > 0 && !isSolved) {
      if (isPuzzleSolved(grid)) {
        setIsSolved(true);
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#34d399', '#6ee7b7']
        });
        
        // Update best score
        const size = grid.length;
        setBestScores(prev => ({
          ...prev,
          [size]: prev[size] ? Math.min(prev[size], moves) : moves
        }));
      }
    }
  }, [grid, isSolved, moves]);

  const handleTileClick = (r: number, c: number) => {
    if (isSolved) return;

    setGrid(prevGrid => {
      const newGrid = prevGrid.map(row => [...row]);
      newGrid[r][c] = {
        ...newGrid[r][c],
        currentRotation: (newGrid[r][c].currentRotation + 1) % 4,
      };
      return newGrid;
    });
    setMoves(m => m + 1);
  };

  const getTileSize = () => {
    const size = LEVELS[difficulty].size;
    if (size >= 6) return 50;
    if (size >= 5) return 60;
    if (size >= 4) return 80;
    return 100;
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900">
      {/* Header */}
      <header className="mx-auto max-w-7xl px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 transition-transform hover:scale-105 active:scale-95 bg-white rounded-xl shadow-sm border border-zinc-200">
            <RotateCw className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Rotara</h1>
            <p className="text-xs text-zinc-400 font-medium uppercase tracking-widest">Grid Rotation Puzzle</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end">
            <span className="text-xs text-zinc-400 uppercase font-semibold">Moves</span>
            <span className="text-xl font-mono font-medium leading-none">{moves}</span>
          </div>
          <button
            onClick={() => setShowLevelSelect(true)}
            className="p-2.5 bg-white rounded-xl shadow-sm border border-zinc-200 hover:border-zinc-400 transition-colors"
            title="Switch Level"
          >
            <LayoutGrid className="w-5 h-5 text-zinc-600" />
          </button>
          <button
            onClick={() => initGame(difficulty)}
            className="p-2.5 bg-white rounded-xl shadow-sm border border-zinc-200 hover:border-zinc-400 transition-colors"
            title="Reset Puzzle"
          >
            <RefreshCw className="w-5 h-5 text-zinc-600" />
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-12 flex flex-col items-center">
        <AnimatePresence mode="wait">
          {showLevelSelect ? (
            <motion.div
              key="level-select"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl shadow-zinc-200 border border-zinc-100"
            >
              <div className="mb-8">
                <h2 className="text-2xl font-semibold mb-2">Select Challenge</h2>
                <p className="text-zinc-500">Restore order by rotating the tiles. Every path must connect.</p>
              </div>

              <div className="space-y-3">
                {LEVELS.map((level, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setDifficulty(idx);
                      initGame(idx);
                    }}
                    className={`w-full group flex items-center justify-between p-4 rounded-2xl border-2 transition-all duration-200 
                      ${difficulty === idx ? 'border-emerald-500 bg-emerald-50/50' : 'border-zinc-100 hover:border-zinc-200 hover:bg-zinc-50'}
                    `}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${difficulty === idx ? 'bg-emerald-500 text-white' : 'bg-zinc-100 text-zinc-400'}`}>
                        <span className="font-mono font-bold text-sm">{level.size}x{level.size}</span>
                      </div>
                      <div className="text-left">
                        <p className={`font-medium ${difficulty === idx ? 'text-emerald-900' : 'text-zinc-900'}`}>{level.label}</p>
                        {bestScores[level.size] !== undefined && (
                          <p className="text-xs text-zinc-400 font-medium">Best: {bestScores[level.size]} moves</p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className={`w-5 h-5 transition-transform group-hover:translate-x-1 ${difficulty === idx ? 'text-emerald-500' : 'text-zinc-300'}`} />
                  </button>
                ))}
              </div>

              <div className="mt-8 pt-8 border-t border-zinc-100 flex items-start gap-3">
                <div className="p-1.5 bg-blue-50 rounded text-blue-500 mt-0.5">
                  <Info className="w-4 h-4" />
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Tap a tile to rotate it 90° clockwise. The goal is to align all connections so no paths are left unaligned at the edges or between tiles.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="game-board"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col items-center"
            >
              <div 
                className="grid p-4 bg-white rounded-3xl shadow-2xl shadow-zinc-200 border border-zinc-100 overflow-hidden"
                style={{
                  gridTemplateColumns: `repeat(${LEVELS[difficulty].size}, min-content)`,
                  gap: '8px'
                }}
              >
                {grid.map((row, r) => (
                  row.map((tile, c) => (
                    <TileComponent
                      key={tile.id}
                      connections={tile.connections}
                      rotation={tile.currentRotation}
                      isSolved={isSolved}
                      size={getTileSize()}
                      onClick={() => handleTileClick(r, c)}
                    />
                  ))
                ))}
              </div>

              {/* Game Stats for Mobile */}
              <div className="mt-8 md:hidden flex gap-8">
                <div className="text-center">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Moves</p>
                  <p className="text-2xl font-mono font-medium">{moves}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Target</p>
                  <p className="text-2xl font-mono font-medium italic opacity-50">Locked</p>
                </div>
              </div>

              {/* Status Indicator */}
              <AnimatePresence>
                {isSolved && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-12 flex flex-col items-center gap-4"
                  >
                    <div className="flex items-center gap-3 bg-emerald-500 text-white px-8 py-4 rounded-2xl shadow-lg shadow-emerald-200">
                      <Trophy className="w-6 h-6" />
                      <span className="text-lg font-semibold tracking-tight">Puzzle Restored!</span>
                      <div className="h-6 w-px bg-white/20 mx-2" />
                      <span className="font-mono text-xl">{moves} moves</span>
                    </div>
                    
                    <button
                      onClick={() => setShowLevelSelect(true)}
                      className="group flex items-center gap-2 text-zinc-400 hover:text-emerald-500 transition-colors font-medium px-4 py-2"
                    >
                      <span>Try another challenge</span>
                      <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              
              {!isSolved && (
                <div className="mt-8 flex items-center gap-2 text-zinc-400">
                   <CheckCircle2 className="w-4 h-4" />
                   <span className="text-xs font-medium uppercase tracking-widest">Connect all paths to solve</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 p-8 flex justify-center pointer-events-none opacity-20 hover:opacity-50 transition-opacity">
        <p className="text-[10px] font-mono uppercase tracking-[0.4em] text-zinc-400">Restoration Sequence Initiated</p>
      </footer>
    </div>
  );
}
