// Small, locally synthesized cues. Never hold up an action for audio.
const key = "pede360_muted";
let muted = false;
let context: AudioContext | undefined;
let idle: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function readPreference() {
  try { muted = localStorage.getItem(key) === "1"; } catch { /* Private browsing */ }
}
if (typeof window !== "undefined") readPreference();

function release() {
  clearTimeout(idle);
  const current = context;
  context = undefined;
  if (current && current.state !== "closed") void current.close().catch(() => {});
}
function notify() {
  if (muted) release();
  listeners.forEach((listener) => listener());
}
function sync(event: StorageEvent) {
  if (event.key !== key && event.key !== null) return;
  readPreference();
  notify();
}
export function listenToSound(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    window.addEventListener("storage", sync);
    window.addEventListener("pagehide", release);
  }
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pagehide", release);
      release();
    }
  };
}
export const isMuted = () => muted;
export function toggleSound() {
  muted = !muted;
  try { localStorage.setItem(key, muted ? "1" : "0"); } catch { /* Keep in memory */ }
  notify();
  if (!muted) playCue("add");
}

const notes = {
  open: [480],
  add: [595, 795],
  remove: [410],
  status: [660, 880],
  incoming: [554, 740, 831],
};
export function playCue(cue: keyof typeof notes) {
  if (muted || typeof window === "undefined" || !window.AudioContext || document.hidden) return;
  try {
    if (!context || context.state === "closed") context = new AudioContext();
    const audio = context;
    clearTimeout(idle);
    idle = setTimeout(release, 12000);
    const when = performance.now();
    const play = () => {
      if (context !== audio || muted || document.hidden || audio.state !== "running" ||
          performance.now() - when > 350) return;
      const start = audio.currentTime;
      for (const [index, hz] of notes[cue].entries()) {
        const at = start + index * (cue === "incoming" ? 0.095 : 0.055);
        const tone = audio.createOscillator();
        const volume = audio.createGain();
        tone.frequency.value = hz;
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(cue === "incoming" ? 0.055 : 0.028, at + 0.009);
        volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.115);
        tone.connect(volume).connect(audio.destination);
        tone.start(at);
        tone.stop(at + 0.12);
      }
    };
    if (audio.state === "running") play();
    else void audio.resume().then(play).catch(() => {});
  } catch { /* A blocked or unavailable device must not interrupt checkout. */ }
}
