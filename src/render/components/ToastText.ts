import Phaser from "phaser";
import { UI_THEME } from "../../config/uiTheme";

export class ToastText {
  static create(
    scene: Phaser.Scene,
    x: number,
    y: number,
    text: string,
    fontSize = 20,
    depth: number = UI_THEME.depth.modalText
  ): Phaser.GameObjects.Text {
    return scene.add
      .text(x, y, text, {
        color: "#ffe98f",
        fontFamily: UI_THEME.fontFamily,
        fontSize: `${fontSize}px`,
        fontStyle: "900",
        stroke: "#7a2b12",
        strokeThickness: fontSize >= 28 ? 5 : 3,
        shadow: {
          color: "#2a0e05",
          blur: 4,
          offsetY: 3,
          fill: true
        }
      })
      .setOrigin(0.5)
      .setDepth(depth);
  }
}
