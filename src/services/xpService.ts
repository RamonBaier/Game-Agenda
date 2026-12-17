import { XP_BY_DIFFICULTY } from "../config/game.js";
import { Quest } from "../models/types.js";

export interface XpContext {
  quest: Quest;
  completedAt: Date;
}

// Cada regra recebe o XP calculado até agora e devolve o novo valor.
export interface XpRule {
  id: string;
  description: string;
  apply(currentXp: number, ctx: XpContext): number;
}

// FUTURO: para criar bônus (ex.: "acordou cedo = XP em dobro"), basta adicionar uma regra aqui.
// Exemplo:
//   { id: "early-bird", description: "XP x2 se concluída antes das 08:00",
//     apply: (xp, ctx) => (ctx.completedAt.getHours() < 8 ? xp * 2 : xp) }
export const xpRules: XpRule[] = [];

export function calculateXp(quest: Quest, completedAt: Date = new Date()): number {
  const base = XP_BY_DIFFICULTY[quest.difficulty];
  return xpRules.reduce((xp, rule) => rule.apply(xp, { quest, completedAt }), base);
}
