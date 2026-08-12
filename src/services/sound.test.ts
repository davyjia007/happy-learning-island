import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

class MockUtterance {
  text: string;
  lang = "";
  rate = 1;
  pitch = 1;
  volume = 1;
  voice: SpeechSynthesisVoice | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: ((event: { error: string }) => void) | null = null;

  constructor(text: string) {
    this.text = text;
  }
}

class MockAudio {
  static instances: MockAudio[] = [];
  src: string;
  preload = "";
  onplay: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  pause = vi.fn();

  constructor(src: string) {
    this.src = src;
    MockAudio.instances.push(this);
  }

  play() {
    this.onplay?.();
    return Promise.resolve();
  }
}

function installSpeech(
  options: { autoStart?: boolean; speaking?: boolean } = {},
) {
  const autoStart = options.autoStart ?? true;
  const synth = {
    speaking: options.speaking ?? false,
    pending: false,
    getVoices: vi.fn(() => [
      { lang: "zh-CN", localService: true, name: "Chinese" },
      { lang: "en-US", localService: true, name: "English" },
    ]),
    addEventListener: vi.fn(),
    resume: vi.fn(),
    cancel: vi.fn(),
    speak: vi.fn((utterance: MockUtterance) => {
      if (autoStart) utterance.onstart?.();
    }),
  };

  vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
  Object.defineProperty(window, "SpeechSynthesisUtterance", {
    configurable: true,
    value: MockUtterance,
  });
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: synth,
  });
  return synth;
}

describe("soundManager speech", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    MockAudio.instances = [];
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(window, "speechSynthesis");
    Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
  });

  it("speaks a user-triggered question with the matching local voice", async () => {
    const synth = installSpeech();
    const { soundManager } = await import("./sound");

    expect(soundManager.speak("一加一等于几？")).toBe(true);
    expect(synth.speak).toHaveBeenCalledTimes(1);
    const utterance = synth.speak.mock.calls[0][0];
    expect(utterance.text).toBe("一加一等于几？");
    expect(utterance.lang).toBe("zh-CN");
    expect(utterance.voice?.lang).toBe("zh-CN");
  });

  it("waits briefly after cancel so WebKit does not swallow the new speech", async () => {
    const synth = installSpeech({ speaking: true });
    const { soundManager } = await import("./sound");

    soundManager.speak("请听题目");
    expect(synth.cancel).toHaveBeenCalledTimes(1);
    expect(synth.speak).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(45);
    expect(synth.speak).toHaveBeenCalledTimes(1);
  });

  it("replays blocked default narration on the first touch activation", async () => {
    const synth = installSpeech({ autoStart: false });
    const { soundManager } = await import("./sound");

    soundManager.narrate("静夜思，床前明月光。", "zh-CN", 0.68);
    expect(synth.speak).toHaveBeenCalledTimes(1);

    expect(soundManager.activateSpeech()).toBe(true);
    expect(synth.resume).toHaveBeenCalled();
    expect(synth.speak).toHaveBeenCalledTimes(2);
  });

  it("uses the bundled recording when the browser has no speech API", async () => {
    vi.stubGlobal("Audio", MockAudio);
    Reflect.deleteProperty(window, "speechSynthesis");
    Reflect.deleteProperty(window, "SpeechSynthesisUtterance");
    const { soundManager, speechAssetHash, speechAssetKey } =
      await import("./sound");
    const text = "先数左边，再数右边。两边合在一起，一共有几个？";

    expect(soundManager.speak(text)).toBe(true);
    expect(MockAudio.instances).toHaveLength(1);
    expect(MockAudio.instances[0].src).toContain(
      `/audio/speech/zh-CN/${speechAssetHash(speechAssetKey(text, "zh-CN"))}.wav`,
    );
  });
});
