import React, { useState } from 'react';
import { OPPONENT_POOL, TYPE_CONFIG, getFrontSprite, GAME_TYPE_CHART } from '../constants';
import { Pokemon, ElementType, EvolutionStage } from '../types';

interface PokedexProps {
  onBack: () => void;
}

const EvolutionNode: React.FC<{ stage: EvolutionStage, currentId: number }> = ({ stage, currentId }) => {
  const isCurrent = stage.speciesId === currentId;
  
  return (
    <div className="flex flex-col md:flex-row items-center">
      <div className={`flex flex-col items-center p-2 rounded-lg transition-all ${isCurrent ? 'bg-white/10 border border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)] scale-110' : 'opacity-70 hover:opacity-100'}`}>
        <img 
          src={getFrontSprite(stage.speciesId)} 
          alt={stage.name} 
          className="w-16 h-16 md:w-20 md:h-20 object-contain pixelated" 
        />
        <span className={`text-xs mt-1 font-bold ${isCurrent ? 'text-yellow-300' : 'text-gray-400'}`}>
          {stage.name}
        </span>
      </div>
      
      {stage.evolvesTo && stage.evolvesTo.length > 0 && (
        <div className="flex flex-col md:flex-row items-center gap-4 md:gap-0 mt-4 md:mt-0">
           {stage.evolvesTo.map((nextStage) => (
             <div key={nextStage.speciesId} className="flex flex-col md:flex-row items-center">
               <div className="flex flex-col items-center justify-center mx-2 text-gray-500">
                  <span className="text-xl md:rotate-0 rotate-90">➔</span>
                  {nextStage.trigger && <span className="text-[10px] uppercase font-mono bg-black/40 px-1 rounded whitespace-nowrap">{nextStage.trigger}</span>}
               </div>
               <EvolutionNode stage={nextStage} currentId={currentId} />
             </div>
           ))}
        </div>
      )}
    </div>
  );
};

const TypeMatchup: React.FC<{ type: ElementType }> = ({ type }) => {
  // Find what this type is weak to (Attacker -> This Type > 1)
  const weaknesses: string[] = [];
  const resistances: string[] = [];

  Object.entries(GAME_TYPE_CHART).forEach(([attackerType, multiplierMap]) => {
     const mult = multiplierMap[type] ?? 1;
     if (mult > 1) weaknesses.push(attackerType);
     if (mult < 1) resistances.push(attackerType);
  });

  return (
    <div>
        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-3 border-b border-gray-700 pb-1">属性相性 (Matchup)</h3>
        <div className="grid grid-cols-2 gap-4">
            <div>
               <div className="text-xs text-red-400 font-bold mb-2">弱点 (Weak To):</div>
               <div className="flex flex-wrap gap-2">
                  {weaknesses.length > 0 ? weaknesses.map(t => (
                    <span key={t} className={`text-[10px] px-2 py-0.5 rounded text-white ${TYPE_CONFIG[t].bg}`}>
                       {TYPE_CONFIG[t].label}
                    </span>
                  )) : <span className="text-xs text-gray-600">无</span>}
               </div>
            </div>
            <div>
               <div className="text-xs text-green-400 font-bold mb-2">抗性 (Resistant To):</div>
               <div className="flex flex-wrap gap-2">
                  {resistances.length > 0 ? resistances.map(t => (
                    <span key={t} className={`text-[10px] px-2 py-0.5 rounded text-white ${TYPE_CONFIG[t].bg}`}>
                       {TYPE_CONFIG[t].label}
                    </span>
                  )) : <span className="text-xs text-gray-600">无</span>}
               </div>
            </div>
        </div>
    </div>
  );
};

