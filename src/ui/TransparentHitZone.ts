import Phaser from "phaser";
import { HIT_ZONE_DEPTH } from "../config/designConfig";
import type { DesignRect } from "../config/uiCoordinates";

type HitZoneOptions = {
  label?: string;
  depth?: number;
};

type SceneDebugState = {
  debugVisible: boolean;
  installed: boolean;
  zones: Set<TransparentHitZone>;
  handler?: (event: KeyboardEvent) => void;
};

const sceneDebugStates = new WeakMap<Phaser.Scene, SceneDebugState>();

export class TransparentHitZone {
  private readonly zone: Phaser.GameObjects.Zone;
  private readonly debugGraphics: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text | null;
  private readonly label: string;
  private readonly rect: DesignRect;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, rect: DesignRect, onClick: () => void, options: HitZoneOptions = {}) {
    this.scene = scene;
    this.rect = rect;
    this.label = options.label ?? "hit-zone";
    const depth = options.depth ?? HIT_ZONE_DEPTH;

    this.zone = scene.add
      .zone(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width, rect.height)
      .setDepth(depth)
      .setInteractive({ useHandCursor: true });
    this.zone.on(Phaser.Input.Events.POINTER_UP, onClick);

    this.debugGraphics = scene.add.graphics().setDepth(depth + 1);
    this.labelText = scene.add
      .text(rect.x + 8, rect.y + 6, this.label, {
        color: "#ffffff",
        fontFamily: "system-ui, sans-serif",
        fontSize: "18px",
        fontStyle: "700",
        stroke: "#000000",
        strokeThickness: 4
      })
      .setDepth(depth + 2)
      .setVisible(false);

    const state = getSceneDebugState(scene);
    state.zones.add(this);
    this.renderDebug(state.debugVisible);
  }

  static installDebugToggle(scene: Phaser.Scene): void {
    const state = getSceneDebugState(scene);
    if (state.installed) {
      return;
    }

    state.installed = true;
    state.handler = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "h") {
        return;
      }

      state.debugVisible = !state.debugVisible;
      for (const zone of state.zones) {
        zone.renderDebug(state.debugVisible);
      }
    };

    scene.input.keyboard?.on("keydown", state.handler);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (state.handler) {
        scene.input.keyboard?.off("keydown", state.handler);
      }

      for (const zone of [...state.zones]) {
        zone.destroy();
      }

      state.zones.clear();
      state.installed = false;
      state.handler = undefined;
    });
  }

  destroy(): void {
    const state = getSceneDebugState(this.scene);
    state.zones.delete(this);
    this.zone.destroy();
    this.debugGraphics.destroy();
    this.labelText?.destroy();
  }

  private renderDebug(visible: boolean): void {
    this.debugGraphics.clear();
    this.labelText?.setVisible(visible);

    if (!visible) {
      return;
    }

    this.debugGraphics.fillStyle(0x00d4ff, 0.12);
    this.debugGraphics.fillRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
    this.debugGraphics.lineStyle(4, 0x00d4ff, 0.9);
    this.debugGraphics.strokeRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height);
  }
}

function getSceneDebugState(scene: Phaser.Scene): SceneDebugState {
  let state = sceneDebugStates.get(scene);

  if (!state) {
    state = {
      debugVisible: false,
      installed: false,
      zones: new Set<TransparentHitZone>()
    };
    sceneDebugStates.set(scene, state);
  }

  return state;
}

