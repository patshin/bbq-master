## Project Mission

Build an original, functional-equivalent puzzle game prototype inspired only by abstract gameplay mechanics.

The goal is not to clone an existing game's name, characters, art, UI text, music, sound effects, branding, event theme, shop layout, leaderboard naming, or recognizable visual expression.

The prototype should reproduce only the abstract gameplay structure:

- 8×10 grid
- Horizontal draggable long-strip ingredient pieces
- Full-row clearing
- Global gravity settling after every board mutation
- Bottom row spawning
- Board pushed upward after valid moves
- Overflow lose condition
- Score, steps, multiplier, energy, and simple resource collection
- Optional tools such as split and clear-type tools

All visual, audio, naming, theme, and UI expression must be original.

---

## Originality Rules

Do not copy or keep:

- Original game title
- Original event name
- Original characters
- Any reference game's food / skewer / barbecue themed art
- Original UI copy
- Original button layout if visually recognizable
- Original icons
- Original sound effects
- Original music
- Original shop / reward popup style
- Original leaderboard naming
- Any screenshot, extracted frame, or copied asset from reference material

Keep only these abstract mechanics:

- Abstract 8×10 grid
- Horizontal sliding block mechanic
- Row-fill clearing rule
- Global gravity settling after every board mutation
- Bottom row spawn and upward pressure
- Energy cost per move
- Score multiplier by step count
- Resource token collection
- Tool concepts expressed with original names and visuals

Use the original project UI comps in `/docs/reference` as the UI/UX source of truth, while keeping all implementation assets original and project-owned. Do not cut, trace, crop, import, or reuse pixels from external reference material.

This is not a match-3 game, not a tile-swapping game, not a board of independent single-cell vegetable icons, and not a queue of upcoming icons. The player manipulates horizontal multi-cell ingredient pieces on fixed rows.

---

## Canonical Specs

The canonical gameplay specification is:

`/docs/gameplay-spec.md`

The canonical UI/layout specification is:

`/docs/ui-layout-spec.md`

The root `/gameplay-spec.md` is only an entry pointer and must not be treated as the full source of truth.

---

## UI/UX Source Of Truth

This project's UI must strictly reference the five original design comps in `/docs/reference`:

- `ui-01-gameplay.png`
- `ui-02-home.png`
- `ui-03-reward.png`
- `ui-04-pause.png`
- `ui-05-result.png`

These comps are the current UI/UX source of truth. Implement the UI as close to 1:1 as practical:

- Portrait 9:16 composition
- Warm barbecue theme
- Wooden background
- Cream cards
- Gold-orange title treatment
- Thick rounded outlined buttons
- Top title / currency / function button layout
- Dog chef mascot area
- Target score bubble
- Right-side level / rank / multiplier / score card
- Task bar
- Energy bar
- Dual tool buttons
- 8×10 main board
- Next-row shadow preview strip
- Bottom back / shop / navigation buttons
- Reward popup, pause popup, and result page overall style

Forbidden:

- Do not continue using generic UI.
- Do not use a sci-fi warehouse theme.
- Do not replace the wooden / cream panels from the comps with plain solid rectangles.
- Do not use browser-default typography.
- Do not render the main board as an ordinary match-3 icon board.
- Do not render "Next" as an icon queue.

---

## Recommended Tech Stack

Use:

- Vite
- TypeScript
- Phaser 3

Do not use React unless the existing project already uses it.

The prototype should run locally in a browser.

Expected commands:

