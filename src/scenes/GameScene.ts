import Phaser from "phaser";
import { HIT_ZONE_DEPTH, SCREEN_TEMPLATE_KEYS } from "../config/designConfig";
import { GAME_CONFIG } from "../config/gameConfig";
import {
  GAMEPLAY_HIT_ZONES,
  PAUSE_HIT_ZONES,
  RESULT_HIT_ZONES,
  TASK_REWARD_HIT_ZONES,
  type HitZoneDefinition
} from "../config/uiCoordinates";
import { BoardModel } from "../models/BoardModel";
import { createInitialGameState } from "../models/GameState";
import { DynamicBoardRenderer } from "../render/DynamicBoardRenderer";
import { DynamicPieceRenderer } from "../render/DynamicPieceRenderer";
import { EffectsRenderer } from "../render/EffectsRenderer";
import { FloatingFeedbackLayer } from "../render/FloatingFeedbackLayer";
import { NextRowPreviewRenderer } from "../render/NextRowPreviewRenderer";
import { AudioManager } from "../systems/AudioManager";
import { InputController, type MoveResolution } from "../systems/InputController";
import { RowSpawner } from "../systems/RowSpawner";
import {
  TurnResolver,
  type GravityAnimationEvent,
  type TurnAnimationHooks
} from "../systems/TurnResolver";
import { TemplateScreen } from "../ui/TemplateScreen";
import { TransparentHitZone } from "../ui/TransparentHitZone";

const LOSE_RESULT_DELAY_MS = 220;

export class GameScene extends Phaser.Scene {
  private readonly audioManager = AudioManager.getInstance();
  private readonly board = new BoardModel(GAME_CONFIG.rows, GAME_CONFIG.cols);
  private readonly gameState = createInitialGameState();
  private readonly inputController = new InputController();
  private readonly rowSpawner = new RowSpawner(1);
  private readonly turnResolver = new TurnResolver(this.board, {
    state: this.gameState,
    rowSpawner: this.rowSpawner,
    inputController: this.inputController,
    nextRowPieces: []
  });

  private currentTemplate: TemplateScreen | null = null;
  private readonly hitZones: TransparentHitZone[] = [];
  private boardRenderer: DynamicBoardRenderer | null = null;
  private pieceRenderer: DynamicPieceRenderer | null = null;
  private nextRowPreviewRenderer: NextRowPreviewRenderer | null = null;
  private effectsRenderer: EffectsRenderer | null = null;
  private feedbackLayer: FloatingFeedbackLayer | null = null;

  constructor() {
    super("GameScene");
  }

  create(): void {
    TransparentHitZone.installDebugToggle(this);
    this.input.once(Phaser.Input.Events.POINTER_DOWN, () => {
      void this.audioManager.unlock();
    });

    this.restartGame();
  }

  private restartGame(): void {
    this.turnResolver.restart();
    this.showGameplay();
  }

  private showGameplay(): void {
    this.setTemplate(SCREEN_TEMPLATE_KEYS.gameplay);
    this.createGameplayRenderers();
    this.configureTurnAnimations();
    this.bindGameplayInput();
    this.renderGameplayState();
    this.audioManager.resumeBgm();

    this.addHitZone(GAMEPLAY_HIT_ZONES.leaderboard, () => this.showResult());
    this.addHitZone(GAMEPLAY_HIT_ZONES.pause, () => this.showPause());
    this.addHitZone(GAMEPLAY_HIT_ZONES.more, () => this.showPause());
    this.addHitZone(GAMEPLAY_HIT_ZONES.taskReward, () => this.showTaskReward());
    this.addHitZone(GAMEPLAY_HIT_ZONES.energy, () => undefined);
    this.addHitZone(GAMEPLAY_HIT_ZONES.tools, () => this.showTaskReward());
    this.addHitZone(GAMEPLAY_HIT_ZONES.result, () => this.showResult());
    this.addHitZone(GAMEPLAY_HIT_ZONES.back, () => this.returnHome());
    this.addHitZone(GAMEPLAY_HIT_ZONES.shop, () => this.showResult());
  }

