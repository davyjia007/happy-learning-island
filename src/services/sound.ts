import { speechAssetKeys } from "@/data/speechAssets";

type SoundName = "tap" | "correct" | "retry" | "coin" | "chest" | "level";
type SpeechLanguage = "zh-CN" | "en-US";

type AudioContextConstructor = new () => AudioContext;

interface SpeechRequest {
  text: string;
  lang: SpeechLanguage;
  rate: number;
}

export function normalizeSpeechText(text: string) {
  return text.trim().replace(/\s+/g, " ");
}

export function speechAssetKey(text: string, lang: SpeechLanguage) {
  return `${lang}|${normalizeSpeechText(text)}`;
}

export function speechAssetHash(key: string) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < key.length; index += 1) {
    hash ^= key.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}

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
  private voices: SpeechSynthesisVoice[] = [];
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private recordedAudio: HTMLAudioElement | null = null;
  private pendingNarration: SpeechRequest | null = null;
  private speechActivated = false;
  private speechSequence = 0;
  private voicesInitialized = false;

  setEnabled(value: boolean) {
    this.enabled = value;
    if (value) {
      this.initializeVoices();
      void this.unlock();
    } else {
      this.stopSpeech();
    }
  }

  speechSupported() {
    return (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      "SpeechSynthesisUtterance" in window
    );
  }

  private initializeVoices() {
    if (!this.speechSupported()) return;
    const synth = window.speechSynthesis;
    const load = () => {
      this.voices = synth.getVoices();
    };
    load();
    if (this.voicesInitialized) return;
    this.voicesInitialized = true;
    synth.addEventListener?.("voiceschanged", load);
  }

  /** Call synchronously inside the first pointer gesture on iPad/iPhone. */
  activateSpeech() {
    if (!this.enabled) return false;
    this.speechActivated = true;
    if (this.speechSupported()) {
      this.initializeVoices();
      window.speechSynthesis.resume();
    }
    if (this.pendingNarration) {
      const request = this.pendingNarration;
      this.pendingNarration = null;
      this.speakRequest(request, false);
    }
    return this.speechSupported() || typeof Audio !== "undefined";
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

  private selectVoice(lang: SpeechLanguage) {
    this.initializeVoices();
    const language = lang.toLowerCase();
    const exact = this.voices.find(
      (voice) => voice.lang.toLowerCase() === language && voice.localService,
    );
    if (exact) return exact;
    const prefix = lang.split("-")[0].toLowerCase();
    return this.voices.find((voice) =>
      voice.lang.toLowerCase().startsWith(prefix),
    );
  }

  private playRecordedSpeech(
    request: SpeechRequest,
    sequence: number,
    fallback: () => void,
  ) {
    const key = speechAssetKey(request.text, request.lang);
    if (!speechAssetKeys.has(key) || typeof Audio === "undefined") return false;

    this.recordedAudio?.pause();
    this.recordedAudio = null;
    if (this.speechSupported()) window.speechSynthesis.cancel();

    const audio = new Audio(
      `${import.meta.env.BASE_URL}audio/speech/${request.lang}/${speechAssetHash(key)}.wav`,
    );
    let failed = false;
    const handleFailure = () => {
      if (failed || sequence !== this.speechSequence) return;
      failed = true;
      if (this.recordedAudio === audio) this.recordedAudio = null;
      if (!this.speechActivated) {
        this.pendingNarration = request;
        return;
      }
      fallback();
    };

    audio.preload = "auto";
    audio.onplay = () => {
      if (this.pendingNarration?.text === request.text) {
        this.pendingNarration = null;
      }
    };
    audio.onended = () => {
      if (this.recordedAudio === audio) this.recordedAudio = null;
    };
    audio.onerror = handleFailure;
    this.recordedAudio = audio;
    const playback = audio.play();
    void playback?.catch(handleFailure);
    return true;
  }

  private speakRequest(
    request: SpeechRequest,
    shouldCancel = true,
    preferRecorded = true,
  ) {
    if (!this.enabled) return false;
    const sequence = ++this.speechSequence;

    if (
      preferRecorded &&
      this.playRecordedSpeech(request, sequence, () =>
        this.speakRequest(request, false, false),
      )
    ) {
      return true;
    }

    if (!this.speechSupported()) return false;
    const synth = window.speechSynthesis;

    const run = (retry = false) => {
      if (sequence !== this.speechSequence || !this.enabled) return;
      synth.resume();
      const utterance = new SpeechSynthesisUtterance(request.text);
      utterance.lang = request.lang;
      utterance.rate = request.rate;
      utterance.pitch = request.lang === "zh-CN" ? 1.08 : 1.03;
      utterance.volume = 1;
      const voice = this.selectVoice(request.lang);
      if (voice) utterance.voice = voice;

      let started = false;
      utterance.onstart = () => {
        started = true;
        if (this.pendingNarration?.text === request.text) {
          this.pendingNarration = null;
        }
      };
      utterance.onend = () => {
        if (this.activeUtterance === utterance) this.activeUtterance = null;
      };
      utterance.onerror = (event) => {
        if (this.activeUtterance === utterance) this.activeUtterance = null;
        if (
          !retry &&
          sequence === this.speechSequence &&
          event.error !== "canceled" &&
          event.error !== "interrupted"
        ) {
          window.setTimeout(() => run(true), 120);
        }
      };
      this.activeUtterance = utterance;
      synth.speak(utterance);

      // WebKit can leave the queue paused without raising an error.
      window.setTimeout(() => {
        if (sequence !== this.speechSequence || started) return;
        synth.resume();
        if (!retry && !synth.speaking && !synth.pending) run(true);
      }, 320);
    };

    if (shouldCancel && (synth.speaking || synth.pending)) {
      synth.cancel();
      // A short gap prevents Safari from discarding a new utterance directly
      // after cancel(). The request stays attached to the latest sequence.
      window.setTimeout(() => run(), 45);
    } else {
      run();
    }
    return true;
  }

  /** User-triggered speech, such as the “听题目” button. */
  speak(text: string, lang: SpeechLanguage = "zh-CN", rate = 0.76) {
    if (!text.trim()) return false;
    this.speechActivated = true;
    return this.speakRequest({ text, lang, rate });
  }

  /** Default narration. If autoplay is blocked, the first touch flushes it. */
  narrate(text: string, lang: SpeechLanguage = "zh-CN", rate = 0.76) {
    if (!text.trim() || !this.enabled) return false;
    const request = { text, lang, rate };
    this.pendingNarration = request;
    if (this.speechActivated) return this.speakRequest(request);

    // Desktop browsers often allow this after navigation from a prior click;
    // iOS keeps the request queued for activateSpeech() if it does not start.
    this.speakRequest(request, false);
    return true;
  }

  stopSpeech() {
    this.speechSequence += 1;
    this.activeUtterance = null;
    this.pendingNarration = null;
    this.recordedAudio?.pause();
    this.recordedAudio = null;
    if (this.speechSupported()) window.speechSynthesis.cancel();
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
