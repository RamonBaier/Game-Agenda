import { Difficulty } from "../models/types.js";

// Todas as "regras numéricas" do jogo ficam aqui, fáceis de ajustar.
export const XP_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 15,
  medium: 40,
  hard: 90,
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: "Fácil",
  medium: "Médio",
  hard: "Difícil",
};

// XP necessário para sair do nível N: round(LEVEL_BASE_XP * N ^ LEVEL_EXPONENT)
export const LEVEL_BASE_XP = 100;
export const LEVEL_EXPONENT = 1.2;

// Quantidade de dias de uma quest recorrente (usada na medalha "Semana Perfeita")
export const SERIES_LENGTH = 7;
