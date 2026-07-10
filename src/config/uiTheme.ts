export const UI_THEME = {
  fontFamily: "\"Baloo 2\", \"Nunito\", \"Microsoft YaHei\", \"PingFang SC\", system-ui, sans-serif",
  colors: {
    ink: "#5a230f",
    inkDark: "#2a1209",
    creamText: "#fff5dd",
    titleFill: "#ffe99a",
    titleStroke: "#6f1f0c",
    titleShadow: "#2b0d05",
    woodDark: 0x32160c,
    woodBase: 0x7b391c,
    woodMid: 0xa85a25,
    woodLight: 0xd7893a,
    woodStroke: 0x4b1d0f,
    cream: 0xffe5b7,
    creamLight: 0xffffdf,
    creamDeep: 0xe9b66e,
    creamStroke: 0x9b5425,
    gold: 0xf6a51e,
    goldLight: 0xffdf74,
    goldDeep: 0xc86812,
    red: 0xc63d21,
    redDark: 0x7c1d12,
    green: 0x69b821,
    greenLight: 0xa8e44c,
    greenDark: 0x2f6f14,
    coal: 0x150b07,
    dim: 0x090604,
    glow: 0xffc652,
    boardCellA: 0xffd99d,
    boardCellB: 0xf3c47f,
    boardLine: 0x9d6335
  },
  radius: {
    sm: 8,
    md: 12,
    lg: 18,
    panel: 22,
    button: 16,
    pill: 22
  },
  stroke: {
    thin: 2,
    medium: 3,
    thick: 5
  },
  shadow: {
    x: 0,
    y: 4,
    alpha: 0.3
  },
  depth: {
    background: 0,
    board: 8,
    hud: 40,
    hudText: 41,
    modal: 80,
    modalText: 82
  }
} as const;

export type UiTheme = typeof UI_THEME;
