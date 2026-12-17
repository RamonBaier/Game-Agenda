import { SERIES_LENGTH } from "../config/game.js";
const tripleDay = {
    id: "triple-day",
    name: "Trio do dia",
    description: "Conclua 3 quests no mesmo dia.",
    icon: "🔥",
    isEarned(quests) {
        const perDay = new Map();
        for (const q of quests) {
            if (q.status === "completed" && q.completedOn) {
                perDay.set(q.completedOn, (perDay.get(q.completedOn) ?? 0) + 1);
            }
        }
        return [...perDay.values()].some((count) => count >= 3);
    },
};
const perfectWeek = {
    id: "perfect-week",
    name: "Semana perfeita",
    description: "Conclua uma quest recorrente por 7 dias seguidos, sem falhar.",
    icon: "🏋️",
    isEarned(quests) {
        const series = new Map();
        for (const q of quests) {
            if (q.seriesId)
                series.set(q.seriesId, [...(series.get(q.seriesId) ?? []), q]);
        }
        return [...series.values()].some((list) => list.length === SERIES_LENGTH &&
            // "sem falhar" = todas concluídas até o dia marcado
            list.every((q) => q.status === "completed" && !!q.completedOn && q.completedOn <= q.date));
    },
};
// FUTURO: para criar uma nova medalha, crie o objeto acima e coloque nesta lista.
export const BADGES = [tripleDay, perfectWeek];
export function findNewBadges(alreadyEarned, quests) {
    return BADGES.filter((b) => !alreadyEarned.includes(b.id) && b.isEarned(quests)).map((b) => b.id);
}
