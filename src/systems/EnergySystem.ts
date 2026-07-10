import { INITIAL_ENERGY, MAX_ENERGY } from "../config/gameConfig";
import { DifficultySystem } from "./DifficultySystem";

export type EnergySpendBlockReason = "insufficient_energy" | null;

export type EnergySpendResult = {
  spent: boolean;
  cost: number;
  energy: number;
  reason: EnergySpendBlockReason;
};

export class EnergySystem {
  private energy = INITIAL_ENERGY;
  private readonly difficulty = new DifficultySystem();

  getEnergy(): number {
    return this.energy;
  }

  getMaxEnergy(): number {
    return MAX_ENERGY;
  }

  getMoveCost(step: number): number {
    return this.difficulty.getConfigForStep(step).moveCost;
  }

  canSpend(amount: number): boolean {
    return amount >= 0 && this.energy >= amount;
  }

  canAffordMove(step: number): boolean {
    return this.canSpend(this.getMoveCost(step));
  }

  spend(amount: number): boolean {
    const cost = Math.max(0, Math.floor(amount));
    if (!this.canSpend(cost)) {
      return false;
    }

    this.energy -= cost;
    return true;
  }

  spendForValidMove(step: number): EnergySpendResult {
    const cost = this.getMoveCost(step);
    if (!this.spend(cost)) {
      return {
        spent: false,
        cost,
        energy: this.energy,
        reason: "insufficient_energy"
      };
    }

    return {
      spent: true,
      cost,
      energy: this.energy,
      reason: null
    };
  }

  addEnergy(amount: number): number {
    this.energy = clampEnergy(this.energy + Math.max(0, Math.floor(amount)));
    return this.energy;
  }

  setEnergy(amount: number): number {
    this.energy = clampEnergy(Math.floor(amount));
    return this.energy;
  }

  isDepleted(): boolean {
    return this.energy <= 0;
  }

  reset(): void {
    this.energy = INITIAL_ENERGY;
  }
}

function clampEnergy(amount: number): number {
  return Math.min(MAX_ENERGY, Math.max(0, amount));
}
