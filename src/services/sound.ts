type SoundName = "tap" | "correct" | "retry" | "coin" | "chest" | "level";

const frequencies: Record<SoundName, number[]> = {
  tap: [440],
  correct: [523, 659, 784],
  retry: [330, 294],
  coin: [988, 1319],
  chest: [392, 523, 659, 784],
  level: [523, 659, 784, 1047],
};

class SoundManager {
  enabled = true;

  setEnabled(value: boolean) {
    this.enabled = value;
  }

  play(name: SoundName) {
    if (!this.enabled || typeof AudioContext === "undefined") return;
    const context = new AudioContext();
    frequencies[name].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.09;
      oscillator.frequency.value = frequency;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.18);
    });
    window.setTimeout(() => void context.close(), 800);
  }

  speak(text: string, lang: "zh-CN" | "en-US" = "zh-CN", rate = 0.82) {
    if (!this.enabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1.08;
    window.speechSynthesis.speak(utterance);
  }
}

export const soundManager = new SoundManager();
