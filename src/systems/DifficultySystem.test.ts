import { describe, expect, it } from "vitest";
import { PIECE_LENGTHS } from "../models/PieceModel";
import { DifficultySystem } from "./DifficultySystem";

describe("DifficultySystem", () => {
  it("keeps all row spawn weights limited to piece lengths 1/2/3/4", () => {
    const difficulty = new DifficultySystem();

    for (const step of [0, 50, 150, 300, 700]) {
      const config = difficulty.getConfigForStep(step);

      expect(Object.keys(config.lengthWeights).map(Number).sort()).toEqual([...PIECE_LENGTHS]);
      expect(config.maxOccupiedCells).toBeLessThan(8);
    }
  });

  it("keeps move cost gentle for the first 300 steps and escalates later", () => {
    const difficulty = new DifficultySystem();

    expect(difficulty.getConfigForStep(0).moveCost).toBe(1);
    expect(difficulty.getConfigForStep(49).moveCost).toBe(1);
    expect(difficulty.getConfigForStep(150).moveCost).toBe(1);
    expect(difficulty.getConfigForStep(299).moveCost).toBe(1);
    expect(difficulty.getConfigForStep(300).moveCost).toBe(2);
    expect(difficulty.getConfigForStep(699).moveCost).toBe(2);
    expect(difficulty.getConfigForStep(700).moveCost).toBe(3);
  });

  it("favours length 1/2 at the start and raises length 3/4 later", () => {
    const difficulty = new DifficultySystem();
    const opening = difficulty.getConfigForStep(0).lengthWeights;
    const late = difficulty.getConfigForStep(700).lengthWeights;

    expect(opening[1] + opening[2]).toBeGreaterThan(opening[3] + opening[4]);
    expect(late[3] + late[4]).toBeGreaterThan(opening[3] + opening[4]);
  });
});