```bash
npm install
npm run dev
npm run build
````

If test tooling exists, also support:

```bash
npm test
```

---

## Coding Principles

Prioritize a working gameplay loop over polish.

Implement in small, verifiable steps.

Do not add complex meta systems before the core loop works.

Avoid hardcoded magic values inside logic files. Put tunable values in config.

Separate:

* Game state
* Board logic
* Rendering
* Input
* Scoring
* Difficulty
* Effects

Do not mix core board rules directly inside Phaser rendering code unless it is a very small MVP file.

Use deterministic logic where possible.

Prefer pure functions for board operations.

---

## MVP Gameplay Specification

### Board

* Grid size: 8 columns × 10 rows
* Coordinates:

  * row 0 = top
  * row 9 = bottom
  * col 0 = left
  * col 7 = right
* Pieces occupy continuous horizontal cells on one row.
* Pieces have length 1, 2, 3, or 4.
* A length-4 ingredient is one complete piece occupying 4 continuous cells, not 4 independent icons.
* Length 5 or longer pieces are forbidden, even if the UI art makes a piece look visually longer.
* MVP does not need vertical pieces.
* MVP does not need rotation.
* All ordinary ingredient pieces are affected by gravity.
* Every board mutation must call `settleGravityUntilStable()` until no piece can continue falling.
* Full-row clearing must apply `settleGravityUntilStable()` afterward.

### Initial Board Generation

```ts
const INITIAL_GENERATED_ROWS = 2;
```

New game setup:

* Clear the board.
* Generate only 2 initial ingredient rows.
* Initial pieces may appear only near the bottom, normally `row 8` and `row 9`.
* Do not initialize 4 rows, 5 rows, or half-screen food.
* After initialization, call `settleGravityUntilStable()`.
* Generate `nextRowPieces`.
* Generate `nextRowPreview`.
* `nextRowPreview` shows only shadow bars and is not inserted into the board.

### Piece Rules

Each piece should have:

```ts
type PieceLength = 1 | 2 | 3 | 4;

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
```

Rules:

* Coordinates use `row 0` as top, `row 9` as bottom, `col 0` as left, and `col 7` as right.
* A piece occupies `col` through `col + length - 1` on exactly one row.
* A piece can only move horizontally within its current row.
* A piece cannot overlap another piece.
* A piece cannot leave the board.
* A piece snaps to the nearest valid grid column.
* If released at an invalid position, it returns to the previous valid position.
* A move only counts if the final column is different from the original column.
* A collectable token occupies 1 cell and is not draggable by default.
* A hard piece can occupy 1, 2, 3, or 4 cells, is immune to tools by default, and can still be removed by full-row clearing.

---

## Global Gravity Rule

Gravity direction is downward, meaning the row index increases.

All ordinary ingredient pieces are affected by gravity by default. Pieces are not allowed to fall only after row clearing; any board mutation must settle the board to a stable state.

A piece can fall down by one row when:

* `piece.row + 1 < GRID_ROWS`.
* The entire footprint below the piece is empty.
* The footprint range is `piece.col` through `piece.col + piece.length - 1`.
* If any cell below that footprint is occupied by another piece, the piece cannot fall.
* The piece falls as a whole piece and never splits while falling.

Stable state definition:

* No piece can continue falling down by one row.

`settleGravityUntilStable()`:

* Process pieces from bottom to top.
* If a piece can fall, set `row += 1`.
* Keep looping until no piece can continue falling.
* Return each piece's `oldRow` / `newRow` for animation.

Must call `settleGravityUntilStable()` after:

* Board initialization.
* Valid horizontal move.
* Full-row clear.
* Bottom-row shift and insert.
* Split Tool.
* Sweep Tool.

---

## Core Loop

One valid move should resolve as follows:

1. Lock player input.
2. Check energy.
3. Move selected piece horizontally to the target column.
4. Consume energy.
5. Increase step count by 1.
6. Call `settleGravityUntilStable()`.
7. Check full rows.
8. Clear full rows.
9. Call `settleGravityUntilStable()`.
10. If gravity creates new full rows, continue `clear + settle` until there are no full rows.
11. Insert the current `nextRowPieces`:
    * Shift the existing board upward by one row.
    * Check overflow.
    * Insert `nextRowPieces` at `row 9`.
12. Call `settleGravityUntilStable()`.
13. Check full rows.
14. Clear full rows.
15. Call `settleGravityUntilStable()`.
16. If this creates a chain, continue `clear + settle`.
17. Generate new `nextRowPieces`.
18. Update `nextRowPreview`.
19. Update UI.
20. Enter reward / lose / playing according to task and overflow state.

---

## Row Clearing Rule

A row is full when all 8 cells are occupied.

When a row is full:

* Remove all pieces occupying cells in that row.
* Add score.
* Collect any collectable token inside that row.
* Play flash / clear effect.
* Call `settleGravityUntilStable()` after clearing.
* If gravity creates another full row, continue `clear + settle` until no full rows remain.

Because every piece only occupies one row, clearing a row removes whole pieces and never cuts a piece across rows.

---

## Bottom Row Spawn Rule

After every valid move:

* Use the already generated `nextRowPieces` as the incoming bottom row.
* Push all existing rows upward by 1.
* Insert `nextRowPieces` at row 9.
* If any existing occupied cell would move above row 0, the game enters Lose state.
* After insertion, call `settleGravityUntilStable()`.
* After settling, check full rows and continue `clear + settle` chains if needed.
* Generate a new `nextRowPieces` only after the previous preview has been inserted.

The "Next" UI is not an icon queue. It is a preview of the next row that will enter from the bottom.

```ts
type NextRowPreviewSegment = {
  col: number;
  length: 1 | 2 | 3 | 4;
};

