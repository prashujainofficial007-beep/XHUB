import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GameState, RodId } from "../types";

const AI_MODEL = 'gemini-2.5-flash';

// Define the response schema for the hint
const hintSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    fromRod: {
      type: Type.INTEGER,
      description: "The index of the rod (0, 1, or 2) to move the disk FROM.",
    },
    toRod: {
      type: Type.INTEGER,
      description: "The index of the rod (0, 1, or 2) to move the disk TO.",
    },
    reason: {
      type: Type.STRING,
      description: "A short, encouraging explanation of why this is the best move.",
    },
  },
  required: ["fromRod", "toRod", "reason"],
};

export const getNextMoveHint = async (gameState: GameState): Promise<{ fromRod: RodId; toRod: RodId; reason: string } | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key provided for Gemini.");
    return null;
  }

  const ai = new GoogleGenAI({ apiKey });

  // Construct a clear representation of the board state
  const boardDescription = `
    The game is Tower of Hanoi.
    Goal: Move all disks from Rod 0 to Rod 2.
    Current Board State:
    Rod 0: [${gameState.rods[0].map(d => d.size).join(', ')}] (Top is last)
    Rod 1: [${gameState.rods[1].map(d => d.size).join(', ')}] (Top is last)
    Rod 2: [${gameState.rods[2].map(d => d.size).join(', ')}] (Top is last)
    
    Total Disks: ${gameState.diskCount}
  `;

  try {
    const response = await ai.models.generateContent({
      model: AI_MODEL,
      contents: `
        You are a Tower of Hanoi solver engine. 
        Analyze the board state and determine the optimal next move to solve the puzzle in the minimum number of steps.
        ${boardDescription}
        Return JSON with 'fromRod', 'toRod', and 'reason'.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: hintSchema,
        systemInstruction: "You are a helpful game assistant. Always ensure the move is legal (cannot place larger disk on smaller). Priority is moving the stack to the rightmost rod (Rod 2).",
      }
    });

    const text = response.text;
    if (!text) return null;

    const hint = JSON.parse(text);
    return {
        fromRod: hint.fromRod as RodId,
        toRod: hint.toRod as RodId,
        reason: hint.reason
    };

  } catch (error) {
    console.error("Error fetching hint from Gemini:", error);
    return null;
  }
};
