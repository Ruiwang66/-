import { GoogleGenAI, Type } from "@google/genai";
import { Pokemon, TurnResult } from "../types";

// Ensure API key is present
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const calculateTurn = async (
  playerPokemon: Pokemon,
  opponentPokemon: Pokemon,
  playerMoveName: string
): Promise<TurnResult> => {
  
  if (!apiKey) {
    // Fallback if no API key is provided, purely random for demo purposes
    return simulateTurnFallback(playerMoveName);
  }

  const model = "gemini-2.5-flash";
  
  const prompt = `
    You are a Pokemon Battle Engine. Calculate the outcome of one turn.
    
    Current State:
    - Player: ${playerPokemon.name} (${playerPokemon.type}), HP: ${playerPokemon.currentHp}/${playerPokemon.maxHp}
    - Opponent: ${opponentPokemon.name} (${opponentPokemon.type}), HP: ${opponentPokemon.currentHp}/${opponentPokemon.maxHp}
    - Player uses move: "${playerMoveName}"

    Rules:
    1. Determine move effectiveness based on types (Water > Fire, Fire > Grass, Grass > Water, Electric > Water/Flying).
    2. Player attacks first.
    3. If Opponent survives, Opponent chooses a move from its pool (or a generic move if pool unknown) and attacks back.
    4. Calculate damage realistically (usually 10-40 HP depending on effectiveness, crits, and base power).
    5. Generate a short, exciting battle log in CHINESE (中文).
    6. Check if anyone faints (HP <= 0).

    Opponent Moves Available: ${opponentPokemon.moves.map(m => m.name).join(', ')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            logMessages: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of strings describing the turn events in Chinese."
            },
            damageToOpponent: {
              type: Type.INTEGER,
              description: "Damage dealt to the opponent pokemon."
            },
            damageToPlayer: {
              type: Type.INTEGER,
              description: "Damage dealt to the player pokemon by the opponent."
            },
            opponentMoveName: {
              type: Type.STRING,
              description: "The name of the move the opponent used."
            },
            isGameOver: {
              type: Type.BOOLEAN,
              description: "True if either pokemon faints."
            },
            winner: {
              type: Type.STRING,
              enum: ["player", "opponent"],
              description: "Who won, if game over.",
              nullable: true
            }
          },
          required: ["logMessages", "damageToOpponent", "damageToPlayer", "opponentMoveName", "isGameOver"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return result as TurnResult;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return simulateTurnFallback(playerMoveName);
  }
};

// Fallback logic in case API fails or key is missing
const simulateTurnFallback = (playerMove: string): TurnResult => {
  const pDmg = Math.floor(Math.random() * 20) + 10;
  const oDmg = Math.floor(Math.random() * 20) + 10;
  
  return {
    logMessages: [
      `你使用了 ${playerMove}! (API Unavailable)`,
      `对手使用了 撞击!`,
    ],
    damageToOpponent: pDmg,
    damageToPlayer: oDmg,
    opponentMoveName: "撞击",
    isGameOver: false
  };
};