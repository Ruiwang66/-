import React, { useState } from 'react';
import { Pokemon, ElementType, Move, EvolutionStage } from '../types';
import { TYPE_CONFIG, MASTER_MOVE_POOL, getFrontSprite, getBackSprite, OPPONENT_POOL } from '../constants';
import { audioService } from '../services/audioService';

interface PokemonCenterProps {
  roster: Pokemon[];
  coins: number;
  onUpdatePokemon: (updatedPokemon: Pokemon, cost: number, originalId?: number) => void;
  onBack: () => void;
}

type Tab = 'status' | 'moves';

const PokemonCenter: React.FC<PokemonCenterProps> = ({ roster, coins, onUpdatePokemon, onBack }) => {
  const [selectedId, setSelectedId] = useState<number | null>(roster[0]?.id || null);
  const [activeTab, setActiveTab] = useState<Tab>('status');
  const [message, setMessage] = useState<string>('欢迎来到宝可梦中心！');
  const [selectedMoveSlot, setSelectedMoveSlot] = useState<number | null>(null);

  const selectedPokemon = roster.find(p => p.id === selectedId);

  // --- HELPER: FIND NEXT EVOLUTION ---
  // Recursively finds the node in the evolution chain that matches current pokemon,
  // then returns its "evolvesTo" target.
  const findNextEvolution = (chain: EvolutionStage, currentId: number): EvolutionStage | null => {
     if (chain.speciesId === currentId) {
        return chain.evolvesTo && chain.evolvesTo.length > 0 ? chain.evolvesTo[0] : null;
     }
     if (chain.evolvesTo) {
        for (const next of chain.evolvesTo) {
           const found = findNextEvolution(next, currentId);
           if (found) return found;
        }
     }
     return null;
  };

  const nextEvolution = selectedPokemon && selectedPokemon.evolutionChain 
     ? findNextEvolution(selectedPokemon.evolutionChain, selectedPokemon.id) 
     : null;

  // Parse Trigger string (e.g., "Lv. 16") => 16
  const getRequiredLevel = (trigger?: string): number | null => {
     if (!trigger) return null;
     const match = trigger.match(/Lv\.\s*(\d+)/);
     return match ? parseInt(match[1]) : null;
  };
  
  const requiredLevel = nextEvolution ? getRequiredLevel(nextEvolution.trigger) : null;
  const canEvolve = selectedPokemon && requiredLevel && selectedPokemon.level >= requiredLevel;

  // --- LOGIC: EVOLVE ---
  const handleEvolve = () => {
    if (!selectedPokemon || !nextEvolution) return;

    // Construct the new pokemon object
    // Try to find the evolved form in our existing pools to get proper stats/types
    // If not found, we construct a stronger version manually
    const template = OPPONENT_POOL.find(p => p.id === nextEvolution.speciesId);
    
    // Base stats boost for evolution
    const hpBoost = 30;
    const atkBoost = 15;
    const defBoost = 15;

    const evolvedPokemon: Pokemon = {
       ...selectedPokemon,
       id: nextEvolution.speciesId,
       name: nextEvolution.name, // Usually just name, but if we had full names in chain...
       spriteFront: getFrontSprite(nextEvolution.speciesId),
       spriteBack: getBackSprite(nextEvolution.speciesId),
       // If we found a template, use its type/color, otherwise keep current (or guess)
       type: template ? template.type : selectedPokemon.type,
       color: template ? template.color : selectedPokemon.color,
       
       // Stats Increase
       maxHp: selectedPokemon.maxHp + hpBoost,
       currentHp: selectedPokemon.maxHp + hpBoost, // Full heal on evolve
       attack: selectedPokemon.attack + atkBoost,
       defense: selectedPokemon.defense + defBoost,
       
       // Keep moves, XP, Level, EvolutionChain
    };

    // If template exists, maybe learn a new move from it? 
    // For simplicity, we just keep old moves but boost stats.

    setMessage(`光芒闪耀... ${selectedPokemon.name.split(' ')[0]} 进化成了 ${nextEvolution.name}！`);
    audioService.playVictorySound();
    
    // Pass originalId so App knows who to replace
    onUpdatePokemon(evolvedPokemon, 0, selectedPokemon.id);
    
    // Update local selection to new ID
    setSelectedId(evolvedPokemon.id);
  };

  // --- LOGIC: HEAL ---
  const playChime = () => {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      gain.gain.value = 0.1;
      gain.gain.linearRampToValueAtTime(0, now + i * 0.15 + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 0.3);
    });
    setMessage('你的宝可梦恢复精神了！');
    
    // Also visually heal current
    if (selectedPokemon && selectedPokemon.currentHp < selectedPokemon.maxHp) {
      onUpdatePokemon({ ...selectedPokemon, currentHp: selectedPokemon.maxHp }, 0, selectedPokemon.id);
    }
  };

  // --- LOGIC: XP TRAIN ---
  const handleTrainXP = () => {
    if (!selectedPokemon) return;
    const cost = 100;
    if (coins < cost) {
      setMessage('金币不足！需要 100 金币。');
      return;
    }

    let newXp = selectedPokemon.xp + 50;
    let newLevel = selectedPokemon.level;
    let newMaxHp = selectedPokemon.maxHp;
    let newAttack = selectedPokemon.attack;
    let newDefense = selectedPokemon.defense;
    let newToNextLevel = selectedPokemon.toNextLevel;
    let leveledUp = false;

    if (newXp >= selectedPokemon.toNextLevel) {
      newLevel += 1;
      newXp = newXp - selectedPokemon.toNextLevel;
      newToNextLevel = Math.floor(newToNextLevel * 1.2);
      newMaxHp += 10;
      newAttack += 2;
      newDefense += 2;
      leveledUp = true;
      setMessage(`升级了！升到了 Lv.${newLevel}！`);
      audioService.playVictorySound();
    } else {
      setMessage(`获得了 50 点经验值。`);
      audioService.playAttackSound();
    }

    onUpdatePokemon({
      ...selectedPokemon,
      level: newLevel,
      xp: newXp,
      toNextLevel: newToNextLevel,
      maxHp: newMaxHp,
      currentHp: newMaxHp, // Full heal
      attack: newAttack,
      defense: newDefense
    }, cost, selectedPokemon.id);
  };

  // --- LOGIC: LEARN MOVE ---
  const handleLearnMove = (newMove: Move) => {
    if (!selectedPokemon || selectedMoveSlot === null) return;
    const cost = 200;
    
    if (coins < cost) {
       setMessage("金币不足！需要 200 金币。");
       return;
    }

    // Check if already known
    if (selectedPokemon.moves.some(m => m.name === newMove.name)) {
       setMessage("它已经学会这个招式了！");
       return;
    }

    // Clone moves array
    const newMoves = [...selectedPokemon.moves];
    const oldMoveName = newMoves[selectedMoveSlot].name.split(' ')[0];
    newMoves[selectedMoveSlot] = newMove;

    onUpdatePokemon({
       ...selectedPokemon,
       moves: newMoves
    }, cost, selectedPokemon.id);

    setMessage(`忘记了 ${oldMoveName}，学会了 ${newMove.name.split(' ')[0]}！`);
    audioService.playVictorySound();
    setSelectedMoveSlot(null);
  };

  // --- HELPER: GET AVAILABLE MOVES ---
  const getLearnableMoves = (p: Pokemon): Move[] => {
     // Combine moves of the pokemon's specific type AND Normal type moves
     const typeMoves = MASTER_MOVE_POOL[p.type] || [];
     const normalMoves = MASTER_MOVE_POOL[ElementType.Normal] || [];
     
     // Deduplicate based on name
     const combined = [...typeMoves, ...normalMoves];
     const unique = Array.from(new Map(combined.map(m => [m.name, m])).values());
     
     return unique;
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800 font-sans relative overflow-hidden flex flex-col">
       {/* Background */}
       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-pink-50 via-gray-100 to-gray-200 z-0"></div>
       <div className="absolute top-0 w-full h-4 bg-red-500 z-20 shadow-md"></div>
       
       <div className="relative z-10 container mx-auto px-4 py-6 flex-grow flex flex-col max-w-6xl h-screen md:h-auto">
         
         {/* Top Bar */}
         <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-3 bg-white px-6 py-2 rounded-full shadow-lg border-2 border-red-500">
               <div className="bg-red-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 border-white">P</div>
               <h1 className="text-xl font-bold text-red-500 tracking-wider">宝可梦中心</h1>
            </div>
            
            <div className="flex items-center gap-4">
               <div className="bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full font-bold shadow-md flex items-center gap-2 border border-yellow-200">
                 <span>💰</span>
                 <span>{coins} G</span>
               </div>
               <button onClick={onBack} className="bg-gray-800 text-white px-4 py-2 rounded-full font-bold shadow hover:bg-gray-700 transition-colors">
                 退出
               </button>
            </div>
         </div>

         {/* Main Content Grid */}
         <div className="flex-grow grid grid-cols-1 md:grid-cols-12 gap-6 overflow-hidden">
            
            {/* LEFT: Roster Sidebar (3 Cols) */}
            <div className="md:col-span-3 bg-white/70 backdrop-blur rounded-2xl p-4 shadow-xl border border-white flex flex-col overflow-hidden">
               <h2 className="text-gray-400 font-bold uppercase text-xs mb-4 tracking-widest">我的伙伴 (My Team)</h2>
               <div className="space-y-2 overflow-y-auto custom-scrollbar flex-grow pr-2">
                 {roster.map(p => {
                    const active = p.id === selectedId;
                    return (
                       <button 
                         key={p.id}
                         onClick={() => { setSelectedId(p.id); setSelectedMoveSlot(null); setMessage(`查看 ${p.name.split(' ')[0]}...`); }}
                         className={`w-full flex items-center p-2 rounded-xl transition-all duration-200 border-2 ${active ? 'bg-white border-red-400 shadow-md transform scale-102' : 'border-transparent hover:bg-white/50'}`}
                       >
                          <div className={`w-10 h-10 rounded-full mr-3 flex items-center justify-center ${active ? 'bg-red-100' : 'bg-gray-100'}`}>
                              <img src={p.spriteFront} className="w-8 h-8 pixelated" alt={p.name} />
                          </div>
                          <div className="text-left flex-grow">
                             <div className={`font-bold text-sm leading-tight ${active ? 'text-red-500' : 'text-gray-700'}`}>{p.name.split(' ')[0]}</div>
                             <div className="text-xs text-gray-400">Lv.{p.level}</div>
                          </div>
                       </button>
                    )
                 })}
               </div>
            </div>

            {/* CENTER/RIGHT: Details & Actions (9 Cols) */}
            <div className="md:col-span-9 flex flex-col md:flex-row gap-6">
                
                {/* Center: Pokemon Visual & Stats */}
                <div className="flex-1 bg-white rounded-3xl shadow-2xl p-6 relative overflow-hidden flex flex-col">
                   {selectedPokemon ? (
                     <>
                        <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${selectedPokemon.color} opacity-10 rounded-bl-full pointer-events-none`}></div>
                        
                        {/* Header Info */}
                        <div className="flex justify-between items-start mb-4 z-10">
                           <div>
                              <h2 className="text-3xl font-black text-gray-800">{selectedPokemon.name.split(' ')[0]}</h2>
                              <div className="flex items-center gap-2 mt-1">
                                 <span className={`px-2 py-0.5 rounded text-xs font-bold text-white ${TYPE_CONFIG[selectedPokemon.type].bg}`}>
                                    {TYPE_CONFIG[selectedPokemon.type].label}
                                 </span>
                              </div>
                           </div>
                           <div className="text-right">
                              <div className="text-4xl font-mono font-bold text-gray-200">Lv.{selectedPokemon.level}</div>
                           </div>
                        </div>

                        {/* Sprite */}
                        <div className="flex-grow flex items-center justify-center relative my-4">
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-10"></div>
                            <img 
                                src={selectedPokemon.spriteFront} 
                                className="w-48 h-48 pixelated drop-shadow-2xl animate-float relative z-10" 
                                alt={selectedPokemon.name} 
                            />
                            <div className="w-32 h-4 bg-black/10 rounded-[100%] absolute bottom-4 blur-md"></div>
                        </div>

                        {/* Base Stats Panel */}
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                           <div className="flex justify-between text-xs font-bold text-gray-400 mb-2 uppercase">
                              <span>生命值</span>
                              <span>{selectedPokemon.currentHp} / {selectedPokemon.maxHp}</span>
                           </div>
                           <div className="w-full bg-gray-200 rounded-full h-2 mb-4 overflow-hidden">
                              <div className="bg-green-500 h-full transition-all duration-500" style={{ width: `${(selectedPokemon.currentHp / selectedPokemon.maxHp) * 100}%` }}></div>
                           </div>
                           
                           <div className="grid grid-cols-2 gap-4 text-center">
                              <div className="bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
                                 <div className="text-xs text-gray-400 font-bold uppercase">攻击力</div>
                                 <div className="text-xl font-bold text-gray-700">{selectedPokemon.attack}</div>
                              </div>
                              <div className="bg-white p-2 rounded-lg border border-gray-100 shadow-sm">
                                 <div className="text-xs text-gray-400 font-bold uppercase">防御力</div>
                                 <div className="text-xl font-bold text-gray-700">{selectedPokemon.defense}</div>
                              </div>
                           </div>
                        </div>
                     </>
                   ) : (
                     <div className="flex items-center justify-center h-full text-gray-300 font-bold text-xl">请选择宝可梦</div>
                   )}
                </div>

                {/* Right: Actions & Tabs */}
                <div className="flex-1 flex flex-col h-full bg-gray-800 text-white rounded-3xl shadow-2xl overflow-hidden">
                   {selectedPokemon && (
                     <>
                        {/* Tabs Header */}
                        <div className="flex border-b border-gray-700">
                           <button 
                             onClick={() => setActiveTab('status')}
                             className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${activeTab === 'status' ? 'bg-gray-700 text-white border-b-2 border-red-500' : 'text-gray-500 hover:text-gray-300'}`}
                           >
                             状态 & 进化
                           </button>
                           <button 
                             onClick={() => setActiveTab('moves')}
                             className={`flex-1 py-4 font-bold text-sm tracking-wide transition-colors ${activeTab === 'moves' ? 'bg-gray-700 text-white border-b-2 border-blue-500' : 'text-gray-500 hover:text-gray-300'}`}
                           >
                             招式学习
                           </button>
                        </div>

                        {/* Tab Content */}
                        <div className="flex-grow p-6 overflow-y-auto custom-scrollbar relative">
                           {/* Console Message */}
                           <div className="bg-black/30 border border-white/10 p-3 rounded-lg mb-6 font-mono text-green-400 text-xs min-h-[3rem] flex items-center">
                             &gt; {message}
                           </div>

                           {activeTab === 'status' && (
                              <div className="space-y-6">
                                 {/* Heal Section */}
                                 <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                    <div className="flex justify-between items-center mb-3">
                                       <h3 className="font-bold text-pink-300">全员恢复</h3>
                                       <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">免费</span>
                                    </div>
                                    <button onClick={playChime} className="w-full py-3 bg-pink-600 hover:bg-pink-500 rounded-lg font-bold shadow-lg transition-transform active:scale-95">
                                       恢复状态
                                    </button>
                                 </div>

                                 {/* Train Section */}
                                 <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                    <div className="flex justify-between items-center mb-3">
                                       <h3 className="font-bold text-blue-300">战斗特训</h3>
                                       <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded">100 G</span>
                                    </div>
                                    <div className="mb-3">
                                       <div className="flex justify-between text-xs text-gray-400 mb-1">
                                          <span>经验值进度</span>
                                          <span>{selectedPokemon.xp} / {selectedPokemon.toNextLevel}</span>
                                       </div>
                                       <div className="w-full bg-black/40 rounded-full h-2">
                                          <div className="bg-blue-500 h-full rounded-full transition-all" style={{ width: `${(selectedPokemon.xp / selectedPokemon.toNextLevel) * 100}%` }}></div>
                                       </div>
                                    </div>
                                    <button onClick={handleTrainXP} className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-bold shadow-lg transition-transform active:scale-95">
                                       强化特训 (+50 经验)
                                    </button>
                                 </div>

                                 {/* Evolution Section */}
                                 {nextEvolution ? (
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                                       <div className="flex justify-between items-center mb-3">
                                          <h3 className="font-bold text-yellow-300">进化 (Evolution)</h3>
                                          <div className="text-xs text-gray-400 font-mono">
                                             Target: {nextEvolution.name}
                                          </div>
                                       </div>
                                       
                                       <div className="flex items-center gap-4 mb-3">
                                          <div className="w-12 h-12 bg-black/40 rounded-full flex items-center justify-center border border-gray-600">
                                             <img src={getFrontSprite(nextEvolution.speciesId)} alt="Next" className="w-10 h-10 pixelated opacity-50 grayscale" />
                                          </div>
                                          <div className="flex-grow">
                                             <div className="flex justify-between text-xs text-gray-400 mb-1">
                                                <span>等级要求</span>
                                                <span className={canEvolve ? "text-green-400 font-bold" : "text-red-400"}>
                                                   Lv.{selectedPokemon.level} / {requiredLevel ? `Lv.${requiredLevel}` : nextEvolution.trigger}
                                                </span>
                                             </div>
                                             {requiredLevel && (
                                                <div className="w-full bg-black/40 rounded-full h-2">
                                                   <div 
                                                      className={`h-full rounded-full transition-all ${canEvolve ? 'bg-green-500 animate-pulse' : 'bg-red-500/50'}`} 
                                                      style={{ width: `${Math.min(100, (selectedPokemon.level / requiredLevel) * 100)}%` }}
                                                   ></div>
                                                </div>
                                             )}
                                          </div>
                                       </div>

                                       <button 
                                          onClick={handleEvolve} 
                                          disabled={!canEvolve}
                                          className={`w-full py-3 rounded-lg font-bold shadow-lg transition-all 
                                             ${canEvolve 
                                                ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-black transform hover:scale-105' 
                                                : 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-50'
                                             }`}
                                       >
                                          {canEvolve ? '✨ 立即进化! (Evolve)' : '等级不足'}
                                       </button>
                                    </div>
                                 ) : (
                                    <div className="bg-white/5 rounded-xl p-4 border border-white/10 text-center text-gray-500 text-sm italic">
                                       此宝可梦已达最终形态
                                    </div>
                                 )}
                              </div>
                           )}

                           {activeTab === 'moves' && (
                              <div className="space-y-4">
                                 <p className="text-xs text-gray-400 mb-2">点击一个招式槽位进行修改:</p>
                                 
                                 {/* Current Moves Grid */}
                                 <div className="grid grid-cols-2 gap-2 mb-6">
                                    {selectedPokemon.moves.map((move, idx) => (
                                       <button 
                                          key={idx}
                                          onClick={() => {
                                             setSelectedMoveSlot(idx);
                                             setMessage("请从下方选择要学习的新招式...");
                                          }}
                                          className={`p-2 rounded border text-left transition-all ${selectedMoveSlot === idx ? 'bg-yellow-500/20 border-yellow-400 text-yellow-200' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                       >
                                          <div className="text-sm font-bold truncate">{move.name.split(' ')[0]}</div>
                                          <div className="text-[10px] text-gray-400 flex justify-between">
                                             <span>{TYPE_CONFIG[move.type]?.label || move.type}</span>
                                             <span>PWR {move.power}</span>
                                          </div>
                                       </button>
                                    ))}
                                 </div>

                                 {selectedMoveSlot !== null && (
                                    <div className="animate-fade-in">
                                       <div className="flex justify-between items-center mb-2 border-t border-gray-700 pt-4">
                                          <h3 className="text-sm font-bold text-yellow-400">可学习的招式</h3>
                                          <span className="text-xs bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded">花费: 200 G</span>
                                       </div>
                                       
                                       <div className="space-y-2 max-h-[200px] overflow-y-auto custom-scrollbar pr-1">
                                          {getLearnableMoves(selectedPokemon).map((move, i) => {
                                             // Disable if already known
                                             const known = selectedPokemon.moves.some(m => m.name === move.name);
                                             return (
                                                <button
                                                   key={i}
                                                   disabled={known}
                                                   onClick={() => handleLearnMove(move)}
                                                   className={`w-full flex justify-between items-center p-2 rounded text-xs ${known ? 'opacity-30 cursor-not-allowed bg-black/20' : 'bg-gray-700 hover:bg-gray-600 cursor-pointer'}`}
                                                >
                                                   <div className="flex items-center gap-2">
                                                      <span className="text-lg">{TYPE_CONFIG[move.type]?.icon}</span>
                                                      <span className="font-bold">{move.name}</span>
                                                   </div>
                                                   <span className="font-mono text-gray-400">PWR {move.power}</span>
                                                </button>
                                             )
                                          })}
                                       </div>
                                    </div>
                                 )}
                              </div>
                           )}
                        </div>
                     </>
                   )}
                </div>
            </div>
         </div>

       </div>
    </div>
  );
};

export default PokemonCenter;