import React from 'react';
import { ElementType } from '../types';
import { TYPE_CONFIG } from '../constants';

interface HealthBarProps {
  current: number;
  max: number;
  label: string;
  type?: ElementType;
}

const HealthBar: React.FC<HealthBarProps> = ({ current, max, label, type }) => {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  
  let colorClass = 'bg-green-500';
  if (percentage < 50) colorClass = 'bg-yellow-500';
  if (percentage < 20) colorClass = 'bg-red-600';

  const typeConfig = type ? TYPE_CONFIG[type] : null;

  return (
    <div className="w-full max-w-xs bg-gray-800 rounded-lg p-3 border-2 border-gray-600 shadow-lg relative">
      <div className="flex justify-between items-center mb-1 text-sm font-bold tracking-wide text-white">
        <div className="flex items-center gap-2 overflow-hidden">
          {typeConfig && (
            <div 
              className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center border border-gray-400 shadow-sm text-xs ${typeConfig.bg}`}
              title={typeConfig.label}
            >
              {typeConfig.icon}
            </div>
          )}
          <span className="uppercase text-shadow-sm truncate">{label}</span>
        </div>
        <span className="text-xs text-gray-400 ml-2 flex-shrink-0">{Math.max(0, current)}/{max}</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-4 border border-gray-600 overflow-hidden relative">
        <div 
          className={`h-full rounded-full hp-transition ${colorClass}`} 
          style={{ width: `${percentage}%` }}
        ></div>
        {/* Shine effect on bar */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-white opacity-20 rounded-t-full pointer-events-none"></div>
      </div>
    </div>
  );
};

export default HealthBar;