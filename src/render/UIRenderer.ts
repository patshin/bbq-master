import Phaser from "phaser";
import { GAME_CONFIG } from "../config/gameConfig";
import { UI_THEME } from "../config/uiTheme";
import type { ToolType } from "../systems/ToolSystem";
import { BoardRenderer } from "./BoardRenderer";
import { Badge } from "./components/Badge";
import { CreamCard } from "./components/CreamCard";
import { EnergyBar } from "./components/EnergyBar";
import { GoldButton } from "./components/GoldButton";
import { GreenButton } from "./components/GreenButton";
import { ProgressBar } from "./components/ProgressBar";
import { RedRibbon } from "./components/RedRibbon";
import { RoundIconButton } from "./components/RoundIconButton";
import { ToolButton } from "./components/ToolButton";
import { WoodPanel } from "./components/WoodPanel";

export type PlayingUiState = {
  currency: number;
  score: number;
  targetScore: number;
  steps: number;
  multiplier: number;
  energy: number;
  maxEnergy: number;
  taskProgress: number;
  taskGoal: number;
  splitToolCharges: number;
  sweepToolCharges: number;
  selectedTool: ToolType | null;
};

export type PlayingUiActions = {
  onPause?: () => void;
  onReturnHome?: () => void;
  onSelectSplitTool?: () => void;
  onSelectSweepTool?: () => void;
};

type TitleVariant = "gameplay" | "home";

export class UIRenderer {
  private readonly playingObjects: Phaser.GameObjects.GameObject[] = [];

  constructor(private readonly scene: Phaser.Scene) {}

  drawTitle(variant: TitleVariant = "gameplay"): Phaser.GameObjects.Container {
    const layout = BoardRenderer.getLayout();
    const isHome = variant === "home";
    const narrow = layout.width < 460;
    const gameplayX = layout.sideMargin + (layout.tiny ? 78 : layout.compact ? 84 : narrow ? 88 : 102);
    const x = isHome ? layout.width / 2 : gameplayX;
    const y = isHome ? Math.round(layout.height * 0.18) : layout.titleY;
    const fontSize = isHome ? (layout.tiny ? 46 : 58) : layout.titleFontSize;
    const container = this.scene.add.container(x, y).setDepth(UI_THEME.depth.hudText);
    const glow = this.scene.add.graphics();
    const titleWidth = fontSize * (isHome ? 4.5 : 3.9);

    glow.fillStyle(0xff7b19, isHome ? 0.22 : 0.16);
    glow.fillEllipse(0, 5, titleWidth, fontSize * 1.45);
    this.drawFlame(glow, isHome ? 0 : 66, -fontSize * 0.72, isHome ? 1.05 : 0.62);

    const shadow = this.scene.add
      .text(4, 5, GAME_CONFIG.title, {
        color: UI_THEME.colors.titleShadow,
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${fontSize}px`,
        fontStyle: "900",
        stroke: "#210b04",
        strokeThickness: Math.max(6, Math.round(fontSize * 0.13))
      })
      .setOrigin(0.5);
    const title = this.scene.add
      .text(0, 0, GAME_CONFIG.title, {
        color: UI_THEME.colors.titleFill,
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${fontSize}px`,
        fontStyle: "900",
        stroke: UI_THEME.colors.titleStroke,
        strokeThickness: Math.max(5, Math.round(fontSize * 0.11)),
        shadow: {
          color: "#ff6a15",
          blur: 3,
          offsetY: 2,
          fill: true
        }
      })
      .setOrigin(0.5);

    container.add([glow, shadow, title]);
    this.track(container);
    return container;
  }

  drawStartButton(onClick: () => void): Phaser.GameObjects.Container {
    const layout = BoardRenderer.getLayout();
    const button = GoldButton.create(
      this.scene,
      layout.width / 2,
      Math.round(layout.height * 0.69),
      Math.min(300, layout.width - 76),
      layout.tiny ? 58 : 72,
      "开始游戏",
      onClick,
      { fontSize: layout.tiny ? 30 : 38, icon: "⚡" }
    );
    this.track(button);
    return button;
  }

