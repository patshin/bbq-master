import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export type ButtonOptions = {
  depth?: number;
  fontSize?: number;
  disabled?: boolean;
  icon?: string;
};

export class GoldButton {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    onClick?: () => void,
    options: ButtonOptions = {}
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const graphics = scene.add.graphics();
    const alpha = options.disabled ? 0.55 : 1;
    const radius = Math.min(UI_THEME.radius.button, height / 2);

    graphics.fillStyle(0x000000, 0.26 * alpha);
    graphics.fillRoundedRect(-width / 2 + 2, -height / 2 + 5, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.goldDeep, alpha);
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.gold, alpha);
    graphics.fillRoundedRect(-width / 2 + 4, -height / 2 + 4, width - 8, height - 8, Math.max(4, radius - 4));
    graphics.fillStyle(UI_THEME.colors.goldLight, 0.42 * alpha);
    graphics.fillRoundedRect(-width / 2 + 8, -height / 2 + 7, width - 16, Math.max(6, height * 0.28), Math.max(3, radius - 8));
    graphics.lineStyle(3, UI_THEME.colors.woodStroke, 0.7 * alpha);
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);
    graphics.lineStyle(1, 0xffffff, 0.34 * alpha);
    graphics.strokeRoundedRect(-width / 2 + 8, -height / 2 + 8, width - 16, height - 16, Math.max(3, radius - 8));

    const labelText = scene.add
      .text(options.icon ? 11 : 0, -1, label, {
        color: "#62270f",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${options.fontSize ?? 24}px`,
        fontStyle: "900",
        stroke: "#fff1bf",
        strokeThickness: 3
      })
      .setOrigin(0.5);

    const children: Phaser.GameObjects.GameObject[] = [graphics];
    if (options.icon) {
      const icon = scene.add
        .text(-width / 2 + 34, -1, options.icon, {
          color: "#fff0bd",
          fontFamily: UI_THEME.fontFamily,
          fontSize: `${Math.round((options.fontSize ?? 24) * 1.05)}px`,
          fontStyle: "900",
          stroke: "#7a2b12",
          strokeThickness: 3
        })
        .setOrigin(0.5);
      children.push(icon);
    }
    children.push(labelText);

    if (onClick && !options.disabled) {
      const zone = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
      zone.on(Phaser.Input.Events.POINTER_DOWN, onClick);
      children.push(zone);
    }

    container.add(children);
    container.setSize(width, height);
    return container;
  }
}
