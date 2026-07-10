import { GRID_COLS, GRID_ROWS } from "../config/gameConfig";
import type {
  IngredientKind,
  NextRowPreviewSegment,
  Piece,
  PieceLength
} from "../models/PieceModel";
import { PIECE_LENGTHS } from "../models/PieceModel";
import { IdFactory } from "../utils/IdFactory";
import { SeededRandom } from "../utils/SeededRandom";
import type { DifficultyConfig } from "./DifficultySystem";
import { DifficultySystem } from "./DifficultySystem";

const NORMAL_INGREDIENT_KINDS = [
  "skewer",
  "sausage",
  "corn",
  "pepper",
  "mushroom",
  "meat",
  "tofu"
] as const satisfies readonly IngredientKind[];

export class RowSpawner {
  private readonly difficulty = new DifficultySystem();
  private readonly ids = new IdFactory();
  private readonly random: SeededRandom;

  constructor(seed = 1) {
    this.random = new SeededRandom(seed);
  }

  generateBottomRow(step: number): Piece[] {
    const config = this.difficulty.getConfigForStep(step);
    const occupiedCells = this.random.integer(config.minOccupiedCells, config.maxOccupiedCells);
    const lengths = this.shuffle(this.generateLengths(occupiedCells, config.lengthWeights));
    const columns = this.assignColumns(lengths);

    return lengths.map((length, index) => this.createPiece(columns[index], length, config));
  }

  previewFromPieces(pieces: Piece[]): NextRowPreviewSegment[] {
    return pieces.map(({ col, length }) => ({ col, length }));
  }

  getBottomRowIndex(): number {
    return GRID_ROWS - 1;
  }

  private generateLengths(
    targetOccupiedCells: number,
    lengthWeights: DifficultyConfig["lengthWeights"]
  ): PieceLength[] {
    const lengths: PieceLength[] = [];
    let remainingCells = Math.min(Math.max(0, targetOccupiedCells), GRID_COLS);

    while (remainingCells > 0) {
      const allowedLengths = PIECE_LENGTHS.filter((length) => length <= remainingCells);
      const length = this.pickWeightedLength(allowedLengths, lengthWeights);
      lengths.push(length);
      remainingCells -= length;
    }

    return lengths;
  }

  private assignColumns(lengths: PieceLength[]): number[] {
    const totalOccupiedCells = lengths.reduce((sum, length) => sum + length, 0);
    const totalEmptyCells = GRID_COLS - totalOccupiedCells;
    const gapCount = lengths.length + 1;
    const gaps = Array.from({ length: gapCount }, () => 0);

    for (let remainingGaps = totalEmptyCells; remainingGaps > 0; remainingGaps -= 1) {
      gaps[this.random.integer(0, gapCount - 1)] += 1;
    }

    let nextCol = gaps[0];
    return lengths.map((length, index) => {
      const col = nextCol;
      nextCol += length + gaps[index + 1];
      return col;
    });
  }

  private createPiece(col: number, length: PieceLength, config: DifficultyConfig): Piece {
    if (length <= 2 && this.random.next() < config.hardChance) {
      return {
        id: this.ids.next("hard"),
        row: this.getBottomRowIndex(),
        col,
        length,
        kind: "hard",
        draggable: false,
        hard: true
      };
    }

    if (length === 1 && this.random.next() < config.collectableChance) {
      return {
        id: this.ids.next("token"),
        row: this.getBottomRowIndex(),
        col,
        length,
        kind: "token",
        draggable: false,
        collectable: true
      };
    }

    return {
      id: this.ids.next("piece"),
      row: this.getBottomRowIndex(),
      col,
      length,
      kind: this.pickNormalIngredientKind(),
      draggable: true
    };
  }

  private pickWeightedLength(
    allowedLengths: readonly PieceLength[],
    lengthWeights: DifficultyConfig["lengthWeights"]
  ): PieceLength {
    const totalWeight = allowedLengths.reduce(
      (sum, length) => sum + Math.max(0, lengthWeights[length]),
      0
    );

    if (totalWeight <= 0) {
      return allowedLengths[0];
    }

    let roll = this.random.next() * totalWeight;
    for (const length of allowedLengths) {
      roll -= Math.max(0, lengthWeights[length]);
      if (roll <= 0) {
        return length;
      }
    }

    return allowedLengths[allowedLengths.length - 1];
  }

  private pickNormalIngredientKind(): (typeof NORMAL_INGREDIENT_KINDS)[number] {
    return NORMAL_INGREDIENT_KINDS[this.random.integer(0, NORMAL_INGREDIENT_KINDS.length - 1)];
  }

  private shuffle<T>(items: readonly T[]): T[] {
    const shuffled = [...items];

    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = this.random.integer(0, index);
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    return shuffled;
  }
}
