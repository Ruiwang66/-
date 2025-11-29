import React, { useState, useCallback, useEffect } from 'react';
import { GameStatus, Pokemon, TurnResult, ElementType, Move } from './types';
import { STARTER_POKEMON, OPPONENT_POOL, TYPE_CONFIG } from './constants';
import { calculateTurn } from './services/geminiService';
import { audioService } from './services/audioService';
import HealthBar from './components/HealthBar';
import BattleLog from './components/BattleLog';
import DamageFloater from './components/DamageFloater';
import SkillEffect from './components/SkillEffect';

// Helper to clone pokemon so we don't mutate constants
const clonePokemon = (p: Pokemon) => JSON.parse(JSON.stringify(p));

export default function App() {
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.SELECTING);
  const [playerPokemon, setPlayerPokemon] = useState<Pokemon | null>(null);
  const [opponentPokemon, setOpponentPokemon] = useState<Pokemon | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [playerAnim, setPlayerAnim] = useState('');
  const [opponentAnim, setOpponentAnim] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  
  // Floating Damage State
  const [playerDamage, setPlayerDamage] = useState<number>(0);
  const [opponentDamage, setOpponentDamage] = useState<number>(0);

  // Effect State
  const [activeEffect, setActiveEffect] = useState<{
    target: 'player' | 'opponent';
    type: ElementType;
  } | null>(null);

  // Initialize audio on first user interaction
  useEffect(() => {
    const handleInteraction = () => {
      audioService.init();
      window.removeEventListener('click', handleInteraction);
    };
    window.addEventListener('click', handleInteraction);
    return () => window.removeEventListener('click', handleInteraction);
  }, []);

  const toggleMute = () => {
    const muted = audioService.toggleMute();
    setIsMuted(muted);
  };

  // Start Game
  const startGame = (starter: Pokemon) => {
    audioService.init(); // Ensure init if not already
    const player = clonePokemon(starter);
    
    // Pick random opponent that isn't the player
    let randomOpponent;
    do {
      randomOpponent = clonePokemon(OPPONENT_POOL[Math.floor(Math.random() * OPPONENT_POOL.length)]);
    } while (randomOpponent.id === player.id);
    
    setPlayerPokemon(player);
    setOpponentPokemon(randomOpponent);
    setLogs([`遭遇了野生的 ${randomOpponent.name}!`, `去吧! ${player.name}, 决定就是你了!`]);
    setGameStatus(GameStatus.BATTLE);
    audioService.startBattleBGM();
    setPlayerDamage(0);
    setOpponentDamage(0);
    setActiveEffect(null);
  };

  const handleMove = useCallback(async (moveName: string, moveType: ElementType) => {
    if (!playerPokemon || !opponentPokemon || isProcessing || gameStatus !== GameStatus.BATTLE) return;

    setIsProcessing(true);
    setPlayerDamage(0);
    setOpponentDamage(0);

    setLogs(prev => [...prev, `... ${playerPokemon.name} 正在准备 ${moveName} ...`]);

    // 1. Player Attack Lunge Animation
    setPlayerAnim('animate-lunge-right');
    audioService.playAttackSound();
    
    // Wait for lunge to reach target
    await new Promise(r => setTimeout(r, 200));

    // 2. Trigger Skill Effect on Opponent
    setActiveEffect({ target: 'opponent', type: moveType });
    await new Promise(r => setTimeout(r, 400)); // Wait for effect to play out a bit
    setActiveEffect(null);

    setPlayerAnim(''); // Reset attack anim

    try {
      const result: TurnResult = await calculateTurn(playerPokemon, opponentPokemon, moveName);
      
      // 3. Opponent Takes Damage Effect
      if (result.damageToOpponent > 0) {
        setOpponentAnim('animate-shake animate-flash-red');
        setOpponentDamage(result.damageToOpponent); // Trigger floating number
        audioService.playHitSound();
        setTimeout(() => setOpponentAnim(''), 500);
      }

      setOpponentPokemon(prev => prev ? { ...prev, currentHp: prev.currentHp - result.damageToOpponent } : null);
      setLogs(prev => [...prev, ...result.logMessages]);

      // Check early win
      if (result.isGameOver && result.winner === 'player') {
         audioService.playVictorySound();
         setGameStatus(GameStatus.GAME_OVER);
         setLogs(prev => [...prev, "🏆 恭喜! 你赢了!"]);
         setIsProcessing(false);
         return;
      }

      // Wait a moment before opponent retaliation
      await new Promise(r => setTimeout(r, 1000));
      setOpponentDamage(0); // Reset floater

      // 4. Opponent Attack Sequence (if not fainted)
      if (!result.isGameOver && result.damageToPlayer >= 0) {
         // Determine Opponent Move Type (Simple approximation since AI returns name but not type directly here)
         // Ideally calculateTurn returns the full move object or type, but for now we can infer or use Normal/Random
         const oppMove = opponentPokemon.moves.find(m => m.name === result.opponentMoveName);
         const oppMoveType = oppMove ? oppMove.type : ElementType.Normal;

         setOpponentAnim('animate-lunge-left');
         audioService.playAttackSound();
         
         await new Promise(r => setTimeout(r, 200));

         // Trigger Opponent Skill Effect on Player
         setActiveEffect({ target: 'player', type: oppMoveType });
         await new Promise(r => setTimeout(r, 400));
         setActiveEffect(null);
         
         setOpponentAnim('');

         // 5. Player Takes Damage Effect
         if (result.damageToPlayer > 0) {
             setPlayerAnim('animate-shake animate-flash-red');
             setPlayerDamage(result.damageToPlayer); // Trigger floating number
             audioService.playHitSound();
             setTimeout(() => setPlayerAnim(''), 500);
         }
         
         setPlayerPokemon(prev => prev ? { ...prev, currentHp: prev.currentHp - result.damageToPlayer } : null);
      }

      if (result.isGameOver) {
        setGameStatus(GameStatus.GAME_OVER);
        if (result.winner === 'player') {
          audioService.playVictorySound();
          setLogs(prev => [...prev, "🏆 恭喜! 你赢了!"]);
        } else {
          audioService.playDefeatSound();
          setLogs(prev => [...prev, "💀 很遗憾, 你输了..."]);
        }
      }

    } catch (e) {
      setLogs(prev => [...prev, "通信错误，请重试。"]);
      console.error(e);
    } finally {
      setIsProcessing(false);
      // Clean up floating numbers after a bit
      setTimeout(() => {
        setPlayerDamage(0);
      }, 1500);
    }
  }, [playerPokemon, opponentPokemon, isProcessing, gameStatus]);

  const resetGame = () => {
    audioService.stopBGM();
    setGameStatus(GameStatus.SELECTING);
    setPlayerPokemon(null);
    setOpponentPokemon(null);
    setLogs([]);
    setPlayerDamage(0);
    setOpponentDamage(0);
    setActiveEffect(null);
  };

  // --- RENDER HELPERS ---

  const renderSelection = () => (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-hidden font-sans">
       {/* Ambient Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900 via-gray-900 to-black opacity-80 z-0"></div>
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 z-0 mix-blend-overlay"></div>
      
      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-8 flex flex-col items-center">
        
        {/* Top Controls */}
        <div className="w-full flex justify-end mb-4">
          <button 
            onClick={toggleMute} 
            className="bg-gray-800/80 backdrop-blur-sm p-3 rounded-full border border-gray-600 hover:bg-gray-700 hover:border-yellow-400 transition-all shadow-lg"
          >
             {isMuted ? '🔇' : '🔊'}
          </button>
        </div>

        {/* Title Section */}
        <div className="text-center mb-10 animate-float">
          <h1 className="text-5xl md:text-7xl font-gaming text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-yellow-600 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] mb-2">
            宝可梦 AI 对战
          </h1>
          <p className="text-blue-300 text-lg tracking-widest uppercase font-bold text-shadow-sm">
            选择你的伙伴 (CHOOSE YOUR PARTNER)
          </p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full max-w-6xl">
          {STARTER_POKEMON.map((p) => {
            const config = TYPE_CONFIG[p.type] || TYPE_CONFIG[ElementType.Normal];
            return (
              <button
                key={p.id}
                onClick={() => startGame(p)}
                className="group relative bg-gray-800/50 backdrop-blur-md rounded-2xl p-4 border border-gray-700 hover:border-yellow-400/80 transition-all duration-300 transform hover:-translate-y-2 hover:shadow-[0_0_20px_rgba(250,204,21,0.3)] flex flex-col items-center overflow-hidden"
              >
                {/* Card Bg Shine */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-500 bg-gradient-to-t ${p.color} via-transparent to-transparent`}></div>
                
                <div className="relative z-10 flex flex-col items-center w-full">
                  <div className="w-24 h-24 md:w-32 md:h-32 mb-4 relative flex items-center justify-center">
                    <div className="absolute inset-0 bg-white/10 rounded-full filter blur-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <img 
                      src={p.spriteFront} 
                      alt={p.name} 
                      className="w-full h-full object-contain pixelated drop-shadow-lg group-hover:scale-110 transition-transform duration-300" 
                    />
                  </div>
                  
                  <h3 className="text-lg md:text-xl font-bold text-gray-100 group-hover:text-yellow-300 transition-colors mb-2 text-center">
                    {p.name.split(' ')[0]}
                  </h3>
                  
                  <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm border border-white/10 flex items-center gap-1 ${config.bg} ${config.text}`}>
                    <span>{config.icon}</span>
                    <span>{config.label}</span>
                  </div>

                  {/* HP Stat Preview */}
                  <div className="mt-3 w-full bg-gray-900/50 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-green-500 h-full w-3/4 opacity-50"></div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        
        <div className="mt-12 text-gray-500 text-sm font-mono text-center">
           Powered by Google Gemini 2.5 Flash
        </div>

      </div>
    </div>
  );

  const renderBattle = () => {
    if (!playerPokemon || !opponentPokemon) return null;

    return (
      <div className="min-h-screen flex flex-col bg-gray-900 overflow-hidden relative font-sans">
        
        {/* --- Battle Background --- */}
        <div className="absolute inset-0 z-0">
            {/* Sky */}
            <div className="absolute top-0 left-0 w-full h-3/5 bg-gradient-to-b from-sky-400 via-sky-300 to-blue-200">
               {/* Clouds */}
               <div className="absolute top-10 left-10 w-20 h-8 bg-white/60 rounded-full blur-xl"></div>
               <div className="absolute top-20 right-20 w-32 h-10 bg-white/40 rounded-full blur-xl"></div>
            </div>
            {/* Ground */}
            <div className="absolute bottom-0 left-0 w-full h-2/5 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-500 via-green-700 to-green-900 relative">
                 {/* Grass texture effect */}
                 <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')]"></div>
            </div>
        </div>

        {/* Battle Arena */}
        <div className="flex-grow flex flex-col max-w-6xl mx-auto w-full p-2 md:p-4 relative z-10">
          
          {/* Header */}
          <header className="flex justify-between items-center py-2 mb-4">
             <div className="flex items-center gap-2 bg-black/30 px-4 py-1 rounded-full backdrop-blur-sm">
               <span className="text-2xl">⚔️</span>
               <h1 className="text-xl md:text-2xl font-gaming text-white tracking-wider">VS</h1>
             </div>
             <div className="flex gap-4 items-center">
                 <button onClick={toggleMute} className="text-xl p-2 bg-black/20 hover:bg-black/40 rounded-full transition-colors backdrop-blur-sm">
                    {isMuted ? '🔇' : '🔊'}
                 </button>
                 <button onClick={resetGame} className="text-xs md:text-sm text-white bg-red-600/80 hover:bg-red-500 px-4 py-1.5 rounded-full shadow-lg transition-all font-bold">
                    逃跑 (Run)
                 </button>
             </div>
          </header>

          {/* Top Half: Visual Arena */}
          <div className="flex-grow relative min-h-[300px] md:min-h-[400px]">
             
             {/* Opponent (Top Right) */}
             <div className="absolute top-4 right-4 md:top-8 md:right-12 flex flex-col items-end z-20 w-48 md:w-64">
                <HealthBar 
                    current={opponentPokemon.currentHp} 
                    max={opponentPokemon.maxHp} 
                    label={opponentPokemon.name} 
                />
             </div>
             
             <div className="absolute top-24 right-8 md:top-32 md:right-24 z-10">
                <div className={`relative ${opponentAnim} transition-transform duration-300`}>
                  {/* Skill Effect Overlay */}
                  {activeEffect?.target === 'opponent' && (
                    <SkillEffect type={activeEffect.type} />
                  )}
                  
                  <DamageFloater amount={opponentDamage} />
                  <img 
                    src={opponentPokemon.spriteFront} 
                    alt={opponentPokemon.name} 
                    className="w-32 h-32 md:w-56 md:h-56 object-contain pixelated drop-shadow-2xl z-10 relative animate-float"
                    style={{ animationDuration: '4s' }}
                  />
                  {/* Shadow Base */}
                  <div className="w-24 h-6 md:w-40 md:h-8 bg-black opacity-40 rounded-[50%] absolute -bottom-2 left-1/2 transform -translate-x-1/2 blur-sm z-0"></div>
                </div>
             </div>


             {/* Player (Bottom Left) */}
             <div className="absolute bottom-4 left-4 md:bottom-8 md:left-12 flex flex-col items-start z-20 w-48 md:w-64">
                <HealthBar 
                    current={playerPokemon.currentHp} 
                    max={playerPokemon.maxHp} 
                    label={playerPokemon.name} 
                />
                 {/* Player HUD Experience Bar (Decorative) */}
                 <div className="w-full h-1 bg-gray-900/80 mt-1 rounded overflow-hidden border border-gray-600/50">
                    <div className="w-3/4 h-full bg-blue-400"></div>
                 </div>
             </div>

             <div className="absolute bottom-24 left-8 md:bottom-28 md:left-24 z-10">
                <div className={`relative ${playerAnim} transition-transform duration-300`}>
                   {/* Skill Effect Overlay */}
                   {activeEffect?.target === 'player' && (
                    <SkillEffect type={activeEffect.type} />
                  )}

                  <DamageFloater amount={playerDamage} />
                  <img 
                    src={playerPokemon.spriteBack} 
                    alt={playerPokemon.name} 
                    className="w-32 h-32 md:w-56 md:h-56 object-contain pixelated drop-shadow-2xl z-10 relative animate-float"
                    style={{ animationDuration: '5s' }}
                  />
                  {/* Shadow Base */}
                  <div className="w-24 h-6 md:w-40 md:h-8 bg-black opacity-40 rounded-[50%] absolute -bottom-2 left-1/2 transform -translate-x-1/2 blur-sm z-0"></div>
                </div>
             </div>
          </div>

          {/* Bottom Half: Control Panel (Console Style) */}
          <div className="mt-4 bg-gray-800/95 backdrop-blur-xl rounded-t-3xl border-t-4 border-gray-600 shadow-[0_-10px_50px_rgba(0,0,0,0.6)] p-4 md:p-6 pb-8">
            <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left: Battle Log */}
              <div className="lg:col-span-1 order-2 lg:order-1 h-32 md:h-auto">
                 <div className="h-full bg-black/60 rounded-lg p-1 border border-gray-700 shadow-inner">
                    <BattleLog logs={logs} />
                 </div>
              </div>

              {/* Right: Skills / Actions */}
              <div className="lg:col-span-2 order-1 lg:order-2 flex flex-col justify-center">
                 {gameStatus === GameStatus.GAME_OVER ? (
                   <div className="flex justify-center items-center h-full">
                      <button 
                        onClick={resetGame}
                        className="px-12 py-6 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-black text-2xl rounded-xl shadow-[0_0_20px_rgba(234,179,8,0.5)] transform transition hover:scale-105 active:scale-95"
                      >
                        🔄 再次挑战 (Play Again)
                      </button>
                   </div>
                 ) : (
                    <>
                      <div className="text-gray-400 text-xs uppercase tracking-widest mb-2 font-bold ml-1">战斗菜单 (Command Menu)</div>
                      <div className="grid grid-cols-2 gap-3 md:gap-4">
                        {playerPokemon.moves.map((move) => {
                          const config = TYPE_CONFIG[move.type] || TYPE_CONFIG[ElementType.Normal];
                          return (
                            <button
                              key={move.name}
                              onClick={() => handleMove(move.name, move.type)}
                              disabled={isProcessing}
                              className={`
                                group relative overflow-hidden p-3 rounded-xl border-b-4 transition-all duration-200 text-left flex flex-col justify-between min-h-[80px]
                                ${isProcessing 
                                  ? 'bg-gray-700 border-gray-600 cursor-not-allowed opacity-60' 
                                  : `${config.bg} ${config.border} hover:translate-y-[1px] hover:border-b-2 active:translate-y-[2px] active:border-b-0`
                                }
                              `}
                            >
                              {/* Background Shine */}
                              <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-150 transition-transform duration-500">
                                <span className="text-6xl">{config.icon}</span>
                              </div>

                              {/* Content */}
                              <div className="relative z-10">
                                <div className="font-black text-white text-shadow-sm text-sm md:text-lg flex justify-between items-center">
                                  <span>{move.name.split(' ')[0]}</span> 
                                </div>
                                <div className="text-[10px] md:text-xs text-white/80 mt-1 font-mono uppercase flex items-center gap-1">
                                  <span>{config.icon}</span> {config.label} <span className="mx-1">•</span> PWR {move.power}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </>
                 )}
                 {isProcessing && (
                    <div className="absolute top-[-20px] left-1/2 transform -translate-x-1/2 bg-black/80 px-4 py-1 rounded-full text-yellow-400 text-xs md:text-sm animate-pulse font-mono border border-yellow-500/30 flex items-center gap-2 z-50">
                        <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce"></div>
                        AI 正在思考对策...
                    </div>
                 )}
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  return (
    <>
      {gameStatus === GameStatus.SELECTING && renderSelection()}
      {(gameStatus === GameStatus.BATTLE || gameStatus === GameStatus.GAME_OVER) && renderBattle()}
    </>
  );
}