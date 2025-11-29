import React from 'react';

interface HealthBarProps {
  current: number;
  max: number;
  label: string;
}

const HealthBar: React.FC<HealthBarProps> = ({ current, max, label }) => {
  const percentage = Math.max(0, Math.min(100, (current / max) * 100));
  
  let colorClass = 'bg-green-500';
  if (percentage < 50) colorClass = 'bg-yellow-500';
  if (percentage < 20) colorClass = 'bg-red-600';

  return (
    <div className="w-full max-w-xs bg-gray-800 rounded-lg p-3 border-2 border-gray-600 shadow-lg">
      <div className="flex justify-between mb-1 text-sm font-bold tracking-wide">
        <span className="uppercase">{label}</span>
        <span>{Math.max(0, current)}/{max} HP</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-4 border border-gray-600 overflow-hidden">
        <div 
          className={`h-full rounded-full hp-transition ${colorClass}`} 
          style={{ width: `${percentage}%` }}
        ></div>
      </div>
    </div>
  );
};

export default HealthBar;