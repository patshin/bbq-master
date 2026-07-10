import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";
import { ProgressBar } from "./ProgressBar";

export class EnergyBar {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    energy: number,
    maxEnergy: number,
    recoveryText?: string,
    depth: number = UI_THEME.depth.hud
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(depth);
    const progress = maxEnergy <= 0 ? 0 : energy / maxEnergy;
    const compact = width < 138;
    const iconSize = compact ? 20 : 24;
    const iconWidth = compact ? 22 : 28;
    const icon = scene.add
      .text(0, 0, "⚡", {
        color: "#ffe56f",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${iconSize}px`,
        fontStyle: "900",
        stroke: "#79330f",
        strokeThickness: 3
      })
      .setOrigin(0, 0.5);
    const bar = ProgressBar.create(scene, iconWidth, -height / 2, width - iconWidth, height, progress, {
      fill: UI_THEME.colors.green,
      value: compact ? undefined : `${energy}/${maxEnergy}`,
      label: compact ? undefined : "能量",
      depth
    });
    const children: Phaser.GameObjects.GameObject[] = [icon, bar];

    if (compact) {
      children.push(scene.add.text(width / 2 + 5, -height - 8, `${energy}/${maxEnergy}`, {
        color: "#fff5dd",
        fontFamily: UI_THEME.fontFamily,
        fontSize: "12px",
        fontStyle: "900",
        stroke: "#2a1209",
        strokeThickness: 2
      }).setOrigin(0.5, 0));
    }

    container.add(children);

    if (recoveryText) {
      const recovery = scene.add
        .text(34, height / 2 + 7, recoveryText, {
          color: "#ffe1a2",
          fontFamily: UI_THEME.fontFamily,
          fontSize: "12px",
          fontStyle: "800",
          stroke: "#2a1209",
          strokeThickness: 2
        })
        .setOrigin(0, 0);
      container.add(recovery);
    }

    container.setSize(width, height);
    return container;
  }
}
