import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export type ProgressBarOptions = {
  fill?: number;
  track?: number;
  depth?: number;
  label?: string;
  value?: string;
  showSpark?: boolean;
};

export class ProgressBar {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    progress: number,
    options: ProgressBarOptions = {}
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const graphics = scene.add.graphics();
    const clamped = Phaser.Math.Clamp(progress, 0, 1);
    const radius = height / 2;
    const fill = options.fill ?? UI_THEME.colors.gold;
    const track = options.track ?? UI_THEME.colors.coal;

    graphics.fillStyle(track, 0.76);
    graphics.fillRoundedRect(0, 0, width, height, radius);
    graphics.fillStyle(0x000000, 0.22);
    graphics.fillRoundedRect(3, 3, width - 6, height - 6, Math.max(1, radius - 3));
    if (clamped > 0) {
      const fillWidth = Math.max(height, width * clamped);
      graphics.fillStyle(fill, 1);
      graphics.fillRoundedRect(3, 3, fillWidth - 6, height - 6, Math.max(1, radius - 3));
      graphics.fillStyle(0xffffff, 0.28);
      graphics.fillRoundedRect(6, 5, Math.max(4, fillWidth - 12), Math.max(2, height * 0.25), 3);
    }
    graphics.lineStyle(2, UI_THEME.colors.creamStroke, 0.5);
    graphics.strokeRoundedRect(0, 0, width, height, radius);

    const children: Phaser.GameObjects.GameObject[] = [graphics];
    if (options.label) {
      children.push(scene.add.text(0, -18, options.label, {
        color: "#ffd88f",
        fontFamily: UI_THEME.fontFamily,
        fontSize: "13px",
        fontStyle: "900",
        stroke: "#2a1209",
        strokeThickness: 2
      }));
    }
    if (options.value) {
      children.push(scene.add.text(width, -18, options.value, {
        color: "#fff5dd",
        fontFamily: UI_THEME.fontFamily,
        fontSize: "13px",
        fontStyle: "900",
        stroke: "#2a1209",
        strokeThickness: 2
      }).setOrigin(1, 0));
    }

    container.add(children);
    container.setSize(width, height);
    return container;
  }
}
