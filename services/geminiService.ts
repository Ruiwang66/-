
import { Pokemon, TurnResult, ElementType, Move } from "../types";
import { getEffectiveness } from "../constants";

// 为了实现"秒回"的战斗体验，我们将战斗计算逻辑移至本地。
// 这消除了 API 网络延迟，同时通过算法保持 AI 的智能性。

export const calculateTurn = async (
  playerPokemon: Pokemon,
  opponentPokemon: Pokemon,
  playerMoveName: string
): Promise<TurnResult> => {
  
  // 模拟极短的思考延迟 (0ms - 50ms)，保证UI流畅
  // 1. 获取玩家技能数据
  const playerMove = playerPokemon.moves.find(m => m.name === playerMoveName);
  const pMoveConfig = playerMove || { name: 'Struggle', type: ElementType.Normal, power: 50 };

  const logs: string[] = [];

  // --- 玩家攻击阶段 ---
  const pDamageResult = calculateDamage(playerPokemon, opponentPokemon, pMoveConfig);
  let damageToOpponent = pDamageResult.damage;
  
  logs.push(`${playerPokemon.name.split(' ')[0]} 使用了 ${pMoveConfig.name.split(' ')[0]}!`);
  if (pDamageResult.isCrit) logs.push("💥 击中要害! (Critical Hit!)");
  if (pDamageResult.effectiveness > 1) logs.push("🔥 效果绝佳! (Super Effective!)");
  else if (pDamageResult.effectiveness < 1 && pDamageResult.effectiveness > 0) logs.push("🛡️ 效果不好... (Not very effective)");
  else if (pDamageResult.effectiveness === 0) logs.push("🚫 似乎没有效果...");

  // 检查对手是否倒下
  if (opponentPokemon.currentHp - damageToOpponent <= 0) {
    return {
      logMessages: logs,
      damageToOpponent: damageToOpponent,
      damageToPlayer: 0,
      opponentMoveName: '',
      isGameOver: true,
      winner: 'player'
    };
  }

  // --- 对手 AI 思考阶段 (本地智能) ---
  // AI 逻辑：遍历所有可用技能，计算对玩家的理论伤害，选择最优解。
  let bestMove = opponentPokemon.moves[0];
  let maxDmg = -1;

  for (const move of opponentPokemon.moves) {
      // 预估伤害 (不计算随机波动和暴击，仅看硬数值和属性克制)
      const estimated = calculateDamage(opponentPokemon, playerPokemon, move, false).damage;
      if (estimated > maxDmg) {
          maxDmg = estimated;
          bestMove = move;
      }
  }

  // 增加 15% 的随机性，避免 AI 过于机械化
  if (Math.random() < 0.15 && opponentPokemon.moves.length > 1) {
      const randomIdx = Math.floor(Math.random() * opponentPokemon.moves.length);
      bestMove = opponentPokemon.moves[randomIdx];
  }

  // 执行对手攻击
  const oDamageResult = calculateDamage(opponentPokemon, playerPokemon, bestMove);
  let damageToPlayer = oDamageResult.damage;

  logs.push(`对手 ${opponentPokemon.name.split(' ')[0]} 使用了 ${bestMove.name.split(' ')[0]}!`);
  if (oDamageResult.isCrit) logs.push("💥 击中要害!");
  if (oDamageResult.effectiveness > 1) logs.push("🔥 效果绝佳!");
  else if (oDamageResult.effectiveness < 1 && oDamageResult.effectiveness > 0) logs.push("🛡️ 效果不好...");

  // 检查玩家是否倒下
  let isGameOver = false;
  let winner: 'player' | 'opponent' | undefined = undefined;

  if (playerPokemon.currentHp - damageToPlayer <= 0) {
      isGameOver = true;
      winner = 'opponent';
  }

  return {
    logMessages: logs,
    damageToOpponent,
    damageToPlayer,
    opponentMoveName: bestMove.name,
    isGameOver,
    winner
  };
};

// 辅助函数：伤害计算公式
// 伤害 = ((((2 * 等级 / 5 + 2) * 攻击 * 威力 / 防御) / 50) + 2) * 加成
const calculateDamage = (attacker: Pokemon, defender: Pokemon, move: Move, allowRandom = true): { damage: number, isCrit: boolean, effectiveness: number } => {
    if (move.power === 0) return { damage: 0, isCrit: false, effectiveness: 1 }; // 变化类招式暂无伤害

    const level = attacker.level;
    const attack = attacker.attack;
    const defense = defender.defense;
    const power = move.power;

    // 1. 属性克制系数
    const effectiveness = getEffectiveness(move.type, defender.type);

    // 2. 暴击判定 (6.25% 概率)
    const isCrit = allowRandom && Math.random() < 0.0625;
    const critMult = isCrit ? 1.5 : 1.0;

    // 3. 随机波动 (0.85 ~ 1.00)
    const variance = allowRandom ? (Math.floor(Math.random() * 16) + 85) / 100 : 1.0;

    // 4. 本系加成 (STAB)
    const stab = attacker.type === move.type ? 1.5 : 1.0;

    // 基础伤害计算
    let baseDamage = Math.floor(Math.floor(Math.floor(2 * level / 5 + 2) * attack * power / defense) / 50) + 2;
    
    // 最终伤害
    let totalDamage = Math.floor(baseDamage * effectiveness * critMult * variance * stab);

    // 确保至少造成 1 点伤害 (如果有效性不是0)
    if (effectiveness > 0 && totalDamage < 1) totalDamage = 1;

    return { damage: totalDamage, isCrit, effectiveness };
};
