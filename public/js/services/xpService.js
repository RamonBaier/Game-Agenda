import { XP_BY_DIFFICULTY } from "../config/game.js";
// FUTURO: para criar bônus (ex.: "acordou cedo = XP em dobro"), basta adicionar uma regra aqui.
// Exemplo:
//   { id: "early-bird", description: "XP x2 se concluída antes das 08:00",
//     apply: (xp, ctx) => (ctx.completedAt.getHours() < 8 ? xp * 2 : xp) }
export const xpRules = [];
export function calculateXp(quest, completedAt = new Date()) {
    const base = XP_BY_DIFFICULTY[quest.difficulty];
    return xpRules.reduce((xp, rule) => rule.apply(xp, { quest, completedAt }), base);
}
