let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  gainPeak: number,
  type: OscillatorType = 'sine',
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.03);
}

/** Warm harmonic triple-chime played when the Pomodoro timer completes. */
export function playTimerCompleteSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 523.25, 0.0, 0.65, 0.16, 'triangle'); // C5
    playTone(ctx, 659.25, 0.16, 0.72, 0.15, 'triangle'); // E5
    playTone(ctx, 783.99, 0.34, 0.95, 0.16, 'sine'); // G5
    playTone(ctx, 1046.5, 0.54, 1.15, 0.12, 'sine'); // C6
  } catch {
    // Ignore audio restrictions silently
  }
}

/** Crisp double-bell chime played when a reminder triggers or is tested. */
export function playReminderSound(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    playTone(ctx, 880.0, 0.0, 0.36, 0.13, 'sine'); // A5
    playTone(ctx, 1174.66, 0.14, 0.52, 0.14, 'triangle'); // D6
  } catch {
    // Ignore audio restrictions silently
  }
}
