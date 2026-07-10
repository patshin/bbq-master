import { describe, expect, it } from "vitest";
import { BASE_SCORE_PER_ROW, INITIAL_ENERGY, MAX_ENERGY, TASK_GOAL, TASK_REWARD_ENERGY } from "../config/gameConfig";
import { EnergySystem } from "./EnergySystem";
import { ScoreSystem } from "./ScoreSystem";
import { TaskSystem } from "./TaskSystem";

describe("ScoreSystem", () => {
  it("calculates the base score for a single cleared row", () => {
    const scoreSystem = new ScoreSystem();

    expect(scoreSystem.calculateClearScore(0, 1)).toBe(BASE_SCORE_PER_ROW);
  });

  it("applies the difficulty multiplier and row count", () => {
    const scoreSystem = new ScoreSystem();

    expect(scoreSystem.calculateClearScore(700, 4)).toBe(1632);
  });

  it("tracks total score and combo feedback for multi-row clears", () => {
    const scoreSystem = new ScoreSystem();

    const result = scoreSystem.resolveClearScore(0, 2);

    expect(result.scoreGain).toBe(BASE_SCORE_PER_ROW * 2);
    expect(result.totalScore).toBe(BASE_SCORE_PER_ROW * 2);
    expect(result.comboText).toBe("连烤 x2");
    expect(result.feedbackLevel).toBe("combo");
  });
});

describe("EnergySystem", () => {
  it("starts full and spends only when enough energy is available", () => {
    const energySystem = new EnergySystem();

    expect(energySystem.getEnergy()).toBe(INITIAL_ENERGY);
    expect(energySystem.getMaxEnergy()).toBe(MAX_ENERGY);

    const result = energySystem.spendForValidMove(0);

    expect(result.spent).toBe(true);
    expect(result.cost).toBe(1);
    expect(result.energy).toBe(INITIAL_ENERGY - 1);
  });

  it("blocks spending when energy is insufficient", () => {
    const energySystem = new EnergySystem();
    energySystem.setEnergy(0);

    const result = energySystem.spendForValidMove(0);

    expect(result.spent).toBe(false);
    expect(result.reason).toBe("insufficient_energy");
    expect(result.energy).toBe(0);
    expect(energySystem.isDepleted()).toBe(true);
  });

  it("clamps added energy to the max", () => {
    const energySystem = new EnergySystem();
    energySystem.setEnergy(MAX_ENERGY - 2);

    expect(energySystem.addEnergy(10)).toBe(MAX_ENERGY);
  });
});

describe("TaskSystem", () => {
  it("completes when collected tokens reach the task goal", () => {
    const taskSystem = new TaskSystem();

    expect(taskSystem.collectTokens(TASK_GOAL - 1)).toMatchObject({
      taskProgress: TASK_GOAL - 1,
      completed: false
    });

    expect(taskSystem.collectTokens(1)).toMatchObject({
      taskProgress: TASK_GOAL,
      completed: true
    });
  });

  it("claims the reward and resets progress", () => {
    const taskSystem = new TaskSystem();
    taskSystem.collectTokens(TASK_GOAL);

    const reward = taskSystem.claimReward();

    expect(reward).toEqual({
      claimed: true,
      energyReward: TASK_REWARD_ENERGY,
      taskProgress: 0
    });
    expect(taskSystem.getProgress()).toBe(0);
  });
});