type NextRowPreview = NextRowPreviewSegment[];
```

Implementation may reuse `nextRowPieces` with full `kind`, `col`, and `length` data. The UI preview should display only semi-transparent horizontal ghost bars with matching `col` and `length`; it may hide the exact ingredient kind.

Random row generation should be controlled by difficulty.

Example:

```ts
type DifficultyConfig = {
  minOccupiedCells: number;
  maxOccupiedCells: number;
  lengthWeights: Record<number, number>;
  collectableChance: number;
  hardChance: number;
  scoreMultiplier: number;
  moveCost: number;
};
```

Suggested difficulty curve:

```ts
0-99 steps:
  occupied cells: 2-4
  move cost: 1
  multiplier: 1.0

100-299 steps:
  occupied cells: 3-5
  move cost: 2
  multiplier: 1.2

300-699 steps:
  occupied cells: 4-6
  move cost: 2
  multiplier: 1.4

700-799 steps:
  occupied cells: 5-7
  move cost: 3
  multiplier: 1.65

800+ steps:
  occupied cells: 5-7
  move cost: 3
  multiplier: 1.8
```

---

## Scoring

Use this MVP formula:

```ts
scoreGain = Math.round(BASE_SCORE_PER_ROW * multiplier * clearedRowCount);
```

Default:

```ts
BASE_SCORE_PER_ROW = 240;
```

Examples:

* 1 row at x1.0 = 240
* 2 rows at x1.0 = 480
* 1 row at x1.65 = 396
* 4 rows at x1.7 = 1632

Show stronger feedback for multi-row clears:

* 1 row: normal clear
* 2 rows: combo text
* 3+ rows: stronger flash and larger score popup

---

## Energy System

MVP rules:

* Player starts with 100 energy.
* Every valid move consumes energy.
* Move cost comes from difficulty config.
* Invalid drag or no-position-change does not consume energy.
* If energy is insufficient, block the move and show a simple warning.
* Energy reaching 0 does not immediately mean Game Over.
* Overflow is the main lose condition.

Do not implement energy auto-recovery or energy storage tank in MVP.

---

## Resource / Task System

MVP resource goal:

```ts
taskGoal = 12;
taskProgress = 0;
```

When a collectable token is cleared:

* Increase task progress by 1.
* Play a small fly-to-UI effect if easy.
* If taskProgress >= taskGoal, show a simple reward state.

Reward can be:

* +1000 score
* +10 energy
* +1 tool charge

For MVP, choose only one simple reward.

---

## Optional Tools for MVP+

Do not implement tools until the core loop is playable.

After MVP, add:

### Split Tool

Original abstract name: `Fragment Tool`

Rule:

* Select one non-hard piece with length > 1.
* Replace it with several length-1 pieces occupying the same cells.
* Does not affect hard pieces.
* Does not spawn a new row by default.
* After splitting, call `settleGravityUntilStable()`, then check full rows and continue `clear + settle` chains if needed.

### Clear Type Tool

Original abstract name: `Sweep Tool`

Rule:

* Select one piece type.
* Remove all non-hard pieces of that type.
* Does not affect hard pieces.
* After removal, call `settleGravityUntilStable()`, then check full rows and continue `clear + settle` chains if needed.

---

## State Machine

Implement these states:

```ts
type GameStatus =
  | "menu"
  | "playing"
  | "resolving"
  | "paused"
  | "reward"
  | "lose";
