import Phaser from "phaser";
import { SCREEN_TEMPLATE_KEYS, SCREEN_TEMPLATE_PATHS } from "../config/designConfig";

export class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload(): void {
    this.load.image(SCREEN_TEMPLATE_KEYS.home, SCREEN_TEMPLATE_PATHS.home);
    this.load.image(SCREEN_TEMPLATE_KEYS.gameplay, SCREEN_TEMPLATE_PATHS.gameplay);
    this.load.image(SCREEN_TEMPLATE_KEYS.taskReward, SCREEN_TEMPLATE_PATHS.taskReward);
    this.load.image(SCREEN_TEMPLATE_KEYS.pause, SCREEN_TEMPLATE_PATHS.pause);
    this.load.image(SCREEN_TEMPLATE_KEYS.result, SCREEN_TEMPLATE_PATHS.result);
  }

  create(): void {
    this.scene.start("MenuScene");
  }
}
