import React from 'react';
import { GameDifficulty } from '../types';

interface ControlsProps {
  diskCount: number;
  setDiskCount: (count: number) => void;
  onReset: () => void;
  onGetHint: () => void;
  isHintLoading: boolean;
  moveCount: number;
  minMoves: number;
}

export const Controls: React.FC<ControlsProps> = ({ 
  diskCount, 
  setDiskCount, 
  onReset, 
  onGetHint, 
  isHintLoading,
  moveCount,
  minMoves
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto mb-8 bg-slate-800/50 p-6 rounded-2xl border border-slate-700 backdrop-blur-sm shadow-xl">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Difficulty Selector */}
        <div className="flex flex-col gap-2 w-full md:w-auto">
          <label className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Difficulty (Disks)</label>
          <div className="flex gap-1">
            {[3, 4, 5, 6, 7, 8].map(count => (
              <button
                key={count}
                onClick={() => setDiskCount(count)}
                className={`
                  w-10 h-10 rounded-lg font-bold transition-all duration-200
                  ${diskCount === count 
                    ? 'bg-indigo-500 text-white shadow-lg scale-105' 
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}
                `}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-8 items-center border-l border-r border-slate-700 px-8 h-full">
           <div className="text-center">
             <div className="text-3xl font-bold text-white font-mono">{moveCount}</div>
             <div className="text-xs text-slate-400 uppercase tracking-wider">Moves</div>
           </div>
           <div className="text-center opacity-60">
             <div className="text-3xl font-bold text-slate-300 font-mono">{minMoves}</div>
             <div className="text-xs text-slate-400 uppercase tracking-wider">Target</div>
           </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={onReset}
            className="flex-1 px-6 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12"/></svg>
            Reset
          </button>
          
          <button 
            onClick={onGetHint}
            disabled={isHintLoading}
            className={`
              flex-1 px-6 py-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2
              ${isHintLoading 
                ? 'bg-purple-900/50 text-purple-300 cursor-wait' 
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-900/20'}
            `}
          >
            {isHintLoading ? (
              <>
                 <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Thinking...
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                AI Hint
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
