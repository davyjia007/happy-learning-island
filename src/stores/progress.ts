import { computed, reactive, ref, watch } from "vue";
import { defineStore } from "pinia";
import { appConfig, type AvatarId } from "@/config/app";
import type {
  DailyTask,
  LearningResult,
  SubjectId,
  SubjectProgress,
} from "@/types/learning";
import { soundManager } from "@/services/sound";

interface Profile {
  avatar: AvatarId;
  hasChosenAvatar: boolean;
  outfit: string;
}

interface Settings {
  sound: boolean;
  difficulty: 1 | 2 | 3 | 4;
  dailyMinutes: number;
}

interface DailyRecord {
  date: string;
  minutes: number;
  activities: number;
  subjectCounts: Record<SubjectId, number>;
}

interface AdventureProgress {
  rainbowChapter: number;
  rainbowStickers: string[];
  bestCombo: number;
}

interface PersistedState {
  profile: Profile;
  settings: Settings;
  stars: number;
  coins: number;
  hearts: number;
  streak: number;
  lastStudyDate: string;
  studyDays: string[];
  subjects: Record<SubjectId, SubjectProgress>;
  daily: DailyRecord;
  inventory: string[];
  adventure: AdventureProgress;
}

const subjectIds: SubjectId[] = [
  "chinese",
  "math",
  "english",
  "poems",
  "knowledge",
  "games",
];
const todayKey = () => new Date().toLocaleDateString("sv-SE");

const emptySubject = (): SubjectProgress => ({
  completed: 0,
  correct: 0,
  attempts: 0,
  learned: [],
});
const emptyDaily = (): DailyRecord => ({
  date: todayKey(),
  minutes: 0,
  activities: 0,
  subjectCounts: {
    chinese: 0,
    math: 0,
    english: 0,
    poems: 0,
    knowledge: 0,
    games: 0,
  },
});

const defaults = (): PersistedState => ({
  profile: { avatar: "rabbit", hasChosenAvatar: false, outfit: "none" },
  settings: { sound: true, difficulty: 1, dailyMinutes: 25 },
  stars: 0,
  coins: 20,
  hearts: 5,
  streak: 1,
  lastStudyDate: "",
  studyDays: [],
  subjects: {
    chinese: emptySubject(),
    math: emptySubject(),
    english: emptySubject(),
    poems: emptySubject(),
    knowledge: emptySubject(),
    games: emptySubject(),
  },
  daily: emptyDaily(),
  inventory: [],
  adventure: { rainbowChapter: 0, rainbowStickers: [], bestCombo: 0 },
});

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(appConfig.storageKey);
    if (!raw) return defaults();
    const stored = JSON.parse(raw) as Partial<PersistedState>;
    const base = defaults();
    const state: PersistedState = {
      ...base,
      ...stored,
      profile: { ...base.profile, ...stored.profile },
      settings: { ...base.settings, ...stored.settings },
      subjects: { ...base.subjects, ...stored.subjects },
      daily:
        stored.daily?.date === todayKey()
          ? { ...base.daily, ...stored.daily }
          : emptyDaily(),
      adventure: { ...base.adventure, ...stored.adventure },
    };
    subjectIds.forEach((id) => {
      state.subjects[id] = { ...emptySubject(), ...state.subjects[id] };
    });
    return state;
  } catch {
    return defaults();
  }
}

