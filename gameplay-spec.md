# gameplay-spec.md

This root file is the entry point for gameplay rules.

The canonical full specification lives in [`docs/gameplay-spec.md`](docs/gameplay-spec.md). Keep that file as the single source of truth for implementation details, algorithms, module responsibilities, test guidance, and milestone scope.

## Latest Gameplay Snapshot

- UI/UX must treat these five original design comps as the source of truth: `docs/reference/ui-01-gameplay.png`, `docs/reference/ui-02-home.png`, `docs/reference/ui-03-reward.png`, `docs/reference/ui-04-pause.png`, and `docs/reference/ui-05-result.png`.
- Implement the 9:16 portrait composition, warm barbecue theme, wooden background, cream panels, gold-orange title treatment, thick rounded outlined buttons, dog chef mascot area, score bubble, right-side level/rank/multiplier/score card, task and energy bars, dual tool buttons, 8x10 board, next-row shadow preview, bottom navigation, reward popup, pause popup, and result screen style as closely as possible to those comps.
- Do not continue with generic UI, sci-fi/warehouse UI, plain solid rectangles, browser-default typography, a match-3 icon board, or an icon queue for the next row.
- The game is not match-3, not ordinary tile swapping, not adjacent icon exchange, and not a single-cell vegetable icon board.
- The board is 8 columns by 10 rows.
- `row 0` is the top, `row 9` is the bottom, `col 0` is the left, and `col 7` is the right.
- `INITIAL_GENERATED_ROWS = 2`.
- A new game clears the board, generates only 2 initial ingredient rows near the bottom, normally `row 8` and `row 9`, then calls `settleGravityUntilStable()`.
- The player drags horizontal long-strip ingredient `piece` objects.
- Every ordinary ingredient `piece` occupies continuous cells on exactly one row.
- `length` is limited to `1 | 2 | 3 | 4`.
- Length 5 or longer pieces are forbidden, even when the UI art makes a strip look visually long.
- A length-4 ingredient is one complete `piece`, not 4 independent icons.
- Ordinary ingredient pieces move horizontally only. They cannot move vertically, rotate, overlap, or leave the board.
- Ordinary ingredient pieces are affected by gravity.
- Gravity direction is downward, meaning row index increases.
- A piece may fall by one row only when `piece.row + 1 < GRID_ROWS` and every cell below its full horizontal footprint from `piece.col` through `piece.col + piece.length - 1` is empty.
- Pieces fall as whole pieces and never split while falling.
- `settleGravityUntilStable()` processes pieces from bottom to top, repeatedly drops any piece that can fall by one row, and stops only when no piece can continue falling.
- Every board mutation must settle gravity: new game setup, valid horizontal move, full-row clear, bottom-row shift/insert, Fragment Tool, and Sweep Tool.
- A full row is any row whose 8 cells are all occupied.
- Full-row clearing removes whole pieces in that row, then calls `settleGravityUntilStable()`.
- After every valid move, the board is pushed upward and the already prepared `nextRowPieces` are inserted at `row 9`.
- After a valid move, after a clear, and after bottom-row insertion, repeat `clear + settle` until no full row remains.
- Overflow above the top row is the lose condition.
- The main mode is endless score attack, with no win condition.
- The "Next" UI is a next-row preview, not an icon queue.
- The next-row preview renders semi-transparent horizontal ghost bars using only `col` and `length`.
- Each preview ghost bar must match the `col` and `length` of the next inserted row exactly.
- The UI theme must follow the five original `/docs/reference` comps as the UI/UX source of truth while keeping implementation assets original and project-owned.

## Turn Flow Snapshot

One valid move resolves in this order:

1. Check energy.
2. Move the selected piece horizontally.
3. Consume energy.
4. `steps += 1`.
5. Call `settleGravityUntilStable()`.
6. Check full rows.
7. Clear full rows.
8. Call `settleGravityUntilStable()`.
9. Continue `clear + settle` chains until no full rows remain.
10. Insert the current `nextRowPieces`: shift up, check overflow, then insert at `row 9`.
11. Call `settleGravityUntilStable()`.
12. Check full rows.
13. Clear full rows.
14. Call `settleGravityUntilStable()`.
15. Continue `clear + settle` chains until no full rows remain.
16. Generate new `nextRowPieces`.
17. Update `nextRowPreview`.
18. Enter reward / lose / playing according to task and overflow state.

## Canonical Data Shapes

```ts
type PieceLength = 1 | 2 | 3 | 4;

const INITIAL_GENERATED_ROWS = 2;

type IngredientKind =
  | "skewer"
  | "sausage"
  | "corn"
  | "pepper"
  | "mushroom"
  | "meat"
  | "tofu"
  | "token"
  | "hard";

type Piece = {
  id: string;
  row: number;
  col: number;
  length: PieceLength;
  kind: IngredientKind;
  draggable: boolean;
  collectable?: boolean;
  hard?: boolean;
};

type NextRowPreviewSegment = {
  col: number;
  length: 1 | 2 | 3 | 4;
};

type NextRowPreview = NextRowPreviewSegment[];
```
