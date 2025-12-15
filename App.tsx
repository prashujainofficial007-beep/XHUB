import React, { useState, useEffect, useCallback } from 'react';
import { GameState, RodId, Disk, AIHint } from './types';
import { Rod } from './components/Rod';
import { Controls } from './components/Controls';
import { getNextMoveHint } from './services/geminiService';

// Predefined vibrant colors for disks
const DISK_COLORS = [
  '#ef4444', // red-500
  '#f97316', // orange-500
  '#eab308', // yellow-500
  '#22c55e', // green-500
  '#06b6d4', // cyan-500
  '#3b82f6', // blue-500
  '#a855f7', // purple-500
  '#ec4899', // pink-500
];

const App: React.FC = () => {
  const [diskCount, setDiskCount] = useState<number>(3);
  const [gameState, setGameState] = useState<GameState>({
    rods: { 0: [], 1: [], 2: [] },
    moveCount: 0,
    isWon: false,
    selectedRodId: null,
    diskCount: 3,
    history: [],
    minMoves: 0
  });

  const [aiHint, setAiHint] = useState<AIHint | null>(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Initialize game
  const initializeGame = useCallback((count: number) => {
    const initialDisks: Disk[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      size: count - i, // Largest size is at the bottom
      color: DISK_COLORS[i % DISK_COLORS.length]
    }));

    setGameState({
      rods: {
        0: initialDisks,
        1: [],
        2: []
      },
      moveCount: 0,
      isWon: false,
      selectedRodId: null,
      diskCount: count,
      history: [],
      minMoves: Math.pow(2, count) - 1
    });
    setAiHint(null);
    setErrorMsg(null);
  }, []);

  useEffect(() => {
    initializeGame(diskCount);
  }, [diskCount, initializeGame]);

  const handleRodClick = (rodId: RodId) => {
    if (gameState.isWon) return;

    setAiHint(null); // Clear hint on interaction
    setErrorMsg(null);

    const { selectedRodId, rods } = gameState;

    // Case 1: No rod selected yet
    if (selectedRodId === null) {
      if (rods[rodId].length === 0) {
        // Cannot select empty rod
        return;
      }
      setGameState(prev => ({ ...prev, selectedRodId: rodId }));
      return;
    }

    // Case 2: Clicked the same rod (Deselect)
    if (selectedRodId === rodId) {
      setGameState(prev => ({ ...prev, selectedRodId: null }));
      return;
    }

    // Case 3: Try to move disk
    const sourceRod = rods[selectedRodId];
    const targetRod = rods[rodId];
    
    if (sourceRod.length === 0) return; // Should not happen if logic is correct

    const diskToMove = sourceRod[sourceRod.length - 1];
    const topTargetDisk = targetRod.length > 0 ? targetRod[targetRod.length - 1] : null;

    // Validate Move
    if (topTargetDisk && diskToMove.size > topTargetDisk.size) {
      setErrorMsg("Invalid move: Cannot place a larger disk on a smaller one.");
      // Don't deselect, let user try another target
      return;
    }

    // Execute Move
    const newSourceRod = [...sourceRod];
    newSourceRod.pop();
    const newTargetRod = [...targetRod, diskToMove];

    const newRods = {
      ...rods,
      [selectedRodId]: newSourceRod,
      [rodId]: newTargetRod
    };

    // Check Win Condition (All disks on Rod 2)
    const isWon = newRods[2].length === gameState.diskCount;

    setGameState(prev => ({
      ...prev,
      rods: newRods,
      moveCount: prev.moveCount + 1,
      selectedRodId: null,
      isWon,
      history: [...prev.history, { from: selectedRodId, to: rodId }]
    }));
  };

  const handleGetHint = async () => {
    if (gameState.isWon) return;
    setIsHintLoading(true);
    setErrorMsg(null);
    
    try {
      const hint = await getNextMoveHint(gameState);
      if (hint) {
        setAiHint(hint);
      } else {
        setErrorMsg("The AI spirits are silent. (Check your API Key or try again)");
      }
    } catch (e) {
        setErrorMsg("Failed to get hint.");
    } finally {
      setIsHintLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white overflow-hidden">
      
      {/* Header */}
      <header className="pt-8 pb-4 px-6 text-center z-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 mb-2 tracking-tight">
          Hanoi's Tower
        </h1>
        <p className="text-slate-400 max-w-lg mx-auto">
          Move the tower from left to right. Never place a larger disk on a smaller one.
        </p>
      </header>

      {/* Main Game Area */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 relative w-full max-w-6xl mx-auto">
        
        <Controls 
          diskCount={diskCount}
          setDiskCount={setDiskCount}
          onReset={() => initializeGame(diskCount)}
          onGetHint={handleGetHint}
          isHintLoading={isHintLoading}
          moveCount={gameState.moveCount}
          minMoves={gameState.minMoves}
        />

        {/* AI Hint Message / Error Message */}
        <div className="h-20 w-full max-w-4xl flex items-center justify-center mb-4">
           {aiHint && (
             <div className="bg-indigo-900/40 border border-indigo-500/50 text-indigo-100 px-6 py-3 rounded-xl flex items-center gap-3 animate-fade-in shadow-lg backdrop-blur-sm">
                <span className="bg-indigo-500 text-white text-xs font-bold px-2 py-1 rounded uppercase">AI Hint</span>
                <span>
                  Move disk from <b>Rod {aiHint.fromRod + 1}</b> to <b>Rod {aiHint.toRod + 1}</b>. 
                  <span className="text-indigo-300 ml-2 italic text-sm">"{aiHint.reason}"</span>
                </span>
             </div>
           )}
           {errorMsg && (
             <div className="bg-red-900/40 border border-red-500/50 text-red-200 px-6 py-3 rounded-xl animate-shake">
               {errorMsg}
             </div>
           )}
           {gameState.isWon && (
             <div className="bg-emerald-900/40 border border-emerald-500/50 text-emerald-200 px-8 py-4 rounded-xl animate-bounce shadow-[0_0_30px_rgba(16,185,129,0.4)]">
               <span className="text-xl font-bold">🎉 Puzzle Solved! Spectacular! 🎉</span>
             </div>
           )}
        </div>

        {/* Game Board (Rods) */}
        <div className="w-full max-w-4xl bg-slate-800/80 backdrop-blur rounded-3xl p-4 sm:p-12 shadow-2xl border border-slate-700/50 relative">
          
          {/* Base Platform */}
          <div className="absolute bottom-4 sm:bottom-12 left-4 right-4 h-4 bg-slate-700 rounded-full opacity-50"></div>

          <div className="flex flex-row justify-between items-end relative z-10 gap-2 sm:gap-8">
            {[0, 1, 2].map((id) => (
              <Rod
                key={id}
                id={id as RodId}
                disks={gameState.rods[id as RodId]}
                totalDisks={gameState.diskCount}
                isSelected={gameState.selectedRodId === id}
                onRodClick={handleRodClick}
                isValidTarget={gameState.selectedRodId !== null && gameState.selectedRodId !== id}
              />
            ))}
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-600 text-sm">
        Powered by React, Tailwind, and Gemini AI
      </footer>

      {/* Animations CSS */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default App;