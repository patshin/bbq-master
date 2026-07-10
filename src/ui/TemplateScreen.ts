import Phaser from "phaser";
import {
  SCREEN_TEMPLATE_KEYS,
  SCREEN_TEMPLATE_PATHS,
  TEMPLATE_DEPTH
} from "../config/designConfig";

const TEMPLATE_PATH_BY_KEY: Record<string, string> = {
  [SCREEN_TEMPLATE_KEYS.home]: SCREEN_TEMPLATE_PATHS.home,
  [SCREEN_TEMPLATE_KEYS.gameplay]: SCREEN_TEMPLATE_PATHS.gameplay,
  [SCREEN_TEMPLATE_KEYS.taskReward]: SCREEN_TEMPLATE_PATHS.taskReward,
  [SCREEN_TEMPLATE_KEYS.pause]: SCREEN_TEMPLATE_PATHS.pause,
  [SCREEN_TEMPLATE_KEYS.result]: SCREEN_TEMPLATE_PATHS.result
};

export class TemplateScreen {
  private readonly image: HTMLImageElement;

  constructor(_scene: Phaser.Scene, textureKey: string, _depth = TEMPLATE_DEPTH) {
    const image = document.querySelector<HTMLImageElement>("#screen-template");
    const path = TEMPLATE_PATH_BY_KEY[textureKey];

    if (!image || !path) {
      throw new Error(`Screen template is unavailable: ${textureKey}`);
    }

    this.image = image;
    this.image.src = path;
    this.image.style.display = "block";
    this.image.style.opacity = "1";
  }

  setVisible(visible: boolean): this {
    this.image.style.display = visible ? "block" : "none";
    return this;
  }

  setAlpha(alpha: number): this {
    this.image.style.opacity = String(alpha);
    return this;
  }

  destroy(): void {
    this.image.style.display = "none";
  }
}
