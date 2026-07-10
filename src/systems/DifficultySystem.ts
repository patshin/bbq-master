import type { PieceLength } from "../models/PieceModel";

export type DifficultyConfig = {
  minOccupiedCells: number;
  maxOccupiedCells: number;
  lengthWeights: Record<PieceLength, number>;
  collectableChance: number;
  hardChance: number;
  moveCost: number;
  multiplier: number;
};

const DIFFICULTY_TABLE: Array<{ minStep: number; config: DifficultyConfig }> = [
  {
    minStep: 700,
    config: {
      minOccupiedCells: 5,
      maxOccupiedCells: 7,
      lengthWeights: { 1: 16, 2: 30, 3: 36, 4: 18 },
      collectableChance: 0.24,
      hardChance: 0.06,
      moveCost: 3,
      multiplier: 1.7
    }
  },
  {
    minStep: 300,
    config: {
      minOccupiedCells: 4,
      maxOccupiedCells: 6,
      lengthWeights: { 1: 22, 2: 36, 3: 30, 4: 12 },
      collectableChance: 0.22,
      hardChance: 0.04,
      moveCost: 2,
      multiplier: 1.4
    }
  },
  {
    minStep: 150,
    config: {
      minOccupiedCells: 3,
      maxOccupiedCells: 6,
      lengthWeights: { 1: 28, 2: 42, 3: 24, 4: 6 },
      collectableChance: 0.2,
      hardChance: 0.02,
      moveCost: 1,
      multiplier: 1.2
    }
  },
  {
    minStep: 50,
    config: {
      minOccupiedCells: 3,
      maxOccupiedCells: 5,
      lengthWeights: { 1: 30, 2: 38, 3: 22, 4: 10 },
      collectableChance: 0.18,
      hardChance: 0.01,
      moveCost: 1,
      multiplier: 1.1
    }
  },
  {
    minStep: 0,
    config: {
      minOccupiedCells: 2,
      maxOccupiedCells: 4,
      lengthWeights: { 1: 32, 2: 34, 3: 22, 4: 12 },
      collectableChance: 0.16,
      hardChance: 0,
      moveCost: 1,
      multiplier: 1
    }
  }
];

export class DifficultySystem {
  getConfigForStep(step: number): DifficultyConfig {
    const normalizedStep = Math.max(0, Math.floor(step));
    const tier = DIFFICULTY_TABLE.find(({ minStep }) => normalizedStep >= minStep);

    if (!tier) {
      return { ...DIFFICULTY_TABLE[DIFFICULTY_TABLE.length - 1].config };
    }

    return {
      ...tier.config,
      lengthWeights: { ...tier.config.lengthWeights }
    };
  }
}
