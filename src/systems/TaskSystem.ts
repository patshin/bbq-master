import { TASK_GOAL, TASK_REWARD_ENERGY } from "../config/gameConfig";

export type TaskCollectResult = {
  collectedTokens: number;
  taskProgress: number;
  taskGoal: number;
  completed: boolean;
};

export type TaskRewardResult = {
  claimed: boolean;
  energyReward: number;
  taskProgress: number;
};

export class TaskSystem {
  private progress = 0;

  getProgress(): number {
    return this.progress;
  }

  getGoal(): number {
    return TASK_GOAL;
  }

  collect(amount = 1): number {
    return this.collectTokens(amount).taskProgress;
  }

  collectTokens(count: number): TaskCollectResult {
    const collectedTokens = Math.max(0, Math.floor(count));
    this.progress = Math.min(TASK_GOAL, this.progress + collectedTokens);

    return {
      collectedTokens,
      taskProgress: this.progress,
      taskGoal: TASK_GOAL,
      completed: this.isComplete()
    };
  }

  isComplete(): boolean {
    return this.progress >= TASK_GOAL;
  }

  claimReward(): TaskRewardResult {
    if (!this.isComplete()) {
      return {
        claimed: false,
        energyReward: 0,
        taskProgress: this.progress
      };
    }

    this.progress = 0;

    return {
      claimed: true,
      energyReward: TASK_REWARD_ENERGY,
      taskProgress: this.progress
    };
  }

  reset(): void {
    this.progress = 0;
  }
}
