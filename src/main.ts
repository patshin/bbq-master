import Phaser from "phaser";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "./config/designConfig";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";
import { MenuScene } from "./scenes/MenuScene";
import "./style.css";

new Phaser.Game({
  // The canvas is an interaction/effects layer over the native template image.
  type: Phaser.CANVAS,
  parent: "game-root",
  width: DESIGN_WIDTH,
  height: DESIGN_HEIGHT,
  transparent: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, MenuScene, GameScene]
});