```

### menu

Enter when:

* Game first loads
* Player returns from lose screen

Show:

* Original game title
* "开烤" button
* Short rule summary

Actions:

* 开始烧烤挑战

Transitions:

* menu -> playing

### playing

Enter when:

* New game starts
* Turn resolution completes

Show:

* Board
* Score
* Steps
* Multiplier
* Energy
* Task progress
* Tool buttons if enabled

Actions:

* Drag piece
* Pause
* Use tool if available

Transitions:

* playing -> resolving after valid move
* playing -> paused
* playing -> lose if overflow is detected outside normal flow

### resolving

Enter when:

* Player completes a valid move

Show:

* Board animation
* Clear effects
* Score popup
* Spawn / upward push animation

Actions:

* No drag allowed

Transitions:

* resolving -> playing if safe
* resolving -> reward if task completed
* resolving -> lose if overflow

### paused

Enter when:

* Player taps pause

Show:

* Resume
* Restart
* Menu

Transitions:

* paused -> playing
* paused -> menu

### reward

Enter when:

* Task progress reaches target

Show:

* Simple reward popup

Actions:

* Claim reward

Transitions:

* reward -> playing

### lose

Enter when:

* Any occupied cell is pushed above row 0

Show:

* Final score
* Steps survived
* Restart button
* Menu button

Transitions:

* lose -> playing after restart
* lose -> menu

---

## Suggested Project Structure

```txt
/src
  main.ts

  /config
    gameConfig.ts

  /models
    BoardModel.ts
    PieceModel.ts
    GameState.ts

  /systems
    InputController.ts
    TurnResolver.ts
    RowClearSystem.ts
    RowSpawner.ts
    ScoreSystem.ts
    EnergySystem.ts
    DifficultySystem.ts
    TaskSystem.ts
    ToolSystem.ts

  /render
    BoardRenderer.ts
    PieceRenderer.ts
    EffectsRenderer.ts
    UIRenderer.ts

  /scenes
    BootScene.ts
    MenuScene.ts
    GameScene.ts
    UIScene.ts

  /utils
    GridMath.ts
    SeededRandom.ts
    IdFactory.ts
```

If this structure is too heavy for the first commit, start with fewer files but keep the separation clear.

Minimum acceptable first implementation:

```txt
/src
  main.ts
  gameConfig.ts
  BoardModel.ts
  GameScene.ts
