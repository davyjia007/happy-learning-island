type SoundName = "tap" | "correct" | "retry" | "coin" | "chest" | "level";

type AudioContextConstructor = new () => AudioContext;

const melodies: Record<
  SoundName,
  { notes: number[]; wave: OscillatorType; spacing: number; volume: number }
> = {
  tap: { notes: [520], wave: "sine", spacing: 0.06, volume: 0.16 },
  correct: {
    notes: [523, 659, 784, 1047],
    wave: "triangle",
    spacing: 0.085,
    volume: 0.25,
  },
  retry: {
    notes: [392, 349],
    wave: "sine",
    spacing: 0.12,
    volume: 0.18,
  },
  coin: {
    notes: [988, 1319, 1568],
    wave: "square",
    spacing: 0.07,
    volume: 0.14,
  },
  chest: {
    notes: [392, 523, 659, 784, 1047],
    wave: "triangle",
    spacing: 0.1,
    volume: 0.24,
  },
  level: {
    notes: [523, 659, 784, 1047, 1319],
    wave: "triangle",
    spacing: 0.08,
    volume: 0.23,
  },
};

const praisePhrases = [
  "太棒啦！你答对了！",
  "哇，你真会动脑筋！",
  "答对啦！送你一颗小星星！",
  "真厉害，我们继续探险吧！",
];

class SoundManager {
  enabled = true;
  private context: AudioContext | null = null;

  setEnabled(value: boolean) {
    this.enabled = value;
    if (value) void this.unlock();
    else if (typeof window !== "undefined" && "speechSynthesis" in window)
      window.speechSynthesis.cancel();
  }

  async unlock() {
    if (!this.enabled || typeof window === "undefined") return false;
    const AudioConstructor =
      window.AudioContext ??
      (
        window as typeof window & {
          webkitAudioContext?: AudioContextConstructor;
        }
      ).webkitAudioContext;
    if (!AudioConstructor) return false;

    try {
      this.context ??= new AudioConstructor();
      if (this.context.state === "suspended") await this.context.resume();

      // iOS Safari needs a silent buffer after a real pointer gesture.
      const buffer = this.context.createBuffer(1, 1, 22050);
      const source = this.context.createBufferSource();
      source.buffer = buffer;
      source.connect(this.context.destination);
      source.start(0);
      return this.context.state === "running";
    } catch {
      return false;
    }
  }

  async play(name: SoundName) {
    if (!this.enabled) return;
    await this.unlock();
    const context = this.context;
    if (!context || context.state !== "running") return;

    const melody = melodies[name];
    melody.notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * melody.spacing;
      oscillator.frequency.value = frequency;
      oscillator.type = melody.wave;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(melody.volume, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.22);
    });
  }

  speak(text: string, lang: "zh-CN" | "en-US" = "zh-CN", rate = 0.76) {
    if (!this.enabled || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = lang === "zh-CN" ? 1.18 : 1.08;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }

  praise() {
    const phrase =
      praisePhrases[Math.floor(Math.random() * praisePhrases.length)];
    this.speak(phrase, "zh-CN", 0.82);
    return phrase;
  }

  retry() {
    this.speak("没关系，我们慢慢来，再试一次吧！", "zh-CN", 0.78);
  }
}

export const soundManager = new SoundManager();
