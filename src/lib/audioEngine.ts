export interface PlayRequest {
  src: string;
  start: number;
  end: number;
  onEnded?: () => void;
}

type Listener = () => void;

/**
 * Moteur audio unique de l'application : une seule lecture à la fois, arrêt
 * automatique en fin d'extrait, analyse fréquentielle pour les animations.
 * Aucun traitement décoratif : le son original est seulement dosé en volume.
 */
export class AudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private graphFailed = false;
  private currentSrc = '';
  private stopAt = 0;
  private rangeStart = 0;
  private frame = 0;
  private listeners = new Set<Listener>();
  private endedHandler: (() => void) | null = null;
  private volume = 1;
  private hidden = false;

  playing = false;

  constructor() {
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.onVisibility);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('pagehide', this.onPageHide);
    }
  }

  private onVisibility = () => {
    this.hidden = document.hidden;
    if (this.hidden) this.pause();
  };

  private onPageHide = () => this.pause();

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit() {
    for (const listener of this.listeners) listener();
  }

  getAnalyser(): AnalyserNode | null {
    return this.analyser && !this.graphFailed ? this.analyser : null;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  get position(): number {
    return this.audio?.currentTime ?? 0;
  }

  get duration(): number {
    return Number.isFinite(this.audio?.duration ?? 0) ? this.audio?.duration ?? 0 : 0;
  }

  get currentSource(): string {
    return this.currentSrc;
  }

  setVolume(value: number) {
    this.volume = Math.min(1, Math.max(0, value));
    if (this.gain && this.ctx) {
      this.gain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
    if (this.audio && this.graphFailed) this.audio.volume = this.volume;
  }

  private elementFor(src: string): HTMLAudioElement {
    if (this.audio && this.currentSrc === src) return this.audio;
    this.releaseElement();
    const audio = new Audio();
    audio.preload = 'auto';
    audio.src = src;
    audio.setAttribute('playsinline', 'true');
    audio.addEventListener('ended', this.handleEnded);
    audio.addEventListener('pause', this.handlePause);
    audio.addEventListener('error', this.handleError);
    this.audio = audio;
    this.currentSrc = src;
    this.graphFailed = false;
    this.source = null;
    this.analyser = null;
    this.gain = null;
    return audio;
  }

  private async ensureGraph(audio: HTMLAudioElement): Promise<void> {
    if (this.graphFailed) return;
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctor) throw new Error('Web Audio indisponible');
        this.ctx = new Ctor();
      }
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      if (this.ctx.state !== 'running') throw new Error('AudioContext suspendu');
      if (!this.source) {
        this.source = this.ctx.createMediaElementSource(audio);
        this.gain = this.ctx.createGain();
        this.gain.gain.value = 0;
        this.analyser = this.ctx.createAnalyser();
        this.analyser.fftSize = 1024;
        this.analyser.smoothingTimeConstant = 0.75;
        this.source.connect(this.analyser);
        this.analyser.connect(this.gain);
        this.gain.connect(this.ctx.destination);
      }
    } catch {
      this.graphFailed = true;
      this.analyser = null;
      this.gain = null;
      audio.volume = this.volume;
    }
  }

  async play(request: PlayRequest): Promise<void> {
    const audio = this.elementFor(request.src);
    this.endedHandler = request.onEnded ?? null;
    this.rangeStart = request.start;
    this.stopAt = request.end;

    if (Math.abs(audio.currentTime - request.start) > 0.05 || audio.currentTime >= request.end) {
      try {
        audio.currentTime = request.start;
      } catch {
        /* le média n'est pas encore prêt */
      }
    }

    await this.ensureGraph(audio);
    if (this.gain && this.ctx) {
      this.gain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.gain.gain.linearRampToValueAtTime(this.volume, this.ctx.currentTime + 0.03);
    }

    try {
      await audio.play();
      this.playing = true;
      this.emit();
      this.startTicker();
    } catch {
      this.playing = false;
      this.emit();
    }
  }

  async resume(request: PlayRequest): Promise<void> {
    await this.play(request);
  }

  pause() {
    if (!this.audio) return;
    try {
      this.audio.pause();
    } catch {
      /* ignore */
    }
    this.playing = false;
    this.stopTicker();
    this.emit();
  }

  /** Arrêt complet : utilisé à chaque changement d'écran. */
  stop() {
    if (!this.audio) return;
    this.audio.pause();
    try {
      this.audio.currentTime = this.rangeStart;
    } catch {
      /* ignore */
    }
    this.playing = false;
    this.endedHandler = null;
    this.stopTicker();
    this.emit();
  }

  releaseElement() {
    if (!this.audio) return;
    this.audio.removeEventListener('ended', this.handleEnded);
    this.audio.removeEventListener('pause', this.handlePause);
    this.audio.removeEventListener('error', this.handleError);
    try {
      this.audio.pause();
    } catch {
      /* ignore */
    }
    this.audio.removeAttribute('src');
    this.audio.load();
    this.audio = null;
    this.currentSrc = '';
    this.playing = false;
    this.stopTicker();
  }

  dispose() {
    this.releaseElement();
    try {
      this.source?.disconnect();
      this.analyser?.disconnect();
      this.gain?.disconnect();
      void this.ctx?.close();
    } catch {
      /* ignore */
    }
    this.source = null;
    this.analyser = null;
    this.gain = null;
    this.ctx = null;
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.onVisibility);
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pagehide', this.onPageHide);
    }
    this.listeners.clear();
  }

  private handleEnded = () => {
    this.playing = false;
    this.stopTicker();
    const handler = this.endedHandler;
    this.emit();
    handler?.();
  };

  private handlePause = () => {
    if (!this.playing) return;
    // Pause subie (appel entrant, autre application) : on synchronise l'état.
    this.playing = false;
    this.stopTicker();
    this.emit();
  };

  private handleError = () => {
    this.playing = false;
    this.stopTicker();
    this.emit();
  };

  private startTicker() {
    this.stopTicker();
    const tick = () => {
      if (!this.audio || !this.playing) return;
      if (this.stopAt > 0 && this.audio.currentTime >= this.stopAt - 0.02) {
        this.audio.pause();
        try {
          this.audio.currentTime = this.rangeStart;
        } catch {
          /* ignore */
        }
        this.playing = false;
        this.stopTicker();
        const handler = this.endedHandler;
        this.emit();
        handler?.();
        return;
      }
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stopTicker() {
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
}

let singleton: AudioEngine | null = null;

/** Une seule instance : deux sons ne peuvent jamais jouer ensemble. */
export function getAudioEngine(): AudioEngine {
  if (!singleton) singleton = new AudioEngine();
  return singleton;
}
