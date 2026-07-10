export type AudioSettings = {
  muted: boolean;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  musicEnabled: boolean;
};

type ToneOptions = {
  frequency: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
  startTime?: number;
  endFrequency?: number;
  attack?: number;
  release?: number;
};

type NoiseOptions = {
  duration: number;
  volume?: number;
  startTime?: number;
  filterType?: BiquadFilterType;
  frequency?: number;
  endFrequency?: number;
};

const STORAGE_KEY = "bbq-master-audio-settings";
const BGM_BPM = 75;
const BGM_BEAT_SECONDS = 60 / BGM_BPM;
const BGM_LOOP_SECONDS = 16;
const BGM_SCHEDULE_AHEAD_SECONDS = 18;
const BGM_SCHEDULE_POLL_MS = 2200;

const DEFAULT_SETTINGS: AudioSettings = {
  muted: false,
  masterVolume: 0.82,
  sfxVolume: 0.72,
  musicVolume: 0.28,
  musicEnabled: true
};

export class AudioManager {
  private static sharedInstance: AudioManager | null = null;

  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private settings: AudioSettings = loadSettings();
  private bgmPlaying = false;
  private bgmPaused = false;
  private nextBgmLoopTime = 0;
  private bgmTimer: number | null = null;
  private readonly activeMusicSources = new Set<AudioScheduledSourceNode>();

  static getInstance(): AudioManager {
    if (!AudioManager.sharedInstance) {
      AudioManager.sharedInstance = new AudioManager();
    }

    return AudioManager.sharedInstance;
  }

  async unlock(): Promise<void> {
    try {
      const context = this.getOrCreateContext();
      if (!context) {
        return;
      }

      if (context.state === "suspended") {
        await context.resume();
      }

      this.updateMasterGain();
    } catch {
      // Audio must never block gameplay.
    }
  }

  getSettings(): AudioSettings {
    return { ...this.settings };
  }

  setMuted(muted: boolean): void {
    this.settings = { ...this.settings, muted };
    this.persistSettings();
    this.updateMasterGain();
  }

  setMasterVolume(volume: number): void {
    this.settings = { ...this.settings, masterVolume: clamp01(volume) };
    this.persistSettings();
    this.updateMasterGain();
  }

  setSfxVolume(volume: number): void {
    this.settings = { ...this.settings, sfxVolume: clamp01(volume) };
    this.persistSettings();
    this.updateMasterGain();
  }

  setMusicVolume(volume: number): void {
    this.settings = { ...this.settings, musicVolume: clamp01(volume) };
    this.persistSettings();
    this.updateMasterGain();
  }

  setMusicEnabled(enabled: boolean): void {
    this.settings = { ...this.settings, musicEnabled: enabled };
    this.persistSettings();

    if (enabled) {
      this.startBgm();
    } else {
      this.stopBgm();
    }
  }

  startBgm(): void {
    try {
      if (!this.settings.musicEnabled) {
        return;
      }

      const context = this.getOrCreateContext();
      if (!context) {
        return;
      }

      if (context.state === "suspended") {
        void context.resume().catch(() => undefined);
      }

      this.clearBgmTimer();
      this.bgmPlaying = true;
      this.bgmPaused = false;
      this.nextBgmLoopTime = Math.max(context.currentTime + 0.08, this.nextBgmLoopTime || 0);
      this.updateMasterGain();
      this.scheduleUpcomingBgm();
    } catch {
      // Audio must never block gameplay.
    }
  }

  stopBgm(): void {
    try {
      this.bgmPlaying = false;
      this.bgmPaused = false;
      this.nextBgmLoopTime = 0;
      this.clearBgmTimer();
      this.fadeMusicGainTo(0, 0.28);
      this.stopActiveMusicSourcesAfter(320);
    } catch {
      // Audio must never block gameplay.
    }
  }

  pauseBgm(): void {
    try {
      if (!this.bgmPlaying) {
        return;
      }

      this.bgmPlaying = false;
      this.bgmPaused = true;
      this.nextBgmLoopTime = 0;
      this.clearBgmTimer();
      this.fadeMusicGainTo(0, 0.18);
      this.stopActiveMusicSourcesAfter(220);
    } catch {
      // Audio must never block gameplay.
    }
  }

  resumeBgm(): void {
    this.startBgm();
  }

  playUIClick(): void {
    this.playChord([
      { frequency: 520, endFrequency: 440, duration: 0.045, type: "triangle", volume: 0.08 },
      { frequency: 980, duration: 0.03, type: "sine", volume: 0.035, startTime: 0.012 }
    ]);
  }

  playUiClick(): void {
    this.playUIClick();
  }

  playDragStart(): void {
    this.playChord([
      { frequency: 260, endFrequency: 340, duration: 0.04, type: "triangle", volume: 0.055 },
      { frequency: 680, duration: 0.025, type: "sine", volume: 0.035 }
    ]);
  }

  playSnap(): void {
    this.playChord([
      { frequency: 620, endFrequency: 900, duration: 0.07, type: "sine", volume: 0.08 },
      { frequency: 1240, duration: 0.045, type: "triangle", volume: 0.04, startTime: 0.018 }
    ]);
  }

  playInvalidMove(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      this.playTone({ frequency: 165, endFrequency: 92, duration: 0.13, type: "sawtooth", volume: 0.07, startTime: now });
      this.playNoise({ duration: 0.09, volume: 0.035, startTime: now, filterType: "lowpass", frequency: 210 });
    });
  }

  playRowClear(rowsCleared: number): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      const rows = Math.max(1, rowsCleared);
      this.playNoise({
        duration: 0.18 + Math.min(rows, 4) * 0.025,
        volume: 0.045 + Math.min(rows, 4) * 0.012,
        startTime: now,
        filterType: "highpass",
        frequency: 480,
        endFrequency: 1400
      });

      for (let index = 0; index < Math.min(rows + 1, 5); index += 1) {
        this.playTone({
          frequency: 680 + index * 170,
          duration: 0.14,
          type: "sine",
          volume: 0.055,
          startTime: now + 0.055 + index * 0.045,
          attack: 0.004,
          release: 0.11
        });
      }
    });
  }

  playGravityDrop(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      this.playTone({ frequency: 118, endFrequency: 72, duration: 0.12, type: "sine", volume: 0.075, startTime: now });
      this.playNoise({ duration: 0.08, volume: 0.028, startTime: now, filterType: "lowpass", frequency: 180 });
    });
  }

  playSpawnRow(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      this.playNoise({
        duration: 0.16,
        volume: 0.04,
        startTime: now,
        filterType: "bandpass",
        frequency: 360,
        endFrequency: 880
      });
      this.playTone({ frequency: 190, endFrequency: 260, duration: 0.11, type: "square", volume: 0.035, startTime: now + 0.02 });
      this.playTone({ frequency: 760, duration: 0.05, type: "triangle", volume: 0.035, startTime: now + 0.1 });
    });
  }

  playScorePopup(): void {
    this.playChord([
      { frequency: 820, duration: 0.08, type: "sine", volume: 0.05 },
      { frequency: 1230, duration: 0.095, type: "triangle", volume: 0.035, startTime: 0.025 }
    ]);
  }

  playCollectToken(count: number): void {
    if (count <= 0) {
      return;
    }

    this.safePlay((context) => {
      const now = context.currentTime;
      const sparkles = Math.min(6, count + 1);
      for (let index = 0; index < sparkles; index += 1) {
        this.playTone({
          frequency: 980 + index * 130,
          duration: 0.09,
          type: "sine",
          volume: 0.04,
          startTime: now + index * 0.035,
          attack: 0.003,
          release: 0.075
        });
      }
    });
  }

  playReward(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      [523, 659, 784, 1046].forEach((frequency, index) => {
        this.playTone({
          frequency,
          duration: 0.17,
          type: "triangle",
          volume: 0.065,
          startTime: now + index * 0.085,
          attack: 0.006,
          release: 0.13
        });
      });
      this.playTone({ frequency: 1318, duration: 0.18, type: "sine", volume: 0.045, startTime: now + 0.31 });
    });
  }

  playToolSplit(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      this.playNoise({ duration: 0.09, volume: 0.042, startTime: now, filterType: "highpass", frequency: 1200, endFrequency: 2600 });
      this.playTone({ frequency: 980, endFrequency: 620, duration: 0.055, type: "triangle", volume: 0.052, startTime: now + 0.02 });
    });
  }

  playToolSweep(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      this.playNoise({ duration: 0.16, volume: 0.05, startTime: now, filterType: "bandpass", frequency: 740, endFrequency: 1800 });
      this.playTone({ frequency: 540, endFrequency: 780, duration: 0.12, type: "sine", volume: 0.045, startTime: now + 0.04 });
    });
  }

  playEnergyLow(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      this.playTone({ frequency: 220, duration: 0.08, type: "square", volume: 0.055, startTime: now });
      this.playTone({ frequency: 185, duration: 0.11, type: "square", volume: 0.05, startTime: now + 0.11 });
    });
  }

  playLose(): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      [260, 196, 147, 98].forEach((frequency, index) => {
        this.playTone({
          frequency,
          duration: 0.2,
          type: "sawtooth",
          volume: 0.055,
          startTime: now + index * 0.11,
          attack: 0.01,
          release: 0.17
        });
      });
      this.playNoise({ duration: 0.38, volume: 0.028, startTime: now + 0.16, filterType: "lowpass", frequency: 180, endFrequency: 80 });
    });
  }

  private playChord(tones: ToneOptions[]): void {
    this.safePlay((context) => {
      const now = context.currentTime;
      tones.forEach((tone) => this.playTone({ ...tone, startTime: now + (tone.startTime ?? 0) }));
    });
  }

  private safePlay(play: (context: AudioContext) => void): void {
    try {
      if (this.settings.muted) {
        return;
      }

      const context = this.getOrCreateContext();
      if (!context) {
        return;
      }

      if (context.state === "suspended") {
        void context.resume().catch(() => undefined);
      }

      play(context);
    } catch {
      // Audio must never block gameplay.
    }
  }

  private playTone(options: ToneOptions): void {
    const context = this.context;
    const sfxGain = this.sfxGain;
    if (!context || !sfxGain || this.settings.muted) {
      return;
    }

    const startTime = options.startTime ?? context.currentTime;
    const duration = Math.max(0.01, options.duration);
    const endTime = startTime + duration;
    const attack = options.attack ?? Math.min(0.008, duration * 0.3);
    const release = options.release ?? Math.min(0.08, duration * 0.65);
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const volume = options.volume ?? 0.06;

    oscillator.type = options.type ?? "sine";
    oscillator.frequency.setValueAtTime(options.frequency, startTime);
    if (options.endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), endTime);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + attack);
    gain.gain.setValueAtTime(volume, Math.max(startTime + attack, endTime - release));
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    oscillator.connect(gain);
    gain.connect(sfxGain);
    oscillator.start(startTime);
    oscillator.stop(endTime + 0.02);
  }

  private playNoise(options: NoiseOptions): void {
    const context = this.context;
    const sfxGain = this.sfxGain;
    if (!context || !sfxGain || this.settings.muted) {
      return;
    }

    const startTime = options.startTime ?? context.currentTime;
    const duration = Math.max(0.02, options.duration);
    const sampleCount = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let index = 0; index < sampleCount; index += 1) {
      const progress = index / sampleCount;
      data[index] = (Math.random() * 2 - 1) * (1 - progress);
    }

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const endTime = startTime + duration;
    const volume = options.volume ?? 0.035;

    source.buffer = buffer;
    filter.type = options.filterType ?? "bandpass";
    filter.frequency.setValueAtTime(options.frequency ?? 900, startTime);
    if (options.endFrequency) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), endTime);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.012, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(sfxGain);
    source.start(startTime);
    source.stop(endTime + 0.02);
  }

  private scheduleUpcomingBgm(): void {
    try {
      const context = this.context;
      if (!context || !this.bgmPlaying || this.bgmPaused || !this.settings.musicEnabled) {
        return;
      }

      if (this.nextBgmLoopTime <= 0 || this.nextBgmLoopTime < context.currentTime) {
        this.nextBgmLoopTime = context.currentTime + 0.08;
      }

      while (this.nextBgmLoopTime < context.currentTime + BGM_SCHEDULE_AHEAD_SECONDS) {
        this.scheduleBgmLoop(this.nextBgmLoopTime);
        this.nextBgmLoopTime += BGM_LOOP_SECONDS;
      }

      this.bgmTimer = window.setTimeout(() => this.scheduleUpcomingBgm(), BGM_SCHEDULE_POLL_MS);
    } catch {
      // Audio must never block gameplay.
    }
  }

  private scheduleBgmLoop(loopStartTime: number): void {
    const context = this.context;
    if (!context || !this.musicGain) {
      return;
    }

    const bassRoots = [73.42, 98, 123.47, 110, 73.42];
    bassRoots.forEach((frequency, index) => {
      const startTime = loopStartTime + index * 4 * BGM_BEAT_SECONDS;
      this.scheduleMusicTone({
        frequency,
        duration: 3.05,
        type: "sine",
        volume: 0.034,
        startTime,
        attack: 0.08,
        release: 0.55,
        filterFrequency: 620
      });
      this.scheduleMusicTone({
        frequency: frequency * 2,
        duration: 1.15,
        type: "triangle",
        volume: 0.012,
        startTime: startTime + 1.6,
        attack: 0.04,
        release: 0.42,
        filterFrequency: 900
      });
    });

    const pluckFrequencies = [
      293.66, 440, 369.99, 329.63,
      246.94, 293.66, 440, 554.37,
      369.99, 493.88, 440, 293.66,
      329.63, 440, 587.33, 493.88,
      369.99, 329.63, 293.66, 440
    ];
    pluckFrequencies.forEach((frequency, beat) => {
      const offset = beat % 2 === 0 ? 0.08 : 0.18;
      this.scheduleMusicPluck(loopStartTime + beat * BGM_BEAT_SECONDS + offset, frequency, beat % 4 === 3 ? 0.018 : 0.014);
    });

    for (let beat = 0; beat < 20; beat += 2) {
      this.scheduleMusicNoise({
        startTime: loopStartTime + beat * BGM_BEAT_SECONDS + 0.04,
        duration: 0.12,
        volume: beat % 4 === 0 ? 0.009 : 0.006,
        filterType: "bandpass",
        frequency: 760,
        endFrequency: 1180
      });
    }

    [3.5, 7.5, 11.5, 15.5, 19.2].forEach((beat, index) => {
      this.scheduleMusicTone({
        frequency: 880 + index * 35,
        duration: 0.28,
        type: "sine",
        volume: 0.009,
        startTime: loopStartTime + beat * BGM_BEAT_SECONDS,
        attack: 0.012,
        release: 0.24,
        filterFrequency: 1800
      });
    });
  }

  private scheduleMusicPluck(startTime: number, frequency: number, volume: number): void {
    this.scheduleMusicTone({
      frequency,
      duration: 0.28,
      type: "triangle",
      volume,
      startTime,
      attack: 0.006,
      release: 0.22,
      filterFrequency: 1250
    });
  }

  private scheduleMusicTone(options: ToneOptions & { filterFrequency?: number }): void {
    const context = this.context;
    const musicGain = this.musicGain;
    if (!context || !musicGain) {
      return;
    }

    const startTime = options.startTime ?? context.currentTime;
    const duration = Math.max(0.02, options.duration);
    const endTime = startTime + duration;
    const attack = options.attack ?? Math.min(0.04, duration * 0.2);
    const release = options.release ?? Math.min(0.28, duration * 0.6);
    const oscillator = context.createOscillator();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();

    oscillator.type = options.type ?? "triangle";
    oscillator.frequency.setValueAtTime(options.frequency, startTime);
    if (options.endFrequency) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), endTime);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(options.filterFrequency ?? 1200, startTime);
    filter.Q.setValueAtTime(0.72, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(options.volume ?? 0.01, startTime + attack);
    gain.gain.setValueAtTime(options.volume ?? 0.01, Math.max(startTime + attack, endTime - release));
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    oscillator.connect(filter);
    filter.connect(gain);
    gain.connect(musicGain);
    this.trackMusicSource(oscillator);
    oscillator.start(startTime);
    oscillator.stop(endTime + 0.03);
  }

  private scheduleMusicNoise(options: NoiseOptions): void {
    const context = this.context;
    const musicGain = this.musicGain;
    if (!context || !musicGain) {
      return;
    }

    const startTime = options.startTime ?? context.currentTime;
    const duration = Math.max(0.04, options.duration);
    const sampleCount = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let index = 0; index < sampleCount; index += 1) {
      const progress = index / sampleCount;
      data[index] = (Math.random() * 2 - 1) * Math.sin(progress * Math.PI) * 0.6;
    }

    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const endTime = startTime + duration;

    source.buffer = buffer;
    filter.type = options.filterType ?? "bandpass";
    filter.frequency.setValueAtTime(options.frequency ?? 800, startTime);
    if (options.endFrequency) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(1, options.endFrequency), endTime);
    }

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(options.volume ?? 0.006, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(musicGain);
    this.trackMusicSource(source);
    source.start(startTime);
    source.stop(endTime + 0.03);
  }

  private getOrCreateContext(): AudioContext | null {
    if (typeof window === "undefined") {
      return null;
    }

    if (this.context) {
      return this.context;
    }

    const AudioContextCtor = window.AudioContext ?? getWebkitAudioContext();
    if (!AudioContextCtor) {
      return null;
    }

    const context = new AudioContextCtor();
    const masterGain = context.createGain();
    const sfxGain = context.createGain();
    const musicGain = context.createGain();

    sfxGain.connect(masterGain);
    musicGain.connect(masterGain);
    masterGain.connect(context.destination);

    this.context = context;
    this.masterGain = masterGain;
    this.sfxGain = sfxGain;
    this.musicGain = musicGain;
    this.updateMasterGain();

    return context;
  }

  private updateMasterGain(): void {
    try {
      if (!this.context || !this.masterGain || !this.sfxGain || !this.musicGain) {
        return;
      }

      const now = this.context.currentTime;
      const masterVolume = this.settings.muted ? 0 : clamp01(this.settings.masterVolume);
      const musicVolume = this.bgmPlaying && !this.bgmPaused && this.settings.musicEnabled
        ? clamp01(this.settings.musicVolume)
        : 0;

      this.masterGain.gain.setTargetAtTime(masterVolume, now, 0.012);
      this.sfxGain.gain.setTargetAtTime(clamp01(this.settings.sfxVolume), now, 0.012);
      this.musicGain.gain.setTargetAtTime(musicVolume, now, 0.08);
    } catch {
      // Audio must never block gameplay.
    }
  }

  private fadeMusicGainTo(volume: number, duration: number): void {
    try {
      if (!this.context || !this.musicGain) {
        return;
      }

      const now = this.context.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
      this.musicGain.gain.linearRampToValueAtTime(clamp01(volume), now + Math.max(0.01, duration));
    } catch {
      // Audio must never block gameplay.
    }
  }

  private clearBgmTimer(): void {
    if (this.bgmTimer === null || typeof window === "undefined") {
      return;
    }

    window.clearTimeout(this.bgmTimer);
    this.bgmTimer = null;
  }

  private trackMusicSource(source: AudioScheduledSourceNode): void {
    this.activeMusicSources.add(source);
    source.addEventListener("ended", () => {
      this.activeMusicSources.delete(source);
    }, { once: true });
  }

  private stopActiveMusicSourcesAfter(delayMs: number): void {
    if (typeof window === "undefined") {
      this.stopActiveMusicSources();
      return;
    }

    window.setTimeout(() => this.stopActiveMusicSources(), delayMs);
  }

  private stopActiveMusicSources(): void {
    for (const source of this.activeMusicSources) {
      try {
        source.stop();
      } catch {
        // Source may already have ended.
      }
    }

    this.activeMusicSources.clear();
  }

  private persistSettings(): void {
    try {
      if (typeof window === "undefined") {
        return;
      }

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch {
      // Storage can fail in privacy modes; gameplay should continue.
    }
  }
}

function loadSettings(): AudioSettings {
  try {
    if (typeof window === "undefined") {
      return { ...DEFAULT_SETTINGS };
    }

    const rawSettings = window.localStorage.getItem(STORAGE_KEY);
    if (!rawSettings) {
      return { ...DEFAULT_SETTINGS };
    }

    const parsed = JSON.parse(rawSettings) as Partial<AudioSettings>;
    return {
      muted: typeof parsed.muted === "boolean" ? parsed.muted : DEFAULT_SETTINGS.muted,
      masterVolume: typeof parsed.masterVolume === "number" ? clamp01(parsed.masterVolume) : DEFAULT_SETTINGS.masterVolume,
      sfxVolume: typeof parsed.sfxVolume === "number" ? clamp01(parsed.sfxVolume) : DEFAULT_SETTINGS.sfxVolume,
      musicVolume: typeof parsed.musicVolume === "number" ? clamp01(parsed.musicVolume) : DEFAULT_SETTINGS.musicVolume,
      musicEnabled: typeof parsed.musicEnabled === "boolean" ? parsed.musicEnabled : DEFAULT_SETTINGS.musicEnabled
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function getWebkitAudioContext(): typeof AudioContext | undefined {
  return (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0));
}
