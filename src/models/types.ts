export type Difficulty = "easy" | "medium" | "hard";
export type QuestStatus = "pending" | "completed";

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  name: string;
  age: number;
  avatar?: string; // imagem em base64 (data URL); se vazio usamos a inicial do nome
  xp: number; // XP total acumulado (o nível é calculado a partir dele)
  badges: string[]; // ids das medalhas conquistadas
  createdAt: string;
}

export interface Quest {
  id: string;
  userId: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  difficulty: Difficulty;
  description: string;
  status: QuestStatus;
  completedOn?: string; // YYYY-MM-DD (dia em que foi concluída)
  xpEarned?: number;
  seriesId?: string; // preenchido em quests recorrentes (mesma série)
  seriesTotal?: number; // quantas quests a série tem
}

export interface QuestInput {
  title: string;
  date: string;
  time: string;
  difficulty: Difficulty;
  description: string;
}

export interface CompleteResult {
  xpGained: number;
  leveledUp: boolean;
  newLevel: number;
  newBadges: string[];
}