  drawPlayingUi(state: PlayingUiState, actions: PlayingUiActions = {}): void {
    this.clearPlayingUi();
    this.drawTopHud(state, actions);
    this.drawHeroArea(state);
    this.drawTaskEnergyTools(state, actions);
    this.drawBottomMenu(actions);
  }

  clearPlayingUi(): void {
    for (const object of this.playingObjects) {
      object.destroy();
    }

    this.playingObjects.length = 0;
  }

  drawMascot(x: number, y: number, scale = 1, depth: number = UI_THEME.depth.hud): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y).setDepth(depth);
    const graphics = this.scene.add.graphics();

    graphics.fillStyle(0x000000, 0.2);
    graphics.fillEllipse(0, 76 * scale, 116 * scale, 24 * scale);
    graphics.fillStyle(0x2b1a12, 1);
    graphics.fillRoundedRect(-42 * scale, 30 * scale, 84 * scale, 72 * scale, 18 * scale);
    graphics.fillStyle(0x1a1110, 1);
    graphics.fillRoundedRect(-32 * scale, 46 * scale, 64 * scale, 52 * scale, 12 * scale);
    graphics.fillStyle(0xff6b20, 1);
    graphics.fillCircle(0, 68 * scale, 10 * scale);
    graphics.fillStyle(0xefa657, 1);
    graphics.fillCircle(-33 * scale, -20 * scale, 18 * scale);
    graphics.fillCircle(33 * scale, -20 * scale, 18 * scale);
    graphics.fillStyle(0xffc075, 1);
    graphics.fillTriangle(-53 * scale, -30 * scale, -25 * scale, -55 * scale, -22 * scale, -8 * scale);
    graphics.fillTriangle(53 * scale, -30 * scale, 25 * scale, -55 * scale, 22 * scale, -8 * scale);
    graphics.fillStyle(0xffe0b4, 1);
    graphics.fillTriangle(-44 * scale, -30 * scale, -28 * scale, -45 * scale, -27 * scale, -14 * scale);
    graphics.fillTriangle(44 * scale, -30 * scale, 28 * scale, -45 * scale, 27 * scale, -14 * scale);
    graphics.fillStyle(0xf49b3d, 1);
    graphics.fillCircle(0, -8 * scale, 50 * scale);
    graphics.fillStyle(0xffe6bd, 1);
    graphics.fillEllipse(0, 9 * scale, 70 * scale, 48 * scale);
    graphics.fillStyle(0xfff7e5, 1);
    graphics.fillCircle(-24 * scale, -49 * scale, 17 * scale);
    graphics.fillCircle(-6 * scale, -55 * scale, 19 * scale);
    graphics.fillCircle(14 * scale, -52 * scale, 18 * scale);
    graphics.fillCircle(32 * scale, -43 * scale, 14 * scale);
    graphics.fillRoundedRect(-41 * scale, -40 * scale, 82 * scale, 14 * scale, 7 * scale);
    graphics.fillStyle(0xe34a28, 1);
    graphics.fillRoundedRect(-36 * scale, -35 * scale, 72 * scale, 10 * scale, 5 * scale);
    graphics.fillStyle(0x2a1209, 1);
    graphics.fillCircle(-16 * scale, -8 * scale, 5 * scale);
    graphics.fillCircle(18 * scale, -8 * scale, 5 * scale);
    graphics.fillEllipse(0, 5 * scale, 12 * scale, 9 * scale);
    graphics.lineStyle(3 * scale, 0x2a1209, 1);
    graphics.lineBetween(0, 10 * scale, 0, 17 * scale);
    graphics.lineBetween(0, 17 * scale, -10 * scale, 24 * scale);
    graphics.lineBetween(0, 17 * scale, 10 * scale, 24 * scale);
    graphics.fillStyle(0xe84e32, 1);
    graphics.fillTriangle(-10 * scale, 30 * scale, 0, 43 * scale, 10 * scale, 30 * scale);
    graphics.lineStyle(4 * scale, 0xfff0d4, 1);
    graphics.lineBetween(-56 * scale, 54 * scale, -82 * scale, 28 * scale);
    graphics.lineBetween(50 * scale, 50 * scale, 79 * scale, 24 * scale);

    const hatText = this.scene.add
      .text(0, -32 * scale, "烤", {
        color: "#d44322",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${Math.round(16 * scale)}px`,
        fontStyle: "900"
      })
      .setOrigin(0.5);

    container.add([graphics, hatText]);
    this.track(container);
    return container;
  }

  private drawTopHud(state: PlayingUiState, actions: PlayingUiActions): void {
    const layout = BoardRenderer.getLayout();
    const right = layout.width - layout.sideMargin;
    const narrow = layout.width < 460;
    const size = layout.tiny ? 30 : narrow ? 32 : 38;
    const iconY = layout.safeTop + (layout.tiny ? 27 : narrow ? 28 : 29);
    const firstIconX = right - size * (narrow ? 2.85 : 2.55);
    const currencyWidth = layout.tiny ? 108 : narrow ? 112 : 146;
    const currencyX = firstIconX - size / 2 - 9 - currencyWidth;
    this.drawTitle("gameplay");
    this.track(this.drawCurrencyPill(currencyX, layout.safeTop + 13, currencyWidth, layout.hudHeight + 4, state.currency));
    this.track(RoundIconButton.create(this.scene, firstIconX, iconY, size, "杯", actions.onPause, { label: "排行", fontSize: layout.tiny ? 13 : narrow ? 14 : 16 }));
    this.track(RoundIconButton.create(this.scene, right - size * (narrow ? 1.7 : 1.45), iconY, size, "⚙", actions.onPause, { label: "设置", fontSize: layout.tiny ? 14 : narrow ? 15 : 17 }));
    this.track(RoundIconButton.create(this.scene, right - size * (narrow ? 0.55 : 0.65), iconY, size, "•••", actions.onPause, { label: "更多", fontSize: layout.tiny ? 11 : narrow ? 12 : 13 }));
  }

  private drawHeroArea(state: PlayingUiState): void {
    const layout = BoardRenderer.getLayout();
    const y = layout.infoY;
    const width = layout.width;
    const narrow = layout.width < 460;
    const mascotScale = layout.tiny ? 0.72 : narrow ? 0.8 : 0.84;
    const mascotX = layout.sideMargin + (layout.tiny ? 64 : narrow ? 70 : 76);
    const mascotY = y + (layout.tiny ? 62 : 80);
    const targetWidth = layout.tiny ? 126 : narrow ? 132 : 154;
    const targetX = layout.sideMargin + (layout.tiny ? 122 : narrow ? 146 : 150);
    const statusWidth = layout.tiny ? 108 : narrow ? 116 : 122;
    const statusX = width - layout.sideMargin - statusWidth;

    this.track(this.drawGrillBackdrop(layout.sideMargin, y + 8, width - layout.sideMargin * 2, layout.infoHeight - 6));
    this.drawMascot(mascotX, mascotY, mascotScale, UI_THEME.depth.hud + 1);
    this.track(this.drawTargetBubble(targetX, y + (layout.tiny ? 32 : 46), targetWidth, layout.tiny ? 64 : 72, state.targetScore));
    this.track(this.drawStatusCard(statusX, y + 6, statusWidth, layout.infoHeight, state));
  }

  private drawTaskEnergyTools(state: PlayingUiState, actions: PlayingUiActions): void {
    const layout = BoardRenderer.getLayout();
    const y = layout.controlsY;
    const narrow = layout.width < 460;
    const toolWidth = layout.tiny ? 48 : narrow ? 52 : 58;
    const toolGap = layout.tiny ? 5 : narrow ? 6 : 7;
    const toolsWidth = toolWidth * 2 + toolGap;
    const taskWidth = layout.tiny ? 142 : narrow ? 144 : 166;
    const energyWidth = Math.max(narrow ? 130 : 104, layout.width - layout.sideMargin * 2 - taskWidth - toolsWidth - 14);
    const taskX = layout.sideMargin;
    const energyX = taskX + taskWidth + 7;
    const splitX = layout.width - layout.sideMargin - toolsWidth;
    const sweepX = splitX + toolWidth + toolGap;

    this.track(this.drawTaskCard(taskX, y, taskWidth, layout.controlsHeight, state));
    this.track(this.drawEnergyPanel(energyX, y, energyWidth, layout.controlsHeight, state));
    this.track(ToolButton.create(this.scene, splitX, y - 2, toolWidth, layout.controlsHeight + 6, "刷酱", {
      glyph: "刷",
      count: state.splitToolCharges,
      active: state.selectedTool === "split",
      disabled: state.splitToolCharges <= 0,
      onClick: actions.onSelectSplitTool
    }));
    this.track(ToolButton.create(this.scene, sweepX, y - 2, toolWidth, layout.controlsHeight + 6, "翻烤", {
      glyph: "夹",
      count: state.sweepToolCharges,
      active: state.selectedTool === "sweep",
      disabled: state.sweepToolCharges <= 0,
      onClick: actions.onSelectSweepTool
    }));
  }

  private drawBottomMenu(actions: PlayingUiActions): void {
    const layout = BoardRenderer.getLayout();
    const y = layout.bottomBarY + layout.bottomBarHeight / 2;
    this.track(RoundIconButton.create(this.scene, layout.sideMargin + 36, y + 4, 52, "←", actions.onReturnHome, { label: "返回", fontSize: 24 }));
    this.track(RoundIconButton.create(this.scene, layout.width - layout.sideMargin - 36, y + 4, 52, "店", actions.onPause, { label: "商店", fontSize: 22 }));
  }

  private drawCurrencyPill(x: number, y: number, width: number, height: number, value: number): Phaser.GameObjects.Container {
    const container = WoodPanel.create(this.scene, x, y, width, height, { radius: height / 2, light: false });
    const coin = this.scene.add.graphics();
    const compact = width < 130;
    const coinX = compact ? 15 : 18;
    coin.fillStyle(UI_THEME.colors.goldDeep, 1);
    coin.fillCircle(coinX, height / 2, height * (compact ? 0.36 : 0.42));
    coin.fillStyle(UI_THEME.colors.goldLight, 1);
    coin.fillCircle(coinX, height / 2, height * (compact ? 0.25 : 0.3));
    coin.fillStyle(UI_THEME.colors.goldDeep, 0.8);
    coin.fillCircle(coinX, height / 2, height * 0.14);
    const valueText = this.scene.add
      .text(compact ? 31 : 42, height / 2 - 1, value.toLocaleString(), {
        color: "#fff6dd",
        fontFamily: UI_THEME.fontFamily,
        fontSize: compact ? "14px" : "18px",
        fontStyle: "900",
        stroke: "#2a1209",
        strokeThickness: 2
      })
      .setOrigin(0, 0.5);
    const plus = GreenButton.create(this.scene, width - (compact ? 15 : 18), height / 2, compact ? 26 : 30, compact ? 26 : 30, "+", undefined, { fontSize: compact ? 18 : 20 });
    container.add([coin, valueText, plus]);
    return container;
  }

  private drawGrillBackdrop(x: number, y: number, width: number, height: number): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y).setDepth(UI_THEME.depth.hud - 1);
    const graphics = this.scene.add.graphics();
    graphics.fillStyle(0x1a0d08, 0.28);
    graphics.fillRoundedRect(0, 0, width, height, 20);
    graphics.fillStyle(0x6b2e16, 0.25);
    graphics.fillRoundedRect(0, height * 0.46, width, height * 0.54, 18);
    graphics.lineStyle(3, 0x2a1209, 0.7);
    for (let railX = 28; railX < width - 20; railX += 22) {
      graphics.lineBetween(railX, height - 26, railX + 16, height - 58);
    }
    graphics.fillStyle(0xff7a18, 0.28);
    graphics.fillEllipse(width * 0.45, height - 36, width * 0.58, 52);
    graphics.fillStyle(0xffca4f, 0.18);
    graphics.fillEllipse(width * 0.48, height - 42, width * 0.42, 30);
    container.add(graphics);
    return container;
  }

  private drawTargetBubble(x: number, y: number, width: number, height: number, targetScore: number): Phaser.GameObjects.Container {
    const container = CreamCard.create(this.scene, x, y, width, height, { radius: 18 });
    const tail = this.scene.add.graphics();
    tail.fillStyle(UI_THEME.colors.cream, 1);
    tail.fillTriangle(0, height * 0.55, -15, height * 0.72, 1, height * 0.75);
    tail.lineStyle(2, UI_THEME.colors.creamStroke, 0.45);
    tail.lineBetween(0, height * 0.55, -15, height * 0.72);
    tail.lineBetween(-15, height * 0.72, 1, height * 0.75);
    const label = this.scene.add
      .text(width / 2, height * 0.34, "本次目标分数", {
        color: "#713017",
        fontFamily: UI_THEME.fontFamily,
        fontSize: "16px",
        fontStyle: "900"
      })
      .setOrigin(0.5);
    const score = this.scene.add
      .text(width / 2, height * 0.68, targetScore.toLocaleString(), {
        color: "#bd321d",
        fontFamily: UI_THEME.fontFamily,
        fontSize: "28px",
        fontStyle: "900",
        stroke: "#fff2c7",
        strokeThickness: 2
      })
      .setOrigin(0.5);
    container.add([tail, label, score]);
    return container;
  }

  private drawStatusCard(
    x: number,
    y: number,
    width: number,
    height: number,
    state: PlayingUiState
  ): Phaser.GameObjects.Container {
    const container = CreamCard.create(this.scene, x, y, width, height, { radius: 18, dotted: true });
    const compact = height <= 154 || width < 120;
    const ribbon = RedRibbon.create(this.scene, width / 2, compact ? 13 : 15, width - 20, compact ? 32 : 36, "第38关", { fontSize: compact ? 18 : 20 });
    const badge = this.scene.add.graphics();
    badge.fillStyle(UI_THEME.colors.goldDeep, 1);
    badge.fillCircle(width / 2, 62, 27);
    badge.fillStyle(UI_THEME.colors.goldLight, 1);
    badge.fillCircle(width / 2, 62, 21);
    badge.lineStyle(4, UI_THEME.colors.goldDeep, 1);
    badge.strokeCircle(width / 2, 62, 27);
    badge.lineStyle(2, 0x6b3915, 1);
    badge.lineBetween(width / 2 - 13, 67, width / 2 + 13, 67);
    badge.lineBetween(width / 2 - 9, 56, width / 2 - 7, 69);
    badge.lineBetween(width / 2 + 9, 56, width / 2 + 7, 69);
    const lines = [
      ["烤炉等级", "黄金 II"],
      ["倍率", `x${state.multiplier.toFixed(1)}`],
      ["当前得分", state.score.toLocaleString()]
    ];
    const children: Phaser.GameObjects.GameObject[] = [ribbon, badge];
    const badgeY = compact ? 43 : Math.min(50, height * 0.32);
    badge.clear();
    badge.fillStyle(UI_THEME.colors.goldDeep, 1);
    badge.fillCircle(width / 2, badgeY, compact ? 19 : 21);
    badge.fillStyle(UI_THEME.colors.goldLight, 1);
    badge.fillCircle(width / 2, badgeY, compact ? 14 : 16);
    badge.lineStyle(3, UI_THEME.colors.goldDeep, 1);
    badge.strokeCircle(width / 2, badgeY, compact ? 19 : 21);
    badge.lineStyle(2, 0x6b3915, 1);
    badge.lineBetween(width / 2 - 10, badgeY + 4, width / 2 + 10, badgeY + 4);
    badge.lineBetween(width / 2 - 7, badgeY - 5, width / 2 - 5, badgeY + 6);
    badge.lineBetween(width / 2 + 7, badgeY - 5, width / 2 + 5, badgeY + 6);

    lines.forEach(([label, value], index) => {
      const baseY = (compact ? 68 : 73) + index * (compact ? 23 : 25);
      children.push(this.scene.add.text(width / 2, baseY, label, {
        color: "#7a3b1d",
        fontFamily: UI_THEME.fontFamily,
        fontSize: compact ? "11px" : "12px",
        fontStyle: "900"
      }).setOrigin(0.5));
      children.push(this.scene.add.text(width / 2, baseY + 13, value, {
        color: index === 2 ? "#b8321c" : "#4b220f",
        fontFamily: UI_THEME.fontFamily,
        fontSize: compact ? (index === 2 ? "15px" : "14px") : (index === 2 ? "17px" : "15px"),
        fontStyle: "900"
      }).setOrigin(0.5));
      if (index < 2) {
        const divider = this.scene.add.graphics();
        divider.lineStyle(1, UI_THEME.colors.creamStroke, 0.35);
        divider.lineBetween(18, baseY + 21, width - 18, baseY + 21);
        children.push(divider);
      }
    });
    container.add(children);
    return container;
  }

  private drawTaskCard(x: number, y: number, width: number, height: number, state: PlayingUiState): Phaser.GameObjects.Container {
    const container = CreamCard.create(this.scene, x, y, width, height, { radius: 14 });
    const progress = state.taskGoal <= 0 ? 0 : state.taskProgress / state.taskGoal;
    const skewer = this.scene.add.graphics();
    skewer.lineStyle(3, 0x8b4a20, 1);
    skewer.lineBetween(17, height / 2 + 7, 58, height / 2 - 12);
    skewer.fillStyle(0xd84828, 1);
    skewer.fillRoundedRect(22, height / 2 - 4, 14, 11, 5);
    skewer.fillStyle(0x59a83d, 1);
    skewer.fillCircle(40, height / 2 - 8, 7);
    const label = this.scene.add.text(18, 9, "任务目标", {
      color: "#6a2d13",
      fontFamily: UI_THEME.fontFamily,
      fontSize: "16px",
      fontStyle: "900"
    });
    const value = this.scene.add.text(width - 12, 12, `${state.taskProgress}/${state.taskGoal}`, {
      color: "#bd321d",
      fontFamily: UI_THEME.fontFamily,
      fontSize: "14px",
      fontStyle: "900"
    }).setOrigin(1, 0);
    const bar = ProgressBar.create(this.scene, 64, height - 18, width - 78, 10, progress, { fill: UI_THEME.colors.gold });
    container.add([skewer, label, value, bar]);
    return container;
  }

  private drawEnergyPanel(x: number, y: number, width: number, height: number, state: PlayingUiState): Phaser.GameObjects.Container {
    const panel = WoodPanel.create(this.scene, x, y, width, height, { radius: 14 });
    const energy = EnergyBar.create(this.scene, 12, height / 2 - 4, width - 18, 12, state.energy, state.maxEnergy, "01:58 后+1");
    panel.add(energy);
    return panel;
  }

  private drawFlame(graphics: Phaser.GameObjects.Graphics, x: number, y: number, scale: number): void {
    graphics.fillStyle(0xe5361f, 0.96);
    graphics.fillTriangle(x, y - 18 * scale, x - 16 * scale, y + 20 * scale, x + 18 * scale, y + 20 * scale);
    graphics.fillStyle(0xff8b1f, 0.95);
    graphics.fillTriangle(x + 4 * scale, y - 8 * scale, x - 8 * scale, y + 20 * scale, x + 15 * scale, y + 20 * scale);
    graphics.fillStyle(0xffdf62, 0.9);
    graphics.fillTriangle(x + 2 * scale, y + 1 * scale, x - 4 * scale, y + 18 * scale, x + 9 * scale, y + 18 * scale);
  }

  private track<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.playingObjects.push(object);
    return object;
  }
}
