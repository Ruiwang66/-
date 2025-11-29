
import React, { useState, useCallback, useEffect } from 'react';
import { GameStatus, Pokemon, TurnResult, ElementType, Move } from './types';
import { STARTER_POKEMON, OPPONENT_POOL, TYPE_CONFIG, GAME_TYPE_CHART, getEffectiveness } from './constants';
import { calculateTurn } from './services/geminiService';
import { audioService } from './services/audioService';
import HealthBar from './components/HealthBar';
import BattleLog from './components/BattleLog';
import DamageFloater from './components/DamageFloater';
import SkillEffect from './components/SkillEffect';
import Pokedex from './components/Pokedex';
import PokemonCenter from './components/PokemonCenter';
import HelpModal from './components/HelpModal';
import LevelUpModal from './components/LevelUpModal';

// Helper to clone pokemon
const clonePokemon = (p: Pokemon) => JSON.parse(JSON.stringify(p));

// --- LEVEL CONFIGURATION ---
const CHAPTERS = [
  { id: 1, title: '第一章：新手之路', levels: 7, desc: '踏上旅程，挑战初级训练家。', bg: 'bg-green-900', color: 'text-green-400' },
  { id: 2, title: '第二章：精英挑战', levels: 10, desc: '面对进化后的强敌。', bg: 'bg-blue-900', color: 'text-blue-400' },
  { id: 3, title: '第三章：巅峰对决', levels: 11, desc: '传说中的宝可梦在等待...', bg: 'bg-purple-900', color: 'text-purple-400' },
];

