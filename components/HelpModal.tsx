import React from 'react';
import { TYPE_CONFIG, GAME_TYPE_CHART } from '../constants';
import { ElementType } from '../types';

interface HelpModalProps {
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  const types = Object.values(ElementType);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-gray-900 w-full max-w-4xl max-h-[90vh] rounded-2xl border-2 border-gray-600 shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gray-800 p-4 border-b border-gray-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-yellow-400">❓</span> 游戏指南 (Game Guide)
          </h2>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-gray-700 text-gray-300 hover:bg-red-500 hover:text-white transition-colors flex items-center justify-center font-bold"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto custom-scrollbar p-6 space-y-8 text-gray-200">
          
          {/* Section 1: Rules */}
          <section>
            <h3 className="text-xl font-bold text-yellow-400 mb-4 border-b border-gray-700 pb-2">📜 游戏规则 (Rules)</h3>
            <ul className="space-y-3 text-sm md:text-base">
              <li className="flex items-start gap-3">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5">1</span>
                <span>
                  <strong className="text-white">回合制战斗：</strong> 速度较快的宝可梦通常先手。利用属性克制可以造成巨额伤害。
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5">2</span>
                <span>
                  <strong className="text-white">属性克制：</strong> 攻击方的招式属性如果克制防守方，伤害 <strong className="text-green-400">x2</strong>；如果被抵抗，伤害 <strong className="text-red-400">x0.5</strong>。
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5">3</span>
                <span>
                  <strong className="text-white">养成系统：</strong> 战斗胜利可获得 <span className="text-yellow-400">金币</span> 和 <span className="text-blue-300">经验值</span>。升级会提升 HP、攻击和防御。
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex-shrink-0 flex items-center justify-center text-xs font-bold mt-0.5">4</span>
                <span>
                  <strong className="text-white">宝可梦中心：</strong> 可以在这里恢复体力、付费进行特训（快速升级）或学习新的强力招式。
                </span>
              </li>
            </ul>
          </section>

          {/* Section 2: Type Chart */}
          <section>
            <h3 className="text-xl font-bold text-yellow-400 mb-4 border-b border-gray-700 pb-2">⚔️ 属性克制表 (Type Chart)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {types.map(attackerType => {
                const config = TYPE_CONFIG[attackerType];
                
                // Calculate relationships
                const strongAgainst: string[] = [];
                const weakAgainst: string[] = [];

                Object.entries(GAME_TYPE_CHART[attackerType] || {}).forEach(([targetType, multiplier]) => {
                  if (multiplier > 1) strongAgainst.push(targetType);
                  if (multiplier < 1) weakAgainst.push(targetType);
                });

                return (
                  <div key={attackerType} className="bg-gray-800 rounded-xl p-3 border border-gray-700 flex flex-col gap-2">
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${config.bg} text-white shadow-md`}>
                        {config.icon}
                      </div>
                      <span className="font-bold text-lg">{config.label}</span>
                      <span className="text-xs text-gray-500 uppercase ml-auto">作为攻击方 (Attacker)</span>
                    </div>

                    {/* Strong Vs */}
                    <div className="flex items-center gap-2 bg-black/20 p-2 rounded">
                      <span className="text-xs font-bold text-green-400 w-16">克制 (x2):</span>
                      <div className="flex flex-wrap gap-1">
                        {strongAgainst.length > 0 ? (
                          strongAgainst.map(t => (
                            <span key={t} className={`text-[10px] px-1.5 py-0.5 rounded text-white ${TYPE_CONFIG[t].bg}`}>
                              {TYPE_CONFIG[t].label}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-600 text-xs">-</span>
                        )}
                      </div>
                    </div>

                    {/* Weak Vs */}
                    <div className="flex items-center gap-2 bg-black/20 p-2 rounded">
                      <span className="text-xs font-bold text-red-400 w-16">微弱 (x0.5):</span>
                      <div className="flex flex-wrap gap-1">
                        {weakAgainst.length > 0 ? (
                          weakAgainst.map(t => (
                            <span key={t} className={`text-[10px] px-1.5 py-0.5 rounded text-white ${TYPE_CONFIG[t].bg}`}>
                              {TYPE_CONFIG[t].label}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-600 text-xs">-</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

        </div>
        
        {/* Footer */}
        <div className="bg-gray-800 p-4 border-t border-gray-700 text-center text-xs text-gray-500">
          Tip: 在战斗中，技能按钮上也会显示克制提示。
        </div>
      </div>
    </div>
  );
};

export default HelpModal;