export const DESIGN_WIDTH = 941;
export const DESIGN_HEIGHT = 1672;

export const SCREEN_TEMPLATE_KEYS = {
  home: "screen-home",
  gameplay: "screen-gameplay",
  taskReward: "screen-task-reward",
  pause: "screen-pause",
  result: "screen-result"
} as const;

export const SCREEN_TEMPLATE_PATHS = {
  home: `${import.meta.env.BASE_URL}ui/screens/home.png`,
  gameplay: `${import.meta.env.BASE_URL}ui/screens/gameplay.png`,
  taskReward: `${import.meta.env.BASE_URL}ui/screens/task-reward.png`,
  pause: `${import.meta.env.BASE_URL}ui/screens/pause.png`,
  result: `${import.meta.env.BASE_URL}ui/screens/result.png`
} as const;

export const TEMPLATE_DEPTH = 0;
export const HIT_ZONE_DEPTH = 100;
