import React from 'react';
import { Disk as DiskType } from '../types';

interface DiskProps {
  disk: DiskType;
  totalDisks: number;
  isTop: boolean;
  isSelected: boolean;
}

export const Disk: React.FC<DiskProps> = ({ disk, totalDisks, isTop, isSelected }) => {
  // Calculate width percentage based on disk size and total disks
  // Smallest disk should be visible (~20%), Largest (~100% of rod width container)
  const widthPercentage = 20 + ((disk.size / totalDisks) * 80);
  
  return (
    <div
      className={`
        h-6 sm:h-8 rounded-md mx-auto shadow-md transition-all duration-300 ease-in-out relative
        ${isSelected ? 'translate-y-[-16px] shadow-lg ring-2 ring-white ring-opacity-60' : ''}
      `}
      style={{
        width: `${widthPercentage}%`,
        backgroundColor: disk.color,
        marginBottom: '2px',
        zIndex: isSelected ? 50 : 10
      }}
    >
      {/* Glossy overlay effect */}
      <div className="absolute inset-0 bg-white opacity-20 rounded-md pointer-events-none"></div>
    </div>
  );
};
