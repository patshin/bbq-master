import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";
import { CreamCard } from "./CreamCard";
import { WoodPanel } from "./WoodPanel";

export type ModalPanelOptions = {
  depth?: number;
  title?: string;
};

export class ModalPanel {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    width: number,
    height: number,
    options: ModalPanelOptions = {}
  ): Phaser.GameObjects.Container {
    const depth = options.depth ?? UI_THEME.depth.modal;
    const container = scene.add.container(x, y).setDepth(depth);
    const base = WoodPanel.create(scene, 0, 0, width, height, { depth, radius: UI_THEME.radius.panel, plankLines: false });
    const card = CreamCard.create(scene, 12, 18, width - 24, height - 30, { depth, radius: UI_THEME.radius.panel, dotted: true });
    container.add([base, card]);

    if (options.title) {
      const sign = WoodPanel.create(scene, width / 2 - 118, -24, 236, 58, { depth: depth + 1, radius: 16, light: false });
      const title = scene.add
        .text(width / 2, 5, options.title, {
          color: "#ffe88b",
          fontFamily: UI_THEME.fontFamily,
          fontSize: "32px",
          fontStyle: "900",
          stroke: "#7a2b12",
          strokeThickness: 5
        })
        .setOrigin(0.5)
        .setDepth(depth + 2);
      container.add([sign, title]);
    }

    container.setSize(width, height);
    return container;
  }
}
