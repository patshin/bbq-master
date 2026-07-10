import Phaser from "phaser";
import { GAME_CONFIG, SCORE_POPUP_MS } from "../config/gameConfig";
import { GAMEPLAY_RECTS } from "../config/uiCoordinates";

export class FloatingFeedbackLayer {
  private readonly containers = new Set<Phaser.GameObjects.Container>();

  constructor(private readonly scene: Phaser.Scene) {}

  destroy(): void {
    for (const container of this.containers) {
      container.destroy(true);
    }

    this.containers.clear();
  }

  showScoreGain(amount: number): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText(`炙烤值 +${amount}`, rect.x + rect.width / 2, rect.y + rect.height * 0.28, "#ffe07a", 44, true);
  }

  showCombo(count: number): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText(`${count}次连击!`, rect.x + rect.width / 2, rect.y + rect.height * 0.42, "#ff8a3d", 52, true);
  }

  showEnergyLow(): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText("炭火不足", rect.x + rect.width / 2, rect.y - 34, "#ff766f", 28);
  }

  showTaskComplete(): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText("任务完成", rect.x + rect.width / 2, rect.y - 34, "#8ff0a4", 28);
  }

  showReward(): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText("奖励到手", rect.x + rect.width / 2, rect.y - 34, "#ffd68a", 30);
  }

  showToolHint(text: string): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText(text, rect.x + rect.width / 2, rect.y - 34, "#ffd68a", 28);
  }

  showToolInvalid(text = "工具无效"): Phaser.GameObjects.Container {
    const rect = GAMEPLAY_RECTS.floatingFeedbackLayer;
    return this.floatText(text, rect.x + rect.width / 2, rect.y - 34, "#ff766f", 28);
  }

  private floatText(
    text: string,
    x: number,
    y: number,
    color: string,
    fontSize: number,
    decorated = false
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(x, y).setDepth(68);
    const burst = this.scene.add.graphics();
    const bannerWidth = Math.min(430, Math.max(210, text.length * fontSize * 0.62));
    this.containers.add(container);

    if (decorated) {
      burst.fillStyle(0xffc34a, 0.22);
      burst.fillRoundedRect(-bannerWidth / 2, fontSize * 0.2, bannerWidth, fontSize * 0.76, 14);
      burst.lineStyle(3, 0xff7a23, 0.64);
      burst.strokeRoundedRect(-bannerWidth / 2 + 6, fontSize * 0.2 + 5, bannerWidth - 12, fontSize * 0.76 - 10, 11);
      this.drawSpark(burst, -bannerWidth / 2 - 26, -8, 18, 0xfff1a2);
      this.drawSpark(burst, bannerWidth / 2 + 26, 6, 17, 0xfff1a2);
      this.drawSpark(burst, -bannerWidth / 2 + 30, -24, 9, 0xffffff);
      this.drawSpark(burst, bannerWidth / 2 - 34, -28, 8, 0xffffff);
    }

    const label = this.scene.add
      .text(0, 0, text, {
        color,
        fontFamily: GAME_CONFIG.fonts.ui,
        fontSize: `${fontSize}px`,
        fontStyle: "800",
        stroke: "#3b160b",
        strokeThickness: decorated ? 8 : 6
      })
      .setOrigin(0.5);
    label.setShadow(0, 4, "#8f2c0d", decorated ? 9 : 5, true, true);

    container.add([burst, label]);
    container.setScale(decorated ? 0.92 : 1);

    this.scene.tweens.add({
      targets: container,
      y: y - 32,
      alpha: 0,
      scale: decorated ? 1.05 : 1,
      duration: SCORE_POPUP_MS,
      ease: "Cubic.easeOut",
      onComplete: () => {
        this.containers.delete(container);
        container.destroy(true);
      }
    });

    return container;
  }

  private drawSpark(
    graphics: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    radius: number,
    color: number
  ): void {
    graphics.fillStyle(color, 0.9);
    graphics.beginPath();
    graphics.moveTo(x, y - radius);
    graphics.lineTo(x + radius * 0.32, y - radius * 0.32);
    graphics.lineTo(x + radius, y);
    graphics.lineTo(x + radius * 0.32, y + radius * 0.32);
    graphics.lineTo(x, y + radius);
    graphics.lineTo(x - radius * 0.32, y + radius * 0.32);
    graphics.lineTo(x - radius, y);
    graphics.lineTo(x - radius * 0.32, y - radius * 0.32);
    graphics.closePath();
    graphics.fillPath();
  }
}
