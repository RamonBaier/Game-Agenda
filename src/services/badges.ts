import { SERIES_LENGTH } from "../config/game.js";
import { Quest } from "../models/types.js";

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  // Recebe todas as quests do usuário e diz se a medalha foi conquistada.
  isEarned(quests: Quest[]): boolean;
}

const tripleDay: BadgeDefinition = {
  id: "triple-day",
  name: "Trio do dia",
  description: "Conclua 3 quests no mesmo dia.",
  icon: "🔥",
  isEarned(quests) {
    const perDay = new Map<string, number>();
    for (const q of quests) {
      if (q.status === "completed" && q.completedOn) {
        perDay.set(q.completedOn, (perDay.get(q.completedOn) ?? 0) + 1);
      }
    }
    return [...perDay.values()].some((count) => count >= 3);
  },
};

const perfectWeek: BadgeDefinition = {
  id: "perfect-week",
  name: "Semana perfeita",
  description: "Conclua uma quest recorrente por 7 dias seguidos, sem falhar.",
  icon: "🏋️",
  isEarned(quests) {
    const series = new Map<string, Quest[]>();
    for (const q of quests) {
      if (q.seriesId) series.set(q.seriesId, [...(series.get(q.seriesId) ?? []), q]);
    }
    return [...series.values()].some(
      (list) =>
        list.length === SERIES_LENGTH &&
        // "sem falhar" = todas concluídas até o dia marcado
        list.every((q) => q.status === "completed" && !!q.completedOn && q.completedOn <= q.date),
    );
  },
};

// FUTURO: para criar uma nova medalha, crie o objeto acima e coloque nesta lista.
export const BADGES: BadgeDefinition[] = [tripleDay, perfectWeek];

export function findNewBadges(alreadyEarned: string[], quests: Quest[]): string[] {
  return BADGES.filter((b) => !alreadyEarned.includes(b.id) && b.isEarned(quests)).map((b) => b.id);
}
