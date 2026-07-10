import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export type RoundIconButtonOptions = {
  depth?: number;
  label?: string;
  fontSize?: number;
};

export class RoundIconButton {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    size: number,
    glyph: string,
    onClick?: () => void,
    options: RoundIconButtonOptions = {}
  ): Phaser.GameObjects.Container {
    const container = scene.add.container(x, y).setDepth(options.depth ?? UI_THEME.depth.hud);
    const radius = size / 2;
    const graphics = scene.add.graphics();
    graphics.fillStyle(0x000000, 0.24);
    graphics.fillCircle(2, 4, radius);
    graphics.fillStyle(UI_THEME.colors.woodDark, 1);
    graphics.fillCircle(0, 0, radius);
    graphics.fillStyle(0x5a2b17, 1);
    graphics.fillCircle(0, 0, radius - 4);
    graphics.lineStyle(3, UI_THEME.colors.goldLight, 0.75);
    graphics.strokeCircle(0, 0, radius);
    graphics.lineStyle(1, 0xffffff, 0.16);
    graphics.strokeCircle(0, 0, radius - 7);

    const icon = scene.add
      .text(0, options.label ? -3 : 0, glyph, {
        color: "#ffe6a3",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${options.fontSize ?? Math.round(size * 0.48)}px`,
        fontStyle: "900",
        stroke: "#2b1209",
        strokeThickness: 2
      })
      .setOrigin(0.5);

    const children: Phaser.GameObjects.GameObject[] = [graphics, icon];
    if (options.label) {
      const label = scene.add
        .text(0, radius + 12, options.label, {
          color: "#fff1c8",
          fontFamily: UI_THEME.fontFamily,
          fontSize: "12px",
          fontStyle: "800",
          stroke: "#2b1209",
          strokeThickness: 3
        })
        .setOrigin(0.5);
      children.push(label);
    }

    if (onClick) {
      const zone = scene.add.zone(0, 0, size, size).setInteractive({ useHandCursor: true });
      zone.on(Phaser.Input.Events.POINTER_DOWN, onClick);
      children.push(zone);
    }

    container.add(children);
    container.setSize(size, size);
    return container;
  }
}
