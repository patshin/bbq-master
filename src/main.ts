import Phaser from "phaser";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "./config/designConfig";
import { GAME_CONFIG } from "./config/gameConfig";
import { BootScene } from "./scenes/BootScene";
import { GameScene } from "./scenes/GameScene";
import { MenuScene } from "./scenes/MenuScene";
import "./style.css";

new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game-root",
  width: DESIGN_WIDTH,
  height: DESIGN_HEIGHT,
  backgroundColor: GAME_CONFIG.colors.background,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [BootScene, MenuScene, GameScene]
});
