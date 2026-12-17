import { SERIES_LENGTH } from "../config/game.js";
import { CompleteResult, Quest, QuestInput, QuestStatus } from "../models/types.js";
import { newId, questRepo, userRepo } from "../storage/repository.js";
import { findNewBadges } from "./badges.js";
import { addDays, sortKey, todayString } from "./dateUtils.js";
import { getLevelInfo } from "./levelService.js";
import { calculateXp } from "./xpService.js";

function validate(input: QuestInput): void {
  if (!input.title.trim()) throw new Error("Informe o título da quest.");
  if (!input.date) throw new Error("Informe a data.");
  if (!input.time) throw new Error("Informe a hora.");
  if (!input.description.trim()) throw new Error("Informe a descrição.");
}

export function listQuests(userId: string, status: QuestStatus): Quest[] {
  const list = questRepo.all().filter((q) => q.userId === userId && q.status === status);
  list.sort((a, b) => sortKey(a).localeCompare(sortKey(b))); // da mais próxima para a mais distante
  return list;
}

export function listTodayQuests(userId: string): Quest[] {
  const today = todayString();
  return listQuests(userId, "pending").filter((q) => q.date === today);
}

export function createQuest(userId: string, input: QuestInput, repeatWeek: boolean): void {
  validate(input);
  const base = { ...input, title: input.title.trim(), description: input.description.trim() };

  if (!repeatWeek) {
    questRepo.add({ id: newId(), userId, status: "pending", ...base });
    return;
  }
  // Quest recorrente: cria uma quest por dia durante 7 dias, ligadas pelo mesmo seriesId.
  const seriesId = newId();
  const series: Quest[] = Array.from({ length: SERIES_LENGTH }, (_, i) => ({
    id: newId(),
    userId,
    status: "pending" as const,
    ...base,
    date: addDays(input.date, i),
    seriesId,
    seriesTotal: SERIES_LENGTH,
  }));
  questRepo.add(...series);
}

export function updateQuest(questId: string, input: QuestInput): void {
  validate(input);
  const quest = questRepo.find(questId);
  if (!quest) throw new Error("Quest não encontrada.");
  questRepo.update({ ...quest, ...input, title: input.title.trim(), description: input.description.trim() });
}

export function deleteQuest(questId: string): void {
  questRepo.remove(questId);
}

export function completeQuest(userId: string, questId: string): CompleteResult {
  const quest = questRepo.find(questId);
  const user = userRepo.find(userId);
  if (!quest || !user) throw new Error("Quest ou usuário não encontrado.");
  if (quest.status === "completed") throw new Error("Essa quest já foi concluída.");

  const now = new Date();
  const xpGained = calculateXp(quest, now);
  questRepo.update({ ...quest, status: "completed", completedOn: todayString(), xpEarned: xpGained });

  // Recalcula nível e medalhas com a quest já concluída
  const levelBefore = getLevelInfo(user.xp).level;
  const newXp = user.xp + xpGained;
  const newBadges = findNewBadges(user.badges, questRepo.all().filter((q) => q.userId === userId));
  userRepo.update({ ...user, xp: newXp, badges: [...user.badges, ...newBadges] });

  const newLevel = getLevelInfo(newXp).level;
  return { xpGained, leveledUp: newLevel > levelBefore, newLevel, newBadges };
}
