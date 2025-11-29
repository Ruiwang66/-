import React from 'react';
import { Pokemon } from '../types';

interface LevelUpModalProps {
  oldStats: Pokemon;
  newStats: Pokemon;
  onClose: () => void;
}

const LevelUpModal: React.FC<LevelUpModalProps> = ({ oldStats, newStats, onClose }) => {
  const stats = [
    { label: '等级 (Level)', old: oldStats.level, new: newStats.level },
    { label: 'HP', old: oldStats.maxHp, new: newStats.maxHp },
    { label: '攻击 (Attack)', old: oldStats.attack, new: newStats.attack },
    { label: '防御 (Defense)', old: oldStats.defense, new: newStats.defense },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-gray-900 border-4 border-yellow-400 rounded-3xl p-8 max-w-md w-full text-center relative overflow-hidden shadow-[0_0_50px_rgba(250,204,21,0.5)]" onClick={e => e.stopPropagation()}>
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-yellow-900/50 via-gray-900 to-black z-0"></div>
             
             {/* Spinning Light Effect */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-r from-transparent via-yellow-500/10 to-transparent rotate-45 animate-spin-slow pointer-events-none"></div>

             <div className="relative z-10">
                 <h2 className="text-4xl font-gaming text-yellow-400 mb-2 drop-shadow-lg animate-pulse">LEVEL UP!</h2>
                 <p className="text-gray-300 mb-6">恭喜！你的宝可梦变强了！</p>
                 
                 <div className="flex justify-center mb-6">
                    <img src={newStats.spriteFront} className="w-32 h-32 pixelated animate-bounce" alt="Pokemon" />
                 </div>

                 <div className="space-y-2 bg-gray-800/50 p-4 rounded-xl border border-gray-700">
                    {stats.map((s) => {
                        const diff = s.new - s.old;
                        return (
                            <div key={s.label} className="flex justify-between items-center text-sm">
                                <span className="text-gray-400">{s.label}</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-gray-500">{s.old}</span>
                                    <span className="text-gray-600">→</span>
                                    <span className="text-white font-bold text-lg">{s.new}</span>
                                    {diff > 0 && <span className="text-green-400 text-xs font-bold">(+{diff})</span>}
                                </div>
                            </div>
                        )
                    })}
                 </div>

                 <button onClick={onClose} className="mt-8 px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-black font-bold rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95">
                    太棒了！(Continue)
                 </button>
             </div>
        </div>
    </div>
  );
};

export default LevelUpModal;