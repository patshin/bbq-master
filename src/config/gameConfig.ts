export const GRID_COLS = 8;
export const GRID_ROWS = 10;

export const BASE_SCORE_PER_ROW = 240;
export const INITIAL_GENERATED_ROWS = 2;
export const INITIAL_ENERGY = 100;
export const MAX_ENERGY = 100;
export const TASK_GOAL = 12;
export const TASK_REWARD_ENERGY = 10;

export const SNAP_DURATION_MS = 100;
export const CLEAR_FLASH_MS = 220;
export const GRAVITY_DROP_MS = 180;
export const SHIFT_UP_MS = 220;
export const SCORE_POPUP_MS = 500;

export const DEFAULT_SPLIT_TOOL_CHARGES = 3;
export const DEFAULT_SWEEP_TOOL_CHARGES = 3;

export const ENABLE_TOOLS = true;
export const ENABLE_AUDIO = true;

// The five project UI comps under docs/reference are the UI/UX source of truth.
// They guide composition and styling, but are never imported or shipped as assets.
export const UI_REFERENCE_SOURCE_OF_TRUTH = true;
export const UI_FONT_FAMILY = "\"Baloo 2\", \"Nunito\", \"Microsoft YaHei\", \"PingFang SC\", system-ui, sans-serif";

export const GAME_CONFIG = {
  title: "烧烤大师",
  cols: GRID_COLS,
  rows: GRID_ROWS,
  cellSize: 36,
  cellGap: 4,
  viewport: {
    width: 430,
    height: 860
  },
  layout: {
    boardX: 47,
    boardY: 274,
    boardPadding: 10,
    titleY: 36,
    startButtonY: 780
  },
  fonts: {
    ui: UI_FONT_FAMILY
  },
  colors: {
    background: "#3d1f12",
    backgroundTop: 0x8f3f1e,
    backgroundBottom: 0x35190f,
    boardFill: 0x7a3f22,
    boardStroke: 0xffc56e,
    gridLine: 0x9f6234,
    title: "#ffd68a",
    text: "#fff2d7",
    buttonFill: 0xf0a53a,
    buttonText: "#2a160c"
  },
  initialGeneratedRows: INITIAL_GENERATED_ROWS,
  initialEnergy: INITIAL_ENERGY,
  maxEnergy: MAX_ENERGY,
  baseScorePerRow: BASE_SCORE_PER_ROW,
  taskGoal: TASK_GOAL,
  taskRewardEnergy: TASK_REWARD_ENERGY,
  snapDurationMs: SNAP_DURATION_MS,
  clearFlashMs: CLEAR_FLASH_MS,
  gravityDropMs: GRAVITY_DROP_MS,
  shiftUpMs: SHIFT_UP_MS,
  scorePopupMs: SCORE_POPUP_MS,
  spawnAfterValidMove: true,
  clearAfterMove: true,
  clearAfterSpawn: true,
  settleAfterInit: true,
  settleAfterMove: true,
  settleAfterClear: true,
  settleAfterSpawn: true,
  settleAfterTools: true,
  defaultSplitToolCharges: DEFAULT_SPLIT_TOOL_CHARGES,
  defaultSweepToolCharges: DEFAULT_SWEEP_TOOL_CHARGES,
  enableTools: ENABLE_TOOLS,
  enableAudio: ENABLE_AUDIO,
  enableShop: false,
  enableCharacterMeta: false,
  uiReferenceSourceOfTruth: UI_REFERENCE_SOURCE_OF_TRUTH
} as const;

export type GameConfig = typeof GAME_CONFIG;