  private showPause(): void {
    if (this.turnResolver.getState().status !== "playing") {
      return;
    }

    this.turnResolver.pause();
    this.setTemplate(SCREEN_TEMPLATE_KEYS.pause);
    this.audioManager.pauseBgm();

    this.addHitZone(PAUSE_HIT_ZONES.continueGame, () => this.resumeGame());
    this.addHitZone(PAUSE_HIT_ZONES.restart, () => this.restartGame());
    this.addHitZone(PAUSE_HIT_ZONES.sfxToggle, () => this.toggleSfx());
    this.addHitZone(PAUSE_HIT_ZONES.musicToggle, () => this.toggleMusic());
    this.addHitZone(PAUSE_HIT_ZONES.home, () => this.returnHome());
    this.addHitZone(PAUSE_HIT_ZONES.close, () => this.resumeGame());
  }

  private resumeGame(): void {
    this.turnResolver.resume();
    this.showGameplay();
  }

  private showTaskReward(): void {
    if (this.turnResolver.getState().status === "resolving") {
      return;
    }

    this.setTemplate(SCREEN_TEMPLATE_KEYS.taskReward);

    this.addHitZone(TASK_REWARD_HIT_ZONES.claim, () => this.claimRewardAndContinue());
    this.addHitZone(TASK_REWARD_HIT_ZONES.continueGame, () => this.claimRewardAndContinue());
  }

  private claimRewardAndContinue(): void {
    const result = this.turnResolver.claimReward();
    if (result.claimed) {
      this.audioManager.playReward();
    }

    this.showGameplay();
  }

  private showResult(): void {
    if (this.turnResolver.getState().status === "resolving") {
      return;
    }

    this.setTemplate(SCREEN_TEMPLATE_KEYS.result);
    this.audioManager.stopBgm();

    this.addHitZone(RESULT_HIT_ZONES.replay, () => this.restartGame());
    this.addHitZone(RESULT_HIT_ZONES.home, () => this.returnHome());
    this.addHitZone(RESULT_HIT_ZONES.share, () => undefined);
  }

  private createGameplayRenderers(): void {
    this.boardRenderer = new DynamicBoardRenderer(this);
    this.pieceRenderer = new DynamicPieceRenderer(this);
    this.nextRowPreviewRenderer = new NextRowPreviewRenderer(this);
    this.effectsRenderer = new EffectsRenderer(this, this.pieceRenderer, this.nextRowPreviewRenderer);
    this.feedbackLayer = new FloatingFeedbackLayer(this);
  }

  private configureTurnAnimations(): void {
    const hooks: TurnAnimationHooks = {
      moveApplied: ({ pieces }) => {
        this.pieceRenderer?.clearDragState();
        this.pieceRenderer?.renderPieces(pieces);
      },
      clearRows: async (event) => {
        this.audioManager.playRowClear(event.clearedRows.length);
        this.audioManager.playCollectToken(event.collectedTokens.length);
        await this.effectsRenderer?.playClearRows(event);
      },
      gravity: async (event) => {
        if (hasRowMovement(event.piecesBeforeGravity, event.piecesAfterGravity)) {
          this.audioManager.playGravityDrop();
        }

        await this.effectsRenderer?.playGravity(event);
      },
      shiftUpAndInsert: async (event) => {
        this.audioManager.playSpawnRow();
        await this.effectsRenderer?.playShiftUpAndInsert(event);
      },
      previewRefresh: async (event) => {
        await this.effectsRenderer?.playPreviewRefresh(event.nextRowPreview);
      }
    };

    this.turnResolver.setAnimationHooks(hooks);
  }