const Pokedex: React.FC<PokedexProps> = ({ onBack }) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // Deduplicate and sort Pokemon by ID
  const allPokemon = Array.from(new Map(OPPONENT_POOL.map(p => [p.id, p])).values())
    .sort((a, b) => a.id - b.id);

  const selectedPokemon = selectedId ? allPokemon.find(p => p.id === selectedId) : null;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8 font-sans relative overflow-hidden flex flex-col">
       {/* Background elements */}
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-red-900/30 via-gray-900 to-black z-0 pointer-events-none"></div>
       <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 z-0 mix-blend-overlay"></div>

       <div className="relative z-10 w-full max-w-6xl mx-auto flex-grow flex flex-col">
         {/* Header */}
         <div className="flex justify-between items-center mb-8 border-b border-gray-700 pb-4">
           <div className="flex items-center gap-4">
             <div className="relative">
                <div className="w-12 h-12 rounded-full bg-blue-500 border-4 border-gray-200 shadow-[0_0_20px_rgba(59,130,246,0.8)] animate-pulse relative z-10">
                    <div className="absolute top-2 left-2 w-3 h-3 bg-white rounded-full opacity-60"></div>
                </div>
                <div className="absolute top-0 -right-4 flex gap-1">
                    <div className="w-3 h-3 rounded-full bg-red-500 border border-black"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400 border border-black"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500 border border-black"></div>
                </div>
             </div>
             <h1 className="text-3xl md:text-5xl font-gaming tracking-widest text-white drop-shadow-md ml-2">
                 图鉴 <span className="text-gray-500 text-2xl font-sans font-bold">POKÉDEX</span>
             </h1>
           </div>
           <button 
             onClick={onBack} 
             className="px-6 py-2 bg-gray-800 hover:bg-gray-700 hover:text-yellow-400 rounded-lg transition-all border border-gray-600 shadow-lg flex items-center gap-2 font-bold"
           >
             <span className="text-xl">↩</span> 返回 (Back)
           </button>
         </div>

         {/* Grid */}
         <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 overflow-y-auto pb-8 custom-scrollbar">
           {allPokemon.map(p => {
             const typeConfig = TYPE_CONFIG[p.type] || TYPE_CONFIG[ElementType.Normal];
             return (
               <button 
                 key={p.id}
                 onClick={() => setSelectedId(p.id)}
                 className="group relative bg-gray-800/60 backdrop-blur border border-gray-700 rounded-xl p-3 flex flex-col items-center hover:bg-gray-700 hover:border-blue-400 hover:-translate-y-1 transition-all duration-300"
               >
                 <span className="self-start text-xs text-gray-500 font-mono font-bold">#{String(p.id).padStart(3, '0')}</span>
                 
                 <div className="relative w-24 h-24 my-2">
                    <div className={`absolute inset-0 bg-gradient-to-tr ${p.color} opacity-0 group-hover:opacity-20 rounded-full blur-xl transition-opacity`}></div>
                    <img src={p.spriteFront} alt={p.name} className="w-full h-full object-contain pixelated group-hover:scale-110 transition-transform duration-300" />
                 </div>
                 
                 <div className="mt-auto w-full text-center">
                    <div className="text-sm font-bold text-gray-200 mb-1">{p.name.split(' ')[0]}</div>
                    <div className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full inline-block ${typeConfig.bg} ${typeConfig.text} bg-opacity-80`}>
                        {typeConfig.label}
                    </div>
                 </div>
               </button>
             );
           })}
         </div>
       </div>

       {/* Detail Modal */}
       {selectedPokemon && (
         <div 
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in" 
            onClick={() => setSelectedId(null)}
         >
           <div 
             className="bg-gray-900 rounded-2xl w-full max-w-4xl overflow-hidden border-2 border-gray-600 shadow-2xl relative flex flex-col md:flex-row max-h-[90vh]" 
             onClick={e => e.stopPropagation()}
           >
             <button 
                onClick={() => setSelectedId(null)}
                className="absolute top-4 right-4 z-20 text-gray-400 hover:text-white bg-black/50 rounded-full w-8 h-8 flex items-center justify-center transition-colors"
             >
                ✕
             </button>

             {/* Left Column: Visuals */}
             <div className={`w-full md:w-1/3 ${selectedPokemon.color} relative p-6 flex flex-col items-center justify-center overflow-hidden min-h-[300px]`}>
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-white/20 rounded-full blur-3xl"></div>
                
                <h2 className="relative z-10 text-6xl text-white/20 font-black italic absolute top-4 left-4">
                    #{String(selectedPokemon.id).padStart(3, '0')}
                </h2>
                
                {/* Sprites Container */}
                <div className="relative z-10 flex gap-2 items-end justify-center animate-float">
                  <div className="flex flex-col items-center">
                     <span className="text-[10px] uppercase font-bold text-white/50 mb-1 tracking-widest">Front</span>
                     <img 
                        src={selectedPokemon.spriteFront} 
                        alt="Front"
                        className="w-32 h-32 md:w-40 md:h-40 object-contain pixelated drop-shadow-2xl"
                    />
                  </div>
                  <div className="flex flex-col items-center">
                     <span className="text-[10px] uppercase font-bold text-white/50 mb-1 tracking-widest">Back</span>
                     <img 
                        src={selectedPokemon.spriteBack} 
                        alt="Back"
                        className="w-24 h-24 md:w-32 md:h-32 object-contain pixelated drop-shadow-xl opacity-90"
                    />
                  </div>
                </div>
                
                <div className="relative z-10 mt-6 flex gap-2">
                    <div className={`px-4 py-1.5 rounded-full font-bold shadow-lg border border-white/20 flex items-center gap-2 bg-black/30 text-white`}>
                        {TYPE_CONFIG[selectedPokemon.type].icon} {TYPE_CONFIG[selectedPokemon.type].label}
                    </div>
                </div>
             </div>

             {/* Right Column: Stats & Data */}
             <div className="w-full md:w-2/3 p-6 md:p-8 bg-gray-800 text-white overflow-y-auto custom-scrollbar">
                <h2 className="text-3xl font-bold mb-1">{selectedPokemon.name.split(' ')[0]}</h2>
                <p className="text-gray-400 text-sm mb-6 font-mono">{selectedPokemon.name.split(' ')[1]?.replace(/[()]/g, '')}</p>

                <div className="space-y-8">
                    {/* Base Stats */}
                    <div>
                        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-3 border-b border-gray-700 pb-1">基础属性 (Base Stats)</h3>
                        <div className="space-y-3">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span>HP (生命值)</span>
                                    <span className="font-bold">{selectedPokemon.maxHp}</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${(selectedPokemon.maxHp / 200) * 100}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Type Matchup - NEW */}
                    <TypeMatchup type={selectedPokemon.type} />

                    {/* Evolution Chain */}
                    {selectedPokemon.evolutionChain && (
                      <div>
                          <h3 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-3 border-b border-gray-700 pb-1">进化路线 (Evolution)</h3>
                          <div className="bg-gray-900/50 rounded-lg p-4 flex justify-center overflow-x-auto">
                              <EvolutionNode stage={selectedPokemon.evolutionChain} currentId={selectedPokemon.id} />
                          </div>
                      </div>
                    )}

                    {/* Moveset */}
                    <div>
                        <h3 className="text-sm uppercase tracking-wider text-gray-500 font-bold mb-3 border-b border-gray-700 pb-1">招式列表 (Moveset)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {selectedPokemon.moves.map((move, idx) => {
                                const moveConfig = TYPE_CONFIG[move.type] || TYPE_CONFIG[ElementType.Normal];
                                return (
                                    <div key={idx} className="bg-gray-700/50 rounded-lg p-3 border border-gray-600 flex items-center justify-between group hover:border-gray-500 transition-colors">
                                        <div>
                                            <div className="font-bold text-sm">{move.name.split(' ')[0]}</div>
                                            <div className="text-[10px] text-gray-400">{move.name.split(' ')[1]?.replace(/[()]/g, '')}</div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded ${moveConfig.bg} ${moveConfig.text} font-bold`}>
                                                {moveConfig.label}
                                            </span>
                                            <span className="text-xs font-mono text-gray-300">Pow: {move.power > 0 ? move.power : '-'}</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </div>
             </div>
           </div>
         </div>
       )}
    </div>
  );
};

export default Pokedex;