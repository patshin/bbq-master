import Phaser from "phaser";
import { DESIGN_HEIGHT, DESIGN_WIDTH, TEMPLATE_DEPTH } from "../config/designConfig";

export class TemplateScreen {
  private readonly image: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, textureKey: string, depth = TEMPLATE_DEPTH) {
    this.image = scene.add
      .image(0, 0, textureKey)
      .setOrigin(0, 0)
      .setDepth(depth)
      .setDisplaySize(DESIGN_WIDTH, DESIGN_HEIGHT);
  }

  setVisible(visible: boolean): this {
    this.image.setVisible(visible);
    return this;
  }

  setAlpha(alpha: number): this {
    this.image.setAlpha(alpha);
    return this;
  }

  destroy(): void {
    this.image.destroy();
  }
}

