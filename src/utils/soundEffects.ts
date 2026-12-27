// Synthesized Web Audio API storefront sound effects (zero external audio files required)

const STORAGE_SOUND_MUTED = 'shoplaptopsonline_sound_muted_v1';

let audioCtx: AudioContext | null = null;
let lastSemanticSoundAt = 0;

function readInitialMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_SOUND_MUTED) === 'true';
  } catch {
    return false;
  }
}

let isMuted = typeof window !== 'undefined' ? readInitialMuted() : false;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined' || isMuted) return null;
  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(options: {
  freqStart: number;
  freqEnd?: number;
  duration: number;
  delay?: number;
  gain?: number;
  type?: OscillatorType;
}) {
  const ctx = getContext();
  if (!ctx) return;

  const {
    freqStart,
    freqEnd = freqStart,
    duration,
    delay = 0,
    gain = 0.06,
    type = 'sine',
  } = options;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + duration
      );
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + Math.min(0.012, duration * 0.25));
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context edge errors
  }
}

function markSemantic() {
  lastSemanticSoundAt = performance.now();
}

export function isSoundMuted(): boolean {
  return isMuted;
}

export function setSoundMuted(muted: boolean): void {
  isMuted = muted;
  try {
    window.localStorage.setItem(STORAGE_SOUND_MUTED, String(muted));
  } catch {
    // Ignore storage errors
  }
  if (!muted) {
    markSemantic();
    // Friendly chime confirming sound is active
    playTone({ freqStart: 523.25, duration: 0.08, gain: 0.06, type: 'triangle' });
    playTone({
      freqStart: 659.25,
      duration: 0.12,
      delay: 0.06,
      gain: 0.06,
      type: 'triangle',
    });
  }
}

/** Tactile micro-click for generic buttons & links (skipped if a semantic sound just fired) */
export function playButtonClick(): void {
  if (performance.now() - lastSemanticSoundAt < 80) return;
  playTone({
    freqStart: 540,
    freqEnd: 340,
    duration: 0.032,
    gain: 0.055,
    type: 'triangle',
  });
}

/** Crisp lighter tick for category tabs, filters, warranty & hardware config options */
export function playTabSwitch(): void {
  markSemantic();
  playTone({
    freqStart: 640,
    freqEnd: 780,
    duration: 0.036,
    gain: 0.05,
    type: 'sine',
  });
}

/** Upward pitched tap for quantity increment/decrement */
export function playQtyStep(delta: number): void {
  markSemantic();
  if (delta >= 0) {
    playTone({
      freqStart: 587.33,
      freqEnd: 659.25,
      duration: 0.04,
      gain: 0.055,
      type: 'triangle',
    });
  } else {
    playTone({
      freqStart: 440,
      freqEnd: 370,
      duration: 0.04,
      gain: 0.055,
      type: 'triangle',
    });
  }
}

/** Pleasant retail chime when adding a product to the cart */
export function playAddToCart(): void {
  markSemantic();
  playTone({
    freqStart: 523.25, // C5
    duration: 0.09,
    delay: 0,
    gain: 0.075,
    type: 'triangle',
  });
  playTone({
    freqStart: 659.25, // E5
    duration: 0.1,
    delay: 0.055,
    gain: 0.08,
    type: 'triangle',
  });
  playTone({
    freqStart: 783.99, // G5
    duration: 0.16,
    delay: 0.11,
    gain: 0.07,
    type: 'sine',
  });
}

/** Soft low settle when removing an item or resetting filters */
export function playRemove(): void {
  markSemantic();
  playTone({
    freqStart: 360,
    freqEnd: 210,
    duration: 0.1,
    gain: 0.065,
    type: 'sine',
  });
}

/** Soft airy lift when opening a drawer or product modal */
export function playPanelOpen(): void {
  markSemantic();
  playTone({
    freqStart: 320,
    freqEnd: 520,
    duration: 0.085,
    gain: 0.045,
    type: 'sine',
  });
}

/** Soft downward settle when closing a modal or drawer */
export function playPanelClose(): void {
  markSemantic();
  playTone({
    freqStart: 460,
    freqEnd: 300,
    duration: 0.07,
    gain: 0.045,
    type: 'sine',
  });
}

/** Forward progression chime when entering checkout */
export function playCheckoutStart(): void {
  markSemantic();
  playTone({
    freqStart: 440,
    duration: 0.085,
    delay: 0,
    gain: 0.07,
    type: 'triangle',
  });
  playTone({
    freqStart: 659.25,
    duration: 0.14,
    delay: 0.07,
    gain: 0.075,
    type: 'triangle',
  });
}

/** Celebratory checkout / order confirmation chord */
export function playOrderConfirmed(): void {
  markSemantic();
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  notes.forEach((freq, idx) => {
    playTone({
      freqStart: freq,
      duration: idx === notes.length - 1 ? 0.36 : 0.14,
      delay: idx * 0.075,
      gain: idx === notes.length - 1 ? 0.09 : 0.07,
      type: idx === notes.length - 1 ? 'sine' : 'triangle',
    });
  });
}

/** Quick sparkle tone for valid promo code */
export function playPromoSuccess(): void {
  markSemantic();
  playTone({ freqStart: 659.25, duration: 0.09, delay: 0, gain: 0.07, type: 'sine' });
  playTone({
    freqStart: 987.77,
    duration: 0.16,
    delay: 0.07,
    gain: 0.075,
    type: 'sine',
  });
}

/** Gentle error double-tap for invalid promo code */
export function playError(): void {
  markSemantic();
  playTone({ freqStart: 240, duration: 0.075, delay: 0, gain: 0.065, type: 'sawtooth' });
  playTone({
    freqStart: 190,
    duration: 0.11,
    delay: 0.085,
    gain: 0.065,
    type: 'sawtooth',
  });
}
