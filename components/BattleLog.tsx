import React, { useEffect, useRef } from 'react';

interface BattleLogProps {
  logs: string[];
}

const BattleLog: React.FC<BattleLogProps> = ({ logs }) => {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-gray-900 border-4 border-double border-gray-600 rounded-lg p-4 h-48 overflow-y-auto shadow-inner font-mono text-sm md:text-base leading-relaxed opacity-90">
      {logs.length === 0 && <div className="text-gray-500 italic">战斗即将开始...</div>}
      {logs.map((log, index) => (
        <div key={index} className="mb-2 border-b border-gray-800 pb-1 last:border-0 animate-pulse">
          <span className="text-yellow-400 mr-2">➤</span>
          {log}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
};

export default BattleLog;