import { LEVEL_BASE_XP, LEVEL_EXPONENT } from "../config/game.js";
export function xpToNextLevel(level) {
    return Math.round(LEVEL_BASE_XP * Math.pow(level, LEVEL_EXPONENT));
}
export function getLevelInfo(totalXp) {
    let level = 1;
    let remaining = totalXp;
    while (remaining >= xpToNextLevel(level)) {
        remaining -= xpToNextLevel(level);
        level++;
    }
    const xpNeeded = xpToNextLevel(level);
    return { level, xpInLevel: remaining, xpNeeded, percent: Math.round((remaining / xpNeeded) * 100) };
}