  private bindGameplayInput(): void {
    const pieceRenderer = this.pieceRenderer;
    if (!pieceRenderer) {
      return;
    }

    this.inputController.bind({
      scene: this,
      board: this.board,
      pieceRenderer,
      getPieces: () => this.board.getPieces(),
      resolveMove: (pieceId, targetCol) => this.turnResolver.resolveMove(pieceId, targetCol),
      onBoardChanged: (result) => this.handleTurnResult(result),
      onInvalidMove: () => this.audioManager.playInvalidMove(),
      onNoOpMove: () => this.audioManager.playInvalidMove(),
      onMoveRejected: () => {
        this.audioManager.playEnergyLow();
        this.feedbackLayer?.showEnergyLow();
      },
      onDragStart: () => {
        void this.audioManager.unlock();
        this.audioManager.playDragStart();
      },
      onSnap: () => this.audioManager.playSnap()
    });
  }

  private handleTurnResult(result: MoveResolution): void {
    this.renderGameplayState();

    if (result.scoreGained > 0) {
      this.audioManager.playScorePopup();
      this.feedbackLayer?.showScoreGain(result.scoreGained);
    }

    if (result.rowsCleared >= 2) {
      this.feedbackLayer?.showCombo(result.rowsCleared);
    }

    if (result.taskCompleted) {
      this.feedbackLayer?.showTaskComplete();
    }

    if (result.newStatus === "reward") {
      this.time.delayedCall(LOSE_RESULT_DELAY_MS, () => this.showTaskReward());
      return;
    }

    if (result.newStatus === "lose") {
      this.audioManager.playLose();
      this.audioManager.stopBgm();
      this.effectsRenderer?.playLoseDim();
      this.time.delayedCall(LOSE_RESULT_DELAY_MS, () => this.showResult());
    }
  }

  private renderGameplayState(): void {
    this.boardRenderer?.drawBoard();
    this.pieceRenderer?.renderPieces(this.board.getPieces());
    this.nextRowPreviewRenderer?.render(this.turnResolver.getState().nextRowPreview);
  }

  private setTemplate(textureKey: string): void {
    this.clearScreen();
    this.currentTemplate = new TemplateScreen(this, textureKey);
  }

  private addHitZone(definition: HitZoneDefinition, callback: () => void): void {
    this.hitZones.push(
      new TransparentHitZone(this, definition, () => {
        this.playClick();
        callback();
      }, {
        label: definition.label,
        depth: HIT_ZONE_DEPTH
      })
    );
  }

  private clearScreen(): void {
    this.currentTemplate?.destroy();
    this.currentTemplate = null;

    while (this.hitZones.length > 0) {
      this.hitZones.pop()?.destroy();
    }

    this.inputController.destroy();
    this.feedbackLayer?.destroy();
    this.effectsRenderer?.destroy();
    this.nextRowPreviewRenderer?.destroy();
    this.pieceRenderer?.destroy();
    this.boardRenderer?.destroy();

    this.feedbackLayer = null;
    this.effectsRenderer = null;
    this.nextRowPreviewRenderer = null;
    this.pieceRenderer = null;
    this.boardRenderer = null;
  }

  private toggleSfx(): void {
    const settings = this.audioManager.getSettings();
    this.audioManager.setMuted(!settings.muted);
  }

  private toggleMusic(): void {
    const settings = this.audioManager.getSettings();
    this.audioManager.setMusicEnabled(!settings.musicEnabled);
  }

  private returnHome(): void {
    if (this.turnResolver.getState().status === "resolving") {
      return;
    }

    this.audioManager.stopBgm();
    this.clearScreen();
    this.scene.start("MenuScene");
  }

  private playClick(): void {
    void this.audioManager.unlock();
    this.audioManager.playUIClick();
  }
}

function hasRowMovement(
  beforePieces: GravityAnimationEvent["piecesBeforeGravity"],
  afterPieces: GravityAnimationEvent["piecesAfterGravity"]
): boolean {
  const afterById = new Map(afterPieces.map((piece) => [piece.id, piece]));
  return beforePieces.some((piece) => afterById.get(piece.id)?.row !== piece.row);
}
