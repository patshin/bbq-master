import Phaser from "phaser";
import { HIT_ZONE_DEPTH, SCREEN_TEMPLATE_KEYS } from "../config/designConfig";
import { HOME_HIT_ZONES, type HitZoneDefinition } from "../config/uiCoordinates";
import { TemplateScreen } from "../ui/TemplateScreen";
import { TransparentHitZone } from "../ui/TransparentHitZone";
import { AudioManager } from "../systems/AudioManager";

export class MenuScene extends Phaser.Scene {
  private readonly audioManager = AudioManager.getInstance();
  private readonly hitZones: TransparentHitZone[] = [];

  constructor() {
    super("MenuScene");
  }

  create(): void {
    new TemplateScreen(this, SCREEN_TEMPLATE_KEYS.home);
    TransparentHitZone.installDebugToggle(this);

    this.addHitZone(HOME_HIT_ZONES.startGame, () => {
      this.playClick();
      this.scene.start("GameScene");
    });
    this.addHitZone(HOME_HIT_ZONES.dailyTask, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.album, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.settings, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.shop, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.furnaceUpgrade, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.chef, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.backpack, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.activity, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.leaderboard, () => this.playClick());
    this.addHitZone(HOME_HIT_ZONES.mail, () => this.playClick());

    this.input.once(Phaser.Input.Events.POINTER_DOWN, () => {
      void this.audioManager.unlock();
    });
  }

  private addHitZone(definition: HitZoneDefinition, callback: () => void): void {
    this.hitZones.push(
      new TransparentHitZone(this, definition, callback, {
        label: definition.label,
        depth: HIT_ZONE_DEPTH
      })
    );
  }

  private playClick(): void {
    void this.audioManager.unlock();
    this.audioManager.playUIClick();
  }
}
