import { isMuted } from "./interaction-sound";

export function prepareConfirmationSound(enabled: boolean) {
  if (!enabled || isMuted() || typeof window === "undefined" || typeof window.AudioContext !== "function") return undefined;

  try {
    const audio = new window.AudioContext();
    const ready = audio.resume().catch(() => undefined);
    return async (confirmed: boolean) => {
      const close = () => void audio.close().catch(() => {});
      if (!confirmed) {
        close();
        return;
      }
      await ready;
      if (isMuted() || audio.state !== "running") {
        close();
        return;
      }
      try {
        const notes = [523.25, 659.25, 783.99];
        const start = audio.currentTime;
        notes.forEach((frequency, index) => {
          const at = start + index * 0.095;
          const oscillator = audio.createOscillator();
          const volume = audio.createGain();
          oscillator.frequency.value = frequency;
          volume.gain.setValueAtTime(0.001, at);
          volume.gain.exponentialRampToValueAtTime(0.065, at + 0.025);
          volume.gain.exponentialRampToValueAtTime(0.001, at + 0.19);
          oscillator.connect(volume);
          volume.connect(audio.destination);
          if (index === notes.length - 1) oscillator.onended = close;
          oscillator.start(at);
          oscillator.stop(at + 0.20);
        });
      } catch {
        close();
      }
    };
  } catch {
    return undefined;
  }
}
