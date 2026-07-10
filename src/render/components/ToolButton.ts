import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";
import { Badge } from "./Badge";

export type ToolButtonOptions = {
  depth?: number;
  active?: boolean;
  disabled?: boolean;
  glyph?: string;
  count?: number;
  onClick?: () => void;
};

export class ToolButton {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
    options: ToolButtonOptions = {}
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const graphics = scene.add.graphics();
    const alpha = options.disabled ? 0.48 : 1;
    const active = options.active ?? false;
    const radius = 13;

    graphics.fillStyle(0x000000, 0.24 * alpha);
    graphics.fillRoundedRect(2, 4, width, height, radius);
    graphics.fillStyle(active ? 0x7a391c : 0x9b5524, alpha);
    graphics.fillRoundedRect(0, 0, width, height, radius);
    graphics.fillStyle(0xd7893a, 0.34 * alpha);
    graphics.fillRoundedRect(5, 5, width - 10, Math.max(8, height * 0.28), 9);
    graphics.lineStyle(active ? 4 : 3, active ? UI_THEME.colors.goldLight : UI_THEME.colors.woodStroke, 0.78 * alpha);
    graphics.strokeRoundedRect(0, 0, width, height, radius);

    const icon = scene.add
      .text(width / 2, height * 0.38, options.glyph ?? "●", {
        color: "#ffe7ad",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${Math.round(height * 0.38)}px`,
        fontStyle: "900",
        stroke: "#4b1d0f",
        strokeThickness: 3
      })
      .setOrigin(0.5);
    const labelText = scene.add
      .text(width / 2, height - 15, label, {
        color: "#fff0c4",
        fontFamily: UI_THEME.fontFamily,
        fontSize: "13px",
        fontStyle: "900",
        stroke: "#4b1d0f",
        strokeThickness: 3
      })
      .setOrigin(0.5);

    const children: Phaser.GameObjects.GameObject[] = [graphics, icon, labelText];
    if (typeof options.count === "number") {
      children.push(Badge.create(scene, width - 7, 7, String(options.count), 13, (options.depth ?? UI_THEME.depth.hud) + 1));
    }
    if (options.onClick && !options.disabled) {
      const zone = scene.add.zone(width / 2, height / 2, width, height).setInteractive({ useHandCursor: true });
      zone.on(Phaser.Input.Events.POINTER_DOWN, options.onClick);
      children.push(zone);
    }

    container.add(children);
    container.setSize(width, height);
    return container;
  }
}