```

Then refactor into the full structure after core mechanics work.

---

## Required Core Classes / Modules

### BoardModel

Responsibilities:

* Store board dimensions
* Store pieces
* Build occupancy map
* Validate movement
* Move pieces
* Detect whether a piece can fall one row
* Settle gravity until stable
* Detect full rows
* Clear rows
* Shift rows upward
* Insert bottom row
* Detect overflow

Required methods:

```ts
class BoardModel {
  canMovePieceTo(pieceId: string, targetCol: number): boolean;
  movePiece(pieceId: string, targetCol: number): boolean;
  getFullRows(): number[];
  clearRows(rows: number[]): ClearResult;
  shiftUpAndInsertBottom(newPieces: Piece[]): OverflowResult;
  getOccupancy(): (string | null)[][];
  canPieceFallOneRow(pieceId: string): boolean;
  settleGravityUntilStable(): GravityMove[];
}
```

```ts
type GravityMove = {
  pieceId: string;
  oldRow: number;
  newRow: number;
};
```

### RowSpawner

Responsibilities:

* Generate valid bottom rows
* Generate row 9 as several horizontal pieces, not a match-3 icon queue
* Avoid overlap
* Respect difficulty config
* Optionally use seeded randomness

Required method:

```ts
generateBottomRow(step: number): Piece[];
```

### TurnResolver

Responsibilities:

* Own the full turn sequence
* Prevent input during animations
* Apply move, energy, gravity settle, clear chains, spawn, overflow, scoring

Required method:

```ts
resolveMove(pieceId: string, targetCol: number): Promise<void>;
```

### ScoreSystem

Responsibilities:

* Calculate score gain
* Track score
* Track multiplier

Required method:

```ts
calculateClearScore(step: number, clearedRowCount: number): number;
```

### InputController

Responsibilities:

* Detect pointer down on pieces
* Drag horizontally only
* Clamp to legal range
* Show preview
* Confirm move on pointer up

---

## Rendering Requirements

Use the five original UI comps in `/docs/reference` as the UI/UX source of truth. Implement their portrait 9:16 composition, warm barbecue theme, wooden background, cream panels, gold-orange title treatment, thick rounded outlined buttons, top title/currency/function button layout, mascot area, target score bubble, right-side level/rank/multiplier/score card, task bar, energy bar, dual tool buttons, board, next-row preview strip, bottom navigation, reward popup, pause popup, and result screen style as close to 1:1 as practical.

Do not use generic UI, sci-fi warehouse UI, plain solid rectangles instead of wood/cream panels, browser-default typography, a normal match-3 icon board, or an icon queue for "Next".

Do not cut, trace, crop, import, or reuse pixels from external reference material.

Board:

* Clean geometric grid
* 8 columns × 10 rows
* Responsive to mobile portrait layout

Pieces:

* Main board shows horizontal long-strip ingredient pieces, not a full screen of single-cell icons.
* Long-strip ingredient pieces may have length 1, 2, 3, or 4.
* Different ingredient kinds may use original colors, patterns, or simple newly created illustrations.
* No copied food, skewer, barbecue, character, icon, screenshot, or other reference assets.
* The next row preview shows semi-transparent horizontal ghost bars with the same `col` and `length` as the next inserted row; it does not show a normal ingredient icon queue.

Feedback:

* Drag preview
* Snap animation
* Row clear flash
* Score popup
* Resource token fly effect if easy
* Upward push animation
* Lose screen

Do not spend excessive time on polish before mechanics are correct.

---

## Input / Feel Requirements

Dragging should feel responsive.

Required feel:

* Piece follows horizontal pointer movement.
* Piece remains locked to its original row.
* Preview should show final occupied cells.
* Release should snap to grid.
* Invalid release should bounce back.
* During turn resolution, all input is locked.
* Animations should be short and readable.

Suggested timing:

```ts
SNAP_DURATION_MS = 100;
CLEAR_FLASH_MS = 220;
SCORE_POPUP_MS = 500;
SHIFT_UP_MS = 220;
```

---

## Config Defaults

Use these defaults unless the user asks otherwise:

```ts
export const GAME_CONFIG = {
  cols: 8,
  rows: 10,

  cellSize: 56,
  cellGap: 4,

  initialGeneratedRows: 2,
  initialEnergy: 100,
  maxEnergy: 100,

  baseScorePerRow: 240,

  taskGoal: 12,

  spawnAfterValidMove: true,
  clearAfterMove: true,
  clearAfterSpawn: true,
  settleAfterInit: true,
  settleAfterMove: true,
  settleAfterClear: true,
  settleAfterSpawn: true,
  settleAfterTools: true,
  showNextRowPreview: true,

  enableTools: false,
  enableShop: false,
  enableCharacterMeta: false,
};
```

---

## Manual Acceptance Checklist

The implementation is acceptable only if all of these pass:

1. App starts successfully with `npm run dev`.
2. Player can start a new game.
3. Board displays 8 columns and 10 rows.
4. New game generates only 2 initial ingredient rows, normally near `row 8` and `row 9`.
5. New game does not initialize 4 rows, 5 rows, or half-screen food.
6. Pieces occupy correct continuous cells.
7. Piece length is always 1 / 2 / 3 / 4 and never 5 or longer.
8. Pieces can only be dragged horizontally.
9. Pieces cannot overlap.
10. Pieces cannot move outside the board.
11. Releasing a piece snaps it to the grid.
12. Invalid release returns the piece to its previous position.
13. All ordinary pieces are affected by gravity.
14. After initialization, valid horizontal move, full-row clear, bottom-row insert, Split Tool, and Sweep Tool, the board calls `settleGravityUntilStable()`.
15. A piece falls only when the full footprint below it is empty.
16. Stable state means no piece can continue falling one row.
17. Full rows are detected correctly.
18. Full rows are cleared.
19. Full-row clearing applies gravity settle afterward.
20. Clear + settle chains continue until no full rows remain.
21. Score increases after row clear.
22. Multi-row clear gives proportionally larger score.
23. A valid move consumes energy.
24. Invalid/no-op move does not consume energy.
25. Every valid move spawns a new bottom row.
26. Existing board content shifts upward after spawn.
27. Inserted bottom row also settles by gravity.
28. Overflow above the top row triggers Lose state.
29. Restart resets board, score, steps, energy, and task progress.
30. Next row preview ghost bars match the actual inserted row positions and lengths.
31. UI uses the five `/docs/reference` comps as source of truth.
32. UI uses portrait 9:16 warm barbecue composition with wooden background, cream cards, gold-orange titles, thick rounded outlined buttons, dog chef mascot area, score bubble, right-side status card, task/energy bars, dual tools, board, preview strip, bottom navigation, reward popup, pause popup, and result page styling.
33. UI does not use generic UI, sci-fi warehouse UI, plain solid rectangles, browser-default typography, a match-3 icon board, or an icon queue for "Next".
34. No copied external names, assets, UI text, icons, characters, music, or screenshots are used.

---

## First Development Milestone

Implement only the core playable loop.

Tasks:

1. Create Vite + TypeScript + Phaser 3 project.
2. Add `GAME_CONFIG`.
3. Implement `Piece` and `BoardModel`.
4. Render 8×10 grid.
5. Generate only 2 initial bottom-area rows and settle gravity.
6. Render horizontal long-strip ingredient pieces.
7. Implement horizontal drag and snap.
8. Implement collision checks.
9. Implement `settleGravityUntilStable()`.
10. Call gravity settle after valid horizontal moves.
11. Implement full-row detection.
12. Implement row clear.
13. Call gravity settle after row clear and resolve clear chains.
14. Implement score update.
15. Implement bottom row generation.
16. Implement upward board shift.
17. Call gravity settle after bottom-row insert and resolve clear chains.
18. Implement overflow lose state.
19. Implement restart.
20. Render UI using the five `/docs/reference` comps as source of truth.
21. Run manual acceptance checklist.

Do not implement shop, leaderboard, character system, monetization, or complex upgrades in this milestone.

---

## Second Development Milestone

After the core loop is stable:

1. Add task collectable tokens.
2. Add resource collection animation.
3. Add difficulty curve.
4. Add score multiplier UI.
5. Add energy warning.
6. Add simple combo text.
7. Improve drag feel.
8. Add basic placeholder sounds using original generated tones only.

---

## Third Development Milestone

Only after MVP and milestone 2 are stable:

1. Add Split Tool.
2. Add Clear Type Tool.
3. Add hard crate behavior.
4. Add reward popup.
5. Add seeded random mode for testing.
6. Add automated tests for board logic.
7. Add mobile layout optimization.

---

## Testing Guidance

Prioritize testing pure board logic.

Suggested tests:

* `canMovePieceTo` allows legal horizontal movement.
* `canMovePieceTo` rejects overlap.
* `canMovePieceTo` rejects out-of-bounds.
* `canPieceFallOneRow` allows fall only when the full footprint below the piece is empty.
* `canPieceFallOneRow` rejects fall when any footprint cell below is occupied.
* `settleGravityUntilStable` repeatedly drops pieces until no piece can continue falling.
* `settleGravityUntilStable` processes bottom-to-top and returns `oldRow` / `newRow`.
* Initial board generation creates only 2 rows near the bottom.
* `getFullRows` detects exactly full rows.
* `clearRows` removes correct pieces.
* `shiftUpAndInsertBottom` moves rows correctly.
* `shiftUpAndInsertBottom` detects overflow.
* `calculateClearScore` matches expected values.
* `generateBottomRow` never overlaps pieces.
* `generateBottomRow` never creates length 5 or longer pieces.

Use Vitest if adding tests.

---

## Known Uncertainties

These rules are currently assumptions and should be kept configurable:

1. Whether tools should trigger bottom-row spawn.
2. Whether energy reaching 0 should pause or lose.
3. Whether collectable tokens are draggable.
4. Whether hard crates can be removed by full-row clearing.
5. Exact random row probability table.
6. Exact score multiplier curve.

Default assumptions:

* `INITIAL_GENERATED_ROWS = 2`.
* Clear after move and after spawn.
* Settle gravity after initialization, valid move, full-row clear, bottom-row insert, Split Tool, and Sweep Tool.
* Tools do not spawn a new row.
* Energy 0 blocks moves but does not cause lose.
* Collectable tokens are not draggable.
* Hard crates can be removed by full-row clearing but are immune to tools.
* Difficulty is based on step count.

---

## Do Not Do

Do not:

* Copy the reference game.
* Use screenshots as assets.
* Use extracted frames as sprites.
* Continue with generic UI.
* Use a sci-fi warehouse theme.
* Replace the reference comps' wooden / cream panel style with plain solid rectangles.
* Use browser-default typography.
* Implement monetization.
* Implement login.
* Implement backend.
* Implement leaderboard.
* Add unnecessary complexity before MVP works.
* Rewrite the whole project if a small change can fix the issue.
* Hide broken behavior behind visual polish.

---

## Agent Behavior

When working on this repo:

1. Read this file first.
2. Inspect the existing project before editing.
3. Make the smallest changes that satisfy the task.
4. Keep core gameplay rules deterministic and testable.
5. Explain any major assumption before implementing it.
6. After changes, run build/tests if available.
7. Report:

   * What changed
   * How to run
   * What was not implemented
   * Any known bugs or assumptions