export const useProgressStore = defineStore("progress", () => {
  const state = reactive<PersistedState>(loadState());
  const sessionStartedAt = ref(Date.now());
  const toast = ref<{ message: string; emoji: string; id: number } | null>(
    null,
  );
  let toastTimer: ReturnType<typeof setTimeout> | undefined;

  const profile = computed(() => state.profile);
  const settings = computed(() => state.settings);
  const subjects = computed(() => state.subjects);
  const stars = computed(() => state.stars);
  const coins = computed(() => state.coins);
  const hearts = computed(() => state.hearts);
  const streak = computed(() => state.streak);
  const inventory = computed(() => state.inventory);
  const daily = computed(() => state.daily);
  const studyDays = computed(() => state.studyDays);
  const adventure = computed(() => state.adventure);
  const totalCompleted = computed(() =>
    subjectIds.reduce((sum, id) => sum + state.subjects[id].completed, 0),
  );
  const accuracy = computed(() => {
    const attempts = subjectIds.reduce(
      (sum, id) => sum + state.subjects[id].attempts,
      0,
    );
    const correct = subjectIds.reduce(
      (sum, id) => sum + state.subjects[id].correct,
      0,
    );
    return attempts ? Math.round((correct / attempts) * 100) : 0;
  });
  const dailyTasks = computed<DailyTask[]>(() => [
    {
      id: "chinese-5",
      subject: "chinese",
      label: "学习 5 个汉字",
      icon: "📖",
      target: 5,
      progress: state.daily.subjectCounts.chinese,
    },
    {
      id: "math-5",
      subject: "math",
      label: "完成 5 道数学题",
      icon: "🔢",
      target: 5,
      progress: state.daily.subjectCounts.math,
    },
    {
      id: "english-5",
      subject: "english",
      label: "学习 5 个英语单词",
      icon: "🔤",
      target: 5,
      progress: state.daily.subjectCounts.english,
    },
    {
      id: "poems-1",
      subject: "poems",
      label: "学习 1 首古诗",
      icon: "🏮",
      target: 1,
      progress: state.daily.subjectCounts.poems,
    },
  ]);
  const completedDailyTasks = computed(
    () =>
      dailyTasks.value.filter((task) => task.progress >= task.target).length,
  );
  const chestReady = computed(
    () => completedDailyTasks.value === dailyTasks.value.length,
  );
  const chestClaimed = computed(() =>
    state.inventory.includes(`daily-chest-${todayKey()}`),
  );

  watch(
    state,
    () => localStorage.setItem(appConfig.storageKey, JSON.stringify(state)),
    { deep: true },
  );
  watch(
    () => state.settings.sound,
    (enabled) => soundManager.setEnabled(enabled),
    { immediate: true },
  );

  function notify(message: string, emoji = "⭐") {
    if (toastTimer) clearTimeout(toastTimer);
    toast.value = { message, emoji, id: Date.now() };
    toastTimer = setTimeout(() => {
      toast.value = null;
    }, 2800);
  }

  function chooseAvatar(avatar: AvatarId) {
    state.profile.avatar = avatar;
    state.profile.hasChosenAvatar = true;
    notify("冒险伙伴准备好啦！", "🎉");
    soundManager.play("level");
  }

  function updateStreak() {
    const today = todayKey();
    if (state.lastStudyDate === today) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = yesterday.toLocaleDateString("sv-SE");
    state.streak = state.lastStudyDate === yesterdayKey ? state.streak + 1 : 1;
    state.lastStudyDate = today;
    if (!state.studyDays.includes(today)) state.studyDays.push(today);
    state.studyDays = state.studyDays.slice(-60);
  }

  function completeActivity(result: LearningResult) {
    updateStreak();
    const subject = state.subjects[result.subject];
    subject.completed += 1;
    subject.correct += result.correct;
    subject.attempts += result.total;
    result.learnedItems?.forEach((item) => {
      if (!subject.learned.includes(item)) subject.learned.push(item);
    });
    const earnedStars =
      result.stars ??
      Math.max(1, Math.round((result.correct / Math.max(1, result.total)) * 3));
    const earnedCoins = result.coins ?? result.correct * 2;
    state.stars += earnedStars;
    state.coins += earnedCoins;
    state.daily.activities += 1;
    state.daily.subjectCounts[result.subject] += Math.max(
      1,
      result.learnedItems?.length ?? result.total,
    );
    notify(`获得 ${earnedStars} 颗星和 ${earnedCoins} 枚金币！`, "🌟");
    soundManager.play("correct");
  }

  function buyItem(id: string, price: number) {
    if (state.inventory.includes(id) || state.coins < price) return false;
    state.coins -= price;
    state.inventory.push(id);
    notify("新装扮已经放进背包！", "🎁");
    soundManager.play("coin");
    return true;
  }

  function wearItem(id: string) {
    if (id === "none" || state.inventory.includes(id))
      state.profile.outfit = id;
  }

  function claimDailyChest() {
    const marker = `daily-chest-${todayKey()}`;
    if (!chestReady.value || state.inventory.includes(marker)) return false;
    state.inventory.push(marker);
    state.coins += 30;
    state.stars += 5;
    notify("宝箱打开啦：+30 金币，+5 星星！", "🎁");
    soundManager.play("chest");
    return true;
  }

  function startSession() {
    sessionStartedAt.value = Date.now();
    updateStreak();
    window.addEventListener("pagehide", saveSessionMinutes, { once: true });
  }

  function saveSessionMinutes() {
    const minutes = Math.max(
      1,
      Math.round((Date.now() - sessionStartedAt.value) / 60000),
    );
    state.daily.minutes += minutes;
  }

  function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
    state.settings[key] = value;
  }

  function saveRainbowChapter(chapter: number, sticker: string, combo: number) {
    state.adventure.rainbowChapter = Math.max(
      state.adventure.rainbowChapter,
      chapter,
    );
    if (!state.adventure.rainbowStickers.includes(sticker)) {
      state.adventure.rainbowStickers.push(sticker);
    }
    state.adventure.bestCombo = Math.max(state.adventure.bestCombo, combo);
  }

  function resetAll() {
    Object.assign(state, defaults());
    state.profile.hasChosenAvatar = true;
    notify("本地学习记录已经清空", "🧹");
  }

  return {
    profile,
    settings,
    subjects,
    stars,
    coins,
    hearts,
    streak,
    inventory,
    daily,
    studyDays,
    adventure,
    toast,
    totalCompleted,
    accuracy,
    dailyTasks,
    completedDailyTasks,
    chestReady,
    chestClaimed,
    chooseAvatar,
    completeActivity,
    buyItem,
    wearItem,
    claimDailyChest,
    startSession,
    saveSessionMinutes,
    setSetting,
    saveRainbowChapter,
    resetAll,
    notify,
  };
});
