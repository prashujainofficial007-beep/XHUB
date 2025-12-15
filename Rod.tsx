import React from 'react';
import { RodId, Disk as DiskType } from '../types';
import { Disk } from './Disk';

interface RodProps {
  id: RodId;
  disks: DiskType[];
  totalDisks: number;
  isSelected: boolean;
  onRodClick: (id: RodId) => void;
  isValidTarget: boolean; // Used for hover effects if dragging or selected
}

export const Rod: React.FC<RodProps> = ({ id, disks, totalDisks, isSelected, onRodClick, isValidTarget }) => {
  return (
    <div 
      className={`
        flex flex-col items-center justify-end relative
        h-64 sm:h-80 w-full sm:w-1/3 p-2
        cursor-pointer group
      `}
      onClick={() => onRodClick(id)}
    >
      {/* The Stick */}
      <div className={`
        absolute bottom-0 w-2 sm:w-4 h-full rounded-t-lg transition-colors duration-300
        ${isSelected ? 'bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.5)]' : 'bg-slate-700'}
        ${isValidTarget && !isSelected ? 'bg-emerald-500/50' : ''}
        group-hover:bg-slate-600
      `}></div>

      {/* Base of the rod */}
      <div className={`
        absolute bottom-0 w-full h-4 rounded-md transition-colors duration-300
        ${isSelected ? 'bg-indigo-500' : 'bg-slate-800'}
      `}></div>

      {/* Disks Container - Must be above rod background but allow clicks to bubble if needed */}
      <div className="flex flex-col-reverse w-full z-10 mb-4 items-center justify-start h-full pb-0">
         {disks.map((disk, index) => {
           const isTop = index === disks.length - 1;
           const isDiskSelected = isSelected && isTop;
           return (
             <Disk 
                key={disk.id} 
                disk={disk} 
                totalDisks={totalDisks} 
                isTop={isTop}
                isSelected={isDiskSelected}
             />
           );
         })}
      </div>
      
      {/* Hover Overlay indicating interactivity */}
      <div className="absolute inset-0 bg-transparent hover:bg-white/5 rounded-lg transition-colors pointer-events-none"></div>
      
      <div className="absolute -bottom-8 text-slate-400 font-semibold text-sm">
        Rod {id + 1}
      </div>
    </div>
  );
};
