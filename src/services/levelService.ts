import { LEVEL_BASE_XP, LEVEL_EXPONENT } from "../config/game.js";

export interface LevelInfo {
  level: number;
  xpInLevel: number; // XP já feito dentro do nível atual
  xpNeeded: number; // XP total para completar o nível atual
  percent: number; // 0 a 100
}

export function xpToNextLevel(level: number): number {
  return Math.round(LEVEL_BASE_XP * Math.pow(level, LEVEL_EXPONENT));
}

export function getLevelInfo(totalXp: number): LevelInfo {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpToNextLevel(level)) {
    remaining -= xpToNextLevel(level);
    level++;
  }
  const xpNeeded = xpToNextLevel(level);
  return { level, xpInLevel: remaining, xpNeeded, percent: Math.round((remaining / xpNeeded) * 100) };
}
