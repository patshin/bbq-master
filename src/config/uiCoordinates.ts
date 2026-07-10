export type DesignRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type HitZoneDefinition = DesignRect & {
  label: string;
};

export const HOME_HIT_ZONES = {
  startGame: { label: "开始游戏", x: 217, y: 1086, width: 532, height: 172 },
  dailyTask: { label: "每日任务", x: 63, y: 1285, width: 282, height: 177 },
  album: { label: "图鉴", x: 360, y: 1286, width: 274, height: 176 },
  settings: { label: "设置", x: 650, y: 1284, width: 277, height: 177 },
  shop: { label: "商店", x: 17, y: 1515, width: 226, height: 139 },
  furnaceUpgrade: { label: "烤炉升级", x: 244, y: 1513, width: 235, height: 141 },
  chef: { label: "厨师", x: 478, y: 1515, width: 232, height: 139 },
  backpack: { label: "背包", x: 705, y: 1512, width: 221, height: 143 },
  activity: { label: "活动", x: 807, y: 150, width: 114, height: 116 },
  leaderboard: { label: "排行榜", x: 807, y: 294, width: 114, height: 116 },
  mail: { label: "邮件", x: 807, y: 435, width: 114, height: 116 }
} as const satisfies Record<string, HitZoneDefinition>;

export const GAMEPLAY_HIT_ZONES = {
  leaderboard: { label: "排行榜", x: 681, y: 16, width: 76, height: 116 },
  pause: { label: "暂停/设置", x: 764, y: 16, width: 76, height: 116 },
  more: { label: "更多", x: 847, y: 16, width: 76, height: 116 },
  taskReward: { label: "任务奖励入口", x: 19, y: 519, width: 319, height: 160 },
  energy: { label: "能量", x: 348, y: 545, width: 290, height: 132 },
  tools: { label: "工具按钮", x: 640, y: 551, width: 283, height: 132 },
  result: { label: "结算入口", x: 655, y: 121, width: 268, height: 410 },
  board: { label: "棋盘占位", x: 77, y: 731, width: 818, height: 694 },
  back: { label: "返回", x: 29, y: 1575, width: 107, height: 89 },
  shop: { label: "商店", x: 797, y: 1574, width: 108, height: 91 }
} as const satisfies Record<string, HitZoneDefinition>;

export const GAMEPLAY_RECTS = {
  board: { x: 77, y: 731, width: 818, height: 694 },
  boardFrame: { x: 17, y: 691, width: 908, height: 767 },
  nextPreview: { x: 18, y: 1469, width: 907, height: 112 },
  floatingFeedbackLayer: { x: 77, y: 731, width: 818, height: 694 }
} as const satisfies Record<string, DesignRect>;

export const PAUSE_HIT_ZONES = {
  continueGame: { label: "继续游戏", x: 230, y: 758, width: 479, height: 99 },
  restart: { label: "重新开始", x: 230, y: 878, width: 479, height: 99 },
  sfxToggle: { label: "音效开关", x: 230, y: 997, width: 479, height: 83 },
  musicToggle: { label: "音乐开关", x: 230, y: 1088, width: 479, height: 83 },
  home: { label: "返回主页", x: 230, y: 1193, width: 479, height: 99 },
  close: { label: "关闭", x: 706, y: 292, width: 83, height: 86 }
} as const satisfies Record<string, HitZoneDefinition>;

export const TASK_REWARD_HIT_ZONES = {
  claim: { label: "领取", x: 226, y: 1118, width: 225, height: 82 },
  continueGame: { label: "继续", x: 492, y: 1118, width: 225, height: 82 }
} as const satisfies Record<string, HitZoneDefinition>;

export const RESULT_HIT_ZONES = {
  replay: { label: "再来一局", x: 105, y: 1471, width: 352, height: 114 },
  home: { label: "返回主页", x: 489, y: 1471, width: 352, height: 114 },
  share: { label: "分享成绩", x: 339, y: 1592, width: 264, height: 58 }
} as const satisfies Record<string, HitZoneDefinition>;
