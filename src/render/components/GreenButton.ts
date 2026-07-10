import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";
import type { ButtonOptions } from "./GoldButton";

export class GreenButton {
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

    graphics.fillStyle(0x000000, 0.24 * alpha);
    graphics.fillRoundedRect(-width / 2 + 2, -height / 2 + 5, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.greenDark, alpha);
    graphics.fillRoundedRect(-width / 2, -height / 2, width, height, radius);
    graphics.fillStyle(UI_THEME.colors.green, alpha);
    graphics.fillRoundedRect(-width / 2 + 4, -height / 2 + 4, width - 8, height - 8, Math.max(4, radius - 4));
    graphics.fillStyle(UI_THEME.colors.greenLight, 0.32 * alpha);
    graphics.fillRoundedRect(-width / 2 + 8, -height / 2 + 7, width - 16, Math.max(6, height * 0.28), Math.max(3, radius - 8));
    graphics.lineStyle(3, UI_THEME.colors.woodStroke, 0.66 * alpha);
    graphics.strokeRoundedRect(-width / 2, -height / 2, width, height, radius);

    const labelText = scene.add
      .text(0, -1, label, {
        color: "#f8ffe8",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${options.fontSize ?? 22}px`,
        fontStyle: "900",
        stroke: "#2b5f12",
        strokeThickness: 4
      })
      .setOrigin(0.5);

    const children: Phaser.GameObjects.GameObject[] = [graphics, labelText];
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