export default function App() {
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.MAIN_MENU);
  
  // Game Progress State
  const [unlockedChapter, setUnlockedChapter] = useState(1);
  const [unlockedLevel, setUnlockedLevel] = useState(1);
  const [currentChapter, setCurrentChapter] = useState(1); // Currently selected chapter tab
  const [selectedLevel, setSelectedLevel] = useState(1);   // The level we are about to play
  
  // Persistent Player State
  const [playerRoster, setPlayerRoster] = useState<Pokemon[]>(STARTER_POKEMON.map(p => clonePokemon(p)));
  const [coins, setCoins] = useState<number>(500);

  const [playerPokemon, setPlayerPokemon] = useState<Pokemon | null>(null);
  const [opponentPokemon, setOpponentPokemon] = useState<Pokemon | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Animation States
  const [playerAnim, setPlayerAnim] = useState('');
  const [opponentAnim, setOpponentAnim] = useState('');
  
  const [isMuted, setIsMuted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showNotice, setShowNotice] = useState(false); // Announcement Modal State
  
  // Floating Damage State
  const [playerDamage, setPlayerDamage] = useState<number>(0);
  const [opponentDamage, setOpponentDamage] = useState<number>(0);

  // Effect State
  const [activeEffect, setActiveEffect] = useState<{
    target: 'player' | 'opponent';
    type: ElementType;
  } | null>(null);

  // Level Up Modal State
  const [showLevelUp, setShowLevelUp] = useState<{
    oldStats: Pokemon;
    newStats: Pokemon;
  } | null>(null);

  // Initialize audio
  useEffect(() => {
    const handleInteraction = () => {
      audioService.init();
      window.removeEventListener('click', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);
    return () => window.removeEventListener('click', handleInteraction);
  }, []);

  // BGM Management
  useEffect(() => {
    if (gameStatus === GameStatus.BATTLE) {
      audioService.startBattleBGM();
    } else if (gameStatus === GameStatus.GAME_OVER) {
       // Stop BGM handled in victory/defeat logic
    } else {
      audioService.startMenuBGM();
    }
  }, [gameStatus]);

  const toggleMute = () => {
    const muted = audioService.toggleMute();
    setIsMuted(muted);
  };

  const handleStartGameClick = () => {
    setGameStatus(GameStatus.SELECTING);
  };

  const handleSelectPartner = (id: number) => {
    // Set the active pokemon for the session
    const p = playerRoster.find(r => r.id === id);
    if (p) {
        setPlayerPokemon(clonePokemon(p));
        // Go to Level Select instead of Battle directly
        setGameStatus(GameStatus.LEVEL_SELECT);
    }
  };

  // Helper to filter opponents based on chapter difficulty
  const getOpponentForLevel = (chapter: number, level: number) => {
      // Logic to filter the pool based on complexity
      // Chapter 1: Basic Pokemon (IDs usually lower or first stage)
      // Chapter 2: Mid Evolutions
      // Chapter 3: High stats / Legends
      
      let eligiblePool = OPPONENT_POOL;

      if (chapter === 1) {
          // Filter for generally weaker/un-evolved mons (Heuristic: MaxHP < 120 or ID is a starter base)
          eligiblePool = OPPONENT_POOL.filter(p => p.maxHp < 130 && p.name !== '超梦 (Mewtwo)');
      } else if (chapter === 2) {
          // Mid range
          eligiblePool = OPPONENT_POOL.filter(p => p.maxHp >= 110 && p.name !== '超梦 (Mewtwo)');
      } else {
          // All allowed, including bosses
          eligiblePool = OPPONENT_POOL;
      }

      const template = eligiblePool[Math.floor(Math.random() * eligiblePool.length)];
      const enemy = clonePokemon(template);

      // --- DYNAMIC SCALING ALGORITHM ---
      // Base Level Calculation:
      // Ch1: 3 + Level
      // Ch2: 15 + Level*1.5
      // Ch3: 35 + Level*2
      let targetLevel = 5;
      if (chapter === 1) targetLevel = 2 + level; 
      else if (chapter === 2) targetLevel = 15 + (level * 1.5);
      else targetLevel = 40 + (level * 3);

      targetLevel = Math.floor(targetLevel);

      // Stat Multiplier based on level difference from base
      const levelDiff = Math.max(0, targetLevel - enemy.level);
      
      enemy.level = targetLevel;
      enemy.maxHp += levelDiff * 12;
      enemy.currentHp = enemy.maxHp;
      enemy.attack += levelDiff * 2.5;
      enemy.defense += levelDiff * 2;

      // Boss levels (Last level of chapter)
      const isBoss = (chapter === 1 && level === 7) || (chapter === 2 && level === 10) || (chapter === 3 && level === 11);
      if (isBoss) {
          enemy.name = "👑 " + enemy.name;
          enemy.maxHp = Math.floor(enemy.maxHp * 1.5);
          enemy.currentHp = enemy.maxHp;
          enemy.attack = Math.floor(enemy.attack * 1.2);
      }

      return enemy;
  };

  const startLevelBattle = (chapter: number, level: number) => {
    if (!playerPokemon) return;
    
    // Refresh player from roster to ensure latest stats
    const rosterMon = playerRoster.find(r => r.id === playerPokemon.id);
    if (rosterMon) {
        const p = clonePokemon(rosterMon);
        p.currentHp = p.maxHp; // Full heal start
        setPlayerPokemon(p);
    }

    const enemy = getOpponentForLevel(chapter, level);
    setOpponentPokemon(enemy);
    
    setSelectedLevel(level);
    setCurrentChapter(chapter); // Sync view

    setLogs([`进入 ${chapter}-${level} 关卡!`, `遭遇了 ${enemy.name} (Lv.${enemy.level})!`]);
    setGameStatus(GameStatus.BATTLE);
    setPlayerDamage(0);
    setOpponentDamage(0);
    setActiveEffect(null);
  };

  const handleUpdatePokemon = (updatedPokemon: Pokemon, cost: number, originalId?: number) => {
    if (coins < cost) return;

    setCoins(prev => prev - cost);
    setPlayerRoster(prev => prev.map(item => {
      const targetId = originalId !== undefined ? originalId : updatedPokemon.id;
      return item.id === targetId ? updatedPokemon : item;
    }));
  };

  const handleMove = useCallback(async (moveName: string, moveType: ElementType) => {
    if (!playerPokemon || !opponentPokemon || isProcessing || gameStatus !== GameStatus.BATTLE) return;

    setIsProcessing(true);
    setPlayerDamage(0);
    setOpponentDamage(0);

    setLogs(prev => [...prev, `... ${playerPokemon.name} 正在准备 ${moveName} ...`]);

    // 1. Player Attack Sequence
    setPlayerAnim('animate-charge');
    await new Promise(r => setTimeout(r, 300));
    setPlayerAnim('animate-attack-right'); 
    audioService.playAttackSound();
    await new Promise(r => setTimeout(r, 250));
    setActiveEffect({ target: 'opponent', type: moveType });
    await new Promise(r => setTimeout(r, 300));
    setPlayerAnim(''); 
    setActiveEffect(null);

    try {
      const result: TurnResult = await calculateTurn(playerPokemon, opponentPokemon, moveName);
      
      // 2. Opponent Hit
      if (result.damageToOpponent > 0) {
        setOpponentAnim('animate-hit');
        setOpponentDamage(result.damageToOpponent);
        audioService.playHitSound();
        await new Promise(r => setTimeout(r, 500));
        setOpponentAnim('');
      }

      const newOpponentHp = Math.max(0, (opponentPokemon?.currentHp || 0) - result.damageToOpponent);
      setOpponentPokemon(prev => prev ? { ...prev, currentHp: newOpponentHp } : null);
      setLogs(prev => [...prev, ...result.logMessages]);

      // --- WIN CONDITION ---
      if (newOpponentHp <= 0 || (result.isGameOver && result.winner === 'player')) {
         
         // Logic: Unlock Next Level
         const currentChapConfig = CHAPTERS.find(c => c.id === currentChapter);
         let nextUnlockedLvl = unlockedLevel;
         let nextUnlockedChap = unlockedChapter;

         if (currentChapter === unlockedChapter && selectedLevel === unlockedLevel) {
            // We just beat the furthest unlocked level
            if (currentChapConfig && selectedLevel >= currentChapConfig.levels) {
                // Beat the boss of this chapter
                if (currentChapter < 3) {
                    nextUnlockedChap = currentChapter + 1;
                    nextUnlockedLvl = 1; // Reset to level 1 of next chapter
                    setLogs(prev => [...prev, `🎉 恭喜通关 ${currentChapConfig.title}！解锁下一章！`]);
                } else {
                    setLogs(prev => [...prev, `🏆 恭喜你通关了整个游戏！`]);
                }
            } else {
                nextUnlockedLvl = selectedLevel + 1;
                setLogs(prev => [...prev, `🔓 关卡 ${currentChapter}-${nextUnlockedLvl} 已解锁！`]);
            }
            setUnlockedChapter(nextUnlockedChap);
            setUnlockedLevel(nextUnlockedLvl);
         }

         // Rewards
         let baseXP = 50 * currentChapter + (selectedLevel * 10);
         let baseCoin = 50 * currentChapter + (selectedLevel * 5);
         
         setCoins(prev => prev + baseCoin);
         setLogs(prev => [...prev, "🏆 战斗胜利!", `获得 ${baseCoin} 金币!`, `获得 ${baseXP} 经验值!`]);
         
         // Update Roster & Check Level Up
         const oldStats = { ...playerPokemon };
         let newStats = { ...playerPokemon };
         
         setPlayerRoster(prevRoster => {
            return prevRoster.map(p => {
              if (p.id === playerPokemon.id) {
                const updated = { ...p };
                updated.xp += baseXP;
                // Level Up Logic loop (in case multiple levels)
                while (updated.xp >= updated.toNextLevel) {
                   updated.level += 1;
                   updated.xp -= updated.toNextLevel;
                   updated.toNextLevel = Math.floor(updated.toNextLevel * 1.2);
                   updated.maxHp += 10; // Stat growth
                   updated.attack += 2;
                   updated.defense += 2;
                }
                newStats = { ...updated };
                return updated;
              }
              return p;
            });
         });

         if (newStats.level > oldStats.level) {
             audioService.playLevelUpSound();
             setShowLevelUp({ oldStats, newStats });
         } else {
             audioService.playVictorySound();
         }

         setGameStatus(GameStatus.GAME_OVER);
         setIsProcessing(false);
         return;
      }

      await new Promise(r => setTimeout(r, 800));
      setOpponentDamage(0); 

      // 3. Opponent Attack
      if (newOpponentHp > 0) {
         const oppMove = opponentPokemon.moves.find(m => m.name === result.opponentMoveName);
         const oppMoveType = oppMove ? oppMove.type : ElementType.Normal;

         setOpponentAnim('animate-charge');
         await new Promise(r => setTimeout(r, 300));
         setOpponentAnim('animate-attack-left');
         audioService.playAttackSound();
         await new Promise(r => setTimeout(r, 250));
         setActiveEffect({ target: 'player', type: oppMoveType });
         await new Promise(r => setTimeout(r, 300));
         setOpponentAnim('');
         setActiveEffect(null);

         if (result.damageToPlayer > 0) {
             setPlayerAnim('animate-hit');
             setPlayerDamage(result.damageToPlayer);
             audioService.playHitSound();
             await new Promise(r => setTimeout(r, 500));
             setPlayerAnim('');
         }
         
         const newPlayerHp = Math.max(0, (playerPokemon?.currentHp || 0) - result.damageToPlayer);
         setPlayerPokemon(prev => prev ? { ...prev, currentHp: newPlayerHp } : null);

         if (newPlayerHp <= 0) {
            setGameStatus(GameStatus.GAME_OVER);
            audioService.playDefeatSound();
            setLogs(prev => [...prev, "💀 战斗失败... 眼前一黑..."]);
         }
      }

    } catch (e) {
      console.error(e);
      setLogs(prev => [...prev, "通信错误，请重试。"]);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setPlayerDamage(0), 1500);
    }
  }, [playerPokemon, opponentPokemon, isProcessing, gameStatus, currentChapter, selectedLevel, unlockedChapter, unlockedLevel]);

  const returnToLevelSelect = () => {
     setShowLevelUp(null);
     setGameStatus(GameStatus.LEVEL_SELECT);
  };

  const returnToMainMenu = () => {
     setGameStatus(GameStatus.MAIN_MENU);
  };

  // --- RENDERERS ---

  const renderMainMenu = () => (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden font-sans flex flex-col items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/40 via-gray-900 to-black z-0"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 z-0"></div>
        
        {/* Top Right Buttons */}
        <div className="absolute top-6 right-6 z-20 flex gap-4">
            <button
                onClick={() => setShowNotice(true)}
                className="flex items-center justify-center w-12 h-12 bg-gray-800/50 hover:bg-gray-700/80 backdrop-blur-md rounded-full border border-gray-600 shadow-lg text-2xl transition-all hover:scale-110 active:scale-95"
                title="游戏公告"
            >
                📢
            </button>
            <button
                onClick={() => setShowHelp(true)}
                className="flex items-center justify-center w-12 h-12 bg-gray-800/50 hover:bg-gray-700/80 backdrop-blur-md rounded-full border border-gray-600 shadow-lg text-2xl transition-all hover:scale-110 active:scale-95"
                title="游戏说明"
            >
                ❓
            </button>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center p-4">
          <div className="mb-16 animate-float">
             <div className="text-6xl md:text-8xl font-gaming text-transparent bg-clip-text bg-gradient-to-br from-yellow-300 via-yellow-500 to-orange-500 drop-shadow-[0_4px_10px_rgba(234,179,8,0.5)]">
               宝可梦
             </div>
             <div className="text-4xl md:text-6xl font-gaming text-white mt-2 drop-shadow-md">
               AI 对决
             </div>
          </div>

          <button 
              onClick={handleStartGameClick}
              className="group relative px-12 py-5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold text-2xl rounded-2xl shadow-[0_0_30px_rgba(37,99,235,0.5)] transform transition hover:scale-105 active:scale-95 border-2 border-blue-400"
            >
              <span className="relative z-10 flex items-center justify-center gap-3">
                 <span className="animate-bounce">🎮</span> 开始冒险
              </span>
              <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-20 blur-md transition-opacity"></div>
            </button>
            
          <div className="mt-4 text-gray-400 text-sm font-bold bg-black/30 px-3 py-1 rounded-full border border-white/10">
             当前游戏版本1.0
          </div>
          
          <div className="mt-20 flex gap-4 text-gray-500 text-sm font-mono tracking-widest opacity-60">
             <span>rRuiwang</span>
          </div>
        </div>
        
        {/* Notice Modal */}
        {showNotice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fade-in" onClick={() => setShowNotice(false)}>
                <div className="bg-gray-900 p-6 rounded-2xl border border-yellow-500/50 max-w-sm w-full shadow-[0_0_30px_rgba(234,179,8,0.2)] transform scale-100 transition-all" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
                        <h3 className="text-xl font-bold text-yellow-400 flex items-center gap-2">📢 游戏公告</h3>
                        <button onClick={() => setShowNotice(false)} className="text-gray-400 hover:text-white">✕</button>
                    </div>
                    <div className="text-gray-300 space-y-4 mb-6">
                        <div>
                            <h4 className="font-bold text-white text-sm mb-1">Version 1.0</h4>
                            <p className="text-sm text-gray-400 bg-gray-800 p-3 rounded-lg border border-gray-700">
                                1.0版本更新内容：游戏上线
                            </p>
                        </div>
                    </div>
                    <button onClick={() => setShowNotice(false)} className="w-full py-2 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-lg shadow-lg">
                        知道了
                    </button>
                </div>
            </div>
        )}
    </div>
  );

  const renderSelection = () => (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden font-sans flex flex-col">
       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 via-gray-900 to-black opacity-80 z-0"></div>
       
       <div className="relative z-10 container mx-auto px-4 py-8 flex flex-col items-center flex-grow">
          {/* Top Bar with Nav */}
          <div className="w-full flex flex-col md:flex-row justify-between items-center mb-8 max-w-6xl gap-4">
             <button onClick={returnToMainMenu} className="text-gray-400 hover:text-white flex items-center gap-2 font-bold self-start md:self-auto">
               ← 主页
             </button>
             
             {/* Center/Right Actions */}
             <div className="flex flex-wrap items-center gap-4 justify-center">
               <button onClick={() => setGameStatus(GameStatus.POKEMON_CENTER)} className="bg-pink-600 hover:bg-pink-500 px-4 py-2 rounded-xl font-bold shadow-lg flex items-center gap-2 text-sm md:text-base">
                  🏥 宝可梦中心
               </button>
               <button onClick={() => setGameStatus(GameStatus.POKEDEX)} className="bg-red-600 hover:bg-red-500 px-4 py-2 rounded-xl font-bold shadow-lg flex items-center gap-2 text-sm md:text-base">
                  📖 图鉴
               </button>
               
               <div className="h-8 w-[1px] bg-gray-600 mx-2 hidden md:block"></div>

               <div className="bg-yellow-500/20 px-4 py-2 rounded-full text-yellow-300 font-bold border border-yellow-500/50 flex items-center gap-2">
                 <span>💰</span>{coins}
               </div>
               <button onClick={toggleMute} className="text-xl p-2 bg-gray-800 rounded-full border border-gray-700 hover:bg-gray-700">{isMuted ? '🔇' : '🔊'}</button>
             </div>
          </div>

          <h2 className="text-4xl font-gaming text-yellow-400 mb-8 drop-shadow-md">选择你的搭档</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-5xl overflow-y-auto pb-4 custom-scrollbar" style={{maxHeight: 'calc(100vh - 200px)'}}>
            {playerRoster.map((p) => {
               const config = TYPE_CONFIG[p.type] || TYPE_CONFIG[ElementType.Normal];
               return (
                 <button
                   key={p.id}
                   onClick={() => handleSelectPartner(p.id)}
                   className="group bg-gray-800/80 backdrop-blur rounded-2xl p-4 border border-gray-700 hover:border-yellow-400 hover:-translate-y-2 transition-all flex flex-col items-center shadow-lg"
                 >
                    <div className="w-32 h-32 relative mb-2">
                       <img src={p.spriteFront} alt={p.name} className="w-full h-full object-contain pixelated group-hover:scale-110 transition-transform" />
                    </div>
                    <div className="text-xl font-bold mb-1">{p.name.split(' ')[0]}</div>
                    <div className={`text-xs px-2 py-0.5 rounded ${config.bg} text-white font-bold uppercase`}>{config.label}</div>
                    <div className="mt-2 text-xs text-gray-400">Lv.{p.level}</div>
                 </button>
               );
            })}
          </div>

       </div>
    </div>
  );

  const renderLevelSelect = () => {
    return (
      <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden font-sans flex flex-col">
         {/* Map Background */}
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 z-0"></div>
         <div className={`absolute inset-0 bg-gradient-to-br ${CHAPTERS[currentChapter-1].bg} opacity-20 z-0 transition-colors duration-500`}></div>

         <div className="relative z-10 container mx-auto px-4 py-6 flex flex-col h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
               <button onClick={() => setGameStatus(GameStatus.SELECTING)} className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded-lg font-bold border border-gray-600">
                  ← 更换宝可梦
               </button>
               <h1 className="text-2xl font-bold flex items-center gap-2">
                  <span>🗺️</span> 关卡选择
               </h1>
               <div className="w-24"></div> 
            </div>

            {/* Chapter Tabs */}
            <div className="flex justify-center gap-2 mb-8">
               {CHAPTERS.map(chap => {
                 const isLocked = chap.id > unlockedChapter;
                 const isActive = currentChapter === chap.id;
                 return (
                   <button
                     key={chap.id}
                     disabled={isLocked}
                     onClick={() => setCurrentChapter(chap.id)}
                     className={`px-4 py-2 md:px-8 md:py-3 rounded-t-xl font-bold text-sm md:text-lg transition-all border-b-4 
                        ${isActive 
                           ? 'bg-gray-800 text-white border-yellow-400' 
                           : isLocked 
                              ? 'bg-gray-900/50 text-gray-600 border-gray-800 cursor-not-allowed' 
                              : 'bg-gray-800/50 text-gray-400 border-gray-700 hover:bg-gray-800'
                        }`}
                   >
                      {isLocked ? '🔒 ' : ''} {chap.title}
                   </button>
                 )
               })}
            </div>

            {/* Level Grid */}
            <div className="flex-grow bg-gray-800/80 backdrop-blur rounded-2xl p-6 md:p-12 shadow-2xl border border-gray-700 flex flex-col items-center">
                <div className="text-center mb-8">
                   <h2 className={`text-3xl font-bold mb-2 ${CHAPTERS[currentChapter-1].color}`}>
                      {CHAPTERS[currentChapter-1].title}
                   </h2>
                   <p className="text-gray-400">{CHAPTERS[currentChapter-1].desc}</p>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-8 max-w-4xl w-full">
                   {Array.from({ length: CHAPTERS[currentChapter-1].levels }).map((_, idx) => {
                      const levelNum = idx + 1;
                      const isLocked = (currentChapter > unlockedChapter) || (currentChapter === unlockedChapter && levelNum > unlockedLevel);
                      const isBoss = levelNum === CHAPTERS[currentChapter-1].levels;

                      return (
                        <button
                           key={levelNum}
                           disabled={isLocked}
                           onClick={() => startLevelBattle(currentChapter, levelNum)}
                           className={`
                              aspect-square rounded-xl flex flex-col items-center justify-center relative border-2 transition-all transform
                              ${isLocked 
                                 ? 'bg-gray-900 border-gray-800 text-gray-700 cursor-not-allowed' 
                                 : 'bg-gradient-to-br from-gray-700 to-gray-800 hover:scale-110 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] cursor-pointer ' + (isBoss ? 'border-red-500' : 'border-gray-500')
                              }
                           `}
                        >
                           {isLocked ? (
                              <span className="text-2xl">🔒</span>
                           ) : (
                              <>
                                 <span className={`text-2xl md:text-3xl font-black ${isBoss ? 'text-red-500' : 'text-white'}`}>
                                    {levelNum}
                                 </span>
                                 {isBoss && <span className="text-[10px] text-red-400 uppercase font-bold mt-1">BOSS</span>}
                              </>
                           )}
                        </button>
                      );
                   })}
                </div>
            </div>
         </div>
      </div>
    );
  };

  const renderBattle = () => {
    if (!playerPokemon || !opponentPokemon) return null;
    const oppTypeConfig = TYPE_CONFIG[opponentPokemon.type];
    const opponentWeaknesses = Object.entries(GAME_TYPE_CHART)
        .filter(([t, c]) => (c[opponentPokemon.type] ?? 1) > 1).map(([t]) => t);

    return (
      <div className="min-h-screen flex flex-col bg-gray-900 overflow-hidden relative font-sans">
        {/* Battle Environment */}
        <div className="absolute inset-0 z-0">
             {/* Dynamic background based on chapter */}
             <div className={`absolute top-0 w-full h-3/5 ${currentChapter === 1 ? 'bg-sky-300' : currentChapter === 2 ? 'bg-indigo-900' : 'bg-red-900'}`}></div>
             <div className={`absolute bottom-0 w-full h-2/5 ${currentChapter === 1 ? 'bg-green-700' : currentChapter === 2 ? 'bg-slate-800' : 'bg-orange-900'}`}></div>
             <div className="absolute inset-0 bg-black/20"></div>
        </div>

        <div className="flex-grow flex flex-col max-w-6xl mx-auto w-full p-2 md:p-4 relative z-10">
           {/* Top Bar */}
           <div className="flex justify-between items-center mb-4 text-white drop-shadow-md">
              <div className="font-gaming text-lg bg-black/40 px-3 py-1 rounded-full">
                 第 {currentChapter} 章 - 第 {selectedLevel} 关
              </div>
              <div className="flex gap-4">
                 <button onClick={toggleMute} className="text-xl bg-black/40 p-2 rounded-full">{isMuted ? '🔇' : '🔊'}</button>
                 <button onClick={returnToLevelSelect} className="text-sm bg-red-600 px-3 py-1.5 rounded-full font-bold">逃跑</button>
              </div>
           </div>

           {/* Arena */}
           <div className="flex-grow relative min-h-[300px]">
              {/* Opponent */}
              <div className="absolute top-4 right-4 flex flex-col items-end z-20 w-48">
                 <HealthBar current={opponentPokemon.currentHp} max={opponentPokemon.maxHp} label={`Lv.${opponentPokemon.level} ${opponentPokemon.name}`} type={opponentPokemon.type} />
                 <div className="flex gap-1 mt-1 justify-end">
                    <span className={`text-[10px] px-1.5 rounded text-white ${oppTypeConfig.bg} font-bold`}>{oppTypeConfig.label}</span>
                    {opponentWeaknesses.map(t => <span key={t} className="text-lg" title={`Weak to ${t}`}>{TYPE_CONFIG[t].icon}</span>)}
                 </div>
              </div>
              <div className={`absolute top-20 right-8 z-10 ${opponentAnim}`}>
                 {activeEffect?.target === 'opponent' && <SkillEffect type={activeEffect.type} />}
                 <DamageFloater amount={opponentDamage} />
                 <img src={opponentPokemon.spriteFront} className={`w-32 h-32 md:w-56 md:h-56 object-contain pixelated drop-shadow-2xl ${!opponentAnim ? 'animate-float' : ''}`} alt="Opponent" />
                 <div className="w-32 h-6 bg-black/40 rounded-[100%] absolute bottom-0 left-1/2 -translate-x-1/2 blur-sm"></div>
              </div>

              {/* Player */}
              <div className="absolute bottom-4 left-4 flex flex-col items-start z-20 w-52">
                 <HealthBar current={playerPokemon.currentHp} max={playerPokemon.maxHp} label={`Lv.${playerPokemon.level} ${playerPokemon.name}`} type={playerPokemon.type} />
                 <div className="bg-black/50 p-2 rounded-lg mt-1 w-full backdrop-blur-sm border border-white/10">
                    <div className="text-[10px] text-blue-300 font-bold flex justify-between">
                       <span>EXP</span> <span>{playerPokemon.xp}/{playerPokemon.toNextLevel}</span>
                    </div>
                    <div className="w-full bg-gray-700 h-1 mt-1 rounded-full"><div className="bg-blue-500 h-full" style={{width: `${(playerPokemon.xp/playerPokemon.toNextLevel)*100}%`}}></div></div>
                 </div>
              </div>
              <div className={`absolute bottom-20 left-8 z-10 ${playerAnim}`}>
                 {activeEffect?.target === 'player' && <SkillEffect type={activeEffect.type} />}
                 <DamageFloater amount={playerDamage} />
                 <img src={playerPokemon.spriteBack} className={`w-32 h-32 md:w-56 md:h-56 object-contain pixelated drop-shadow-2xl ${!playerAnim ? 'animate-float' : ''}`} alt="Player" />
                 <div className="w-32 h-6 bg-black/40 rounded-[100%] absolute bottom-0 left-1/2 -translate-x-1/2 blur-sm"></div>
              </div>
           </div>

           {/* Controls */}
           <div className="mt-4 bg-gray-900/90 backdrop-blur-xl rounded-t-3xl border-t-2 border-gray-600 p-4 md:p-6 pb-10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="lg:col-span-1 h-32 bg-black/40 rounded p-1 border border-gray-700 overflow-hidden"><BattleLog logs={logs} /></div>
                 <div className="lg:col-span-2 flex flex-col justify-center">
                    {gameStatus === GameStatus.GAME_OVER ? (
                       <button onClick={returnToLevelSelect} className="w-full py-4 bg-yellow-500 hover:bg-yellow-400 text-black font-black text-2xl rounded-xl shadow-lg">
                          {playerPokemon.currentHp > 0 ? '🎉 胜利! 继续冒险' : '💀 失败... 返回地图'}
                       </button>
                    ) : (
                       <div className="grid grid-cols-2 gap-2">
                          {playerPokemon.moves.map((move) => {
                             const config = TYPE_CONFIG[move.type] || TYPE_CONFIG[ElementType.Normal];
                             const eff = getEffectiveness(move.type, opponentPokemon.type);
                             return (
                                <button
                                   key={move.name}
                                   onClick={() => handleMove(move.name, move.type)}
                                   disabled={isProcessing}
                                   className={`p-3 rounded-xl border-b-4 text-left transition-all relative overflow-hidden ${isProcessing ? 'bg-gray-700 border-gray-600 opacity-50' : `${config.bg} ${config.border} hover:-translate-y-0.5 active:translate-y-0`}`}
                                >
                                   <div className="relative z-10 font-bold text-white flex justify-between">
                                      <span>{move.name.split(' ')[0]}</span>
                                      {eff > 1 && <span className="text-[10px] bg-red-500 px-1 rounded animate-pulse">效果绝佳</span>}
                                   </div>
                                   <div className="relative z-10 text-[10px] text-white/80">{config.icon} PWR {move.power}</div>
                                   <div className="absolute right-0 bottom-0 text-5xl opacity-20">{config.icon}</div>
                                </button>
                             );
                          })}
                       </div>
                    )}
                 </div>
              </div>
           </div>
        </div>
        
        {/* Level Up Modal Overlay */}
        {showLevelUp && (
           <LevelUpModal 
             oldStats={showLevelUp.oldStats} 
             newStats={showLevelUp.newStats} 
             onClose={() => setShowLevelUp(null)} 
           />
        )}
      </div>
    );
  };

  return (
    <>
      {gameStatus === GameStatus.MAIN_MENU && renderMainMenu()}
      {gameStatus === GameStatus.SELECTING && renderSelection()}
      {gameStatus === GameStatus.LEVEL_SELECT && renderLevelSelect()}
      {(gameStatus === GameStatus.BATTLE || gameStatus === GameStatus.GAME_OVER) && renderBattle()}
      {gameStatus === GameStatus.POKEDEX && <Pokedex onBack={() => setGameStatus(GameStatus.SELECTING)} />}
      {gameStatus === GameStatus.POKEMON_CENTER && (
        <PokemonCenter 
          roster={playerRoster} 
          coins={coins}
          onUpdatePokemon={handleUpdatePokemon}
          onBack={() => setGameStatus(GameStatus.SELECTING)} 
        />
      )}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </>
  );
}
