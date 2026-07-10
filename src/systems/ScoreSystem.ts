import { BASE_SCORE_PER_ROW } from "../config/gameConfig";
import { DifficultySystem } from "./DifficultySystem";

export type ClearFeedbackLevel = "none" | "normal" | "combo" | "strong";

export type ScoreClearResult = {
  clearedRowCount: number;
  multiplier: number;
  scoreGain: number;
  totalScore: number;
  comboText: string | null;
  feedbackLevel: ClearFeedbackLevel;
};

export class ScoreSystem {
  private score = 0;
  private readonly difficulty = new DifficultySystem();

  getScore(): number {
    return this.score;
  }

  calculateClearScore(step: number, clearedRowCount: number): number {
    if (clearedRowCount <= 0) {
      return 0;
    }

    const { multiplier } = this.difficulty.getConfigForStep(step);
    return Math.round(BASE_SCORE_PER_ROW * multiplier * clearedRowCount);
  }

  resolveClearScore(step: number, clearedRowCount: number): ScoreClearResult {
    const normalizedClearedRowCount = Math.max(0, Math.floor(clearedRowCount));
    const { multiplier } = this.difficulty.getConfigForStep(step);
    const scoreGain =
      normalizedClearedRowCount > 0
        ? Math.round(BASE_SCORE_PER_ROW * multiplier * normalizedClearedRowCount)
        : 0;

    if (scoreGain > 0) {
      this.score += scoreGain;
    }

    return {
      clearedRowCount: normalizedClearedRowCount,
      multiplier,
      scoreGain,
      totalScore: this.score,
      ...getClearFeedback(normalizedClearedRowCount)
    };
  }

  addScore(amount: number): number {
    this.score += Math.max(0, Math.round(amount));
    return this.score;
  }

  reset(): void {
    this.score = 0;
  }
}

function getClearFeedback(clearedRowCount: number): {
  comboText: string | null;
  feedbackLevel: ClearFeedbackLevel;
} {
  if (clearedRowCount <= 0) {
    return { comboText: null, feedbackLevel: "none" };
  }

  if (clearedRowCount === 1) {
    return { comboText: null, feedbackLevel: "normal" };
  }

  if (clearedRowCount === 2) {
    return { comboText: "连烤 x2", feedbackLevel: "combo" };
  }

  return { comboText: `连烤 x${clearedRowCount}`, feedbackLevel: "strong" };
}
