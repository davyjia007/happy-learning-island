<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Cloud,
  Gem,
  Heart,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from "@lucide/vue";
import {
  rainbowChapters,
  rainbowMissions,
  type AdventureOption,
} from "@/data/rainbowAdventure";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";
import lumiImage from "@/assets/game-v3/lumi-mascot.webp";
import muddleImage from "@/assets/game-v3/muddle-monster.webp";
import worldImage from "@/assets/game-v3/rainbow-valley-world.webp";

type Screen = "intro" | "map" | "play" | "complete";
type PlayPhase = "challenge" | "reward" | "spell" | "attacking" | "chapter";

const router = useRouter();
const progress = useProgressStore();
const screen = ref<Screen>("intro");
const phase = ref<PlayPhase>("challenge");
const missionIndex = ref(0);
const unlockedChapter = ref(
  Math.min(progress.adventure.rainbowChapter, rainbowChapters.length - 1),
);
const monsterHp = ref(4);
const energyStones = ref(0);
const selectedCrystals = ref<number[]>([]);
const selectedIds = ref<string[]>([]);
const wrongId = ref("");
const guide = ref("Lumi 会陪你一起想，答错也没关系。 ");
const combo = ref(0);
const correct = ref(0);
const selectedSpell = ref("");
const clearedChapter = ref(0);

const currentMission = computed(() => rainbowMissions[missionIndex.value]);
const currentChapter = computed(
  () => rainbowChapters[currentMission.value?.chapter ?? 0],
);
const chapterMissionNumber = computed(() => (missionIndex.value % 3) + 1);
const hpPercent = computed(() => (monsterHp.value / 4) * 100);
const isSoundOn = computed(() => progress.settings.sound);
const worldStyle = computed(() => ({ backgroundImage: `url(${worldImage})` }));

const spells = [
  {
    id: "rainbow",
    name: "彩虹光束",
    detail: "让颜色回到山谷",
    icon: Sparkles,
    tone: "coral",
  },
  {
    id: "bubble",
    name: "泡泡护盾",
    detail: "把捣蛋变成笑声",
    icon: Shield,
    tone: "sky",
  },
  {
    id: "star",
    name: "星星雨",
    detail: "用星光打开彩虹罐",
    icon: Star,
    tone: "sun",
  },
];

watch(
  screen,
  (value) => {
    document.body.style.overflow = value === "play" ? "hidden" : "";
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  document.body.style.overflow = "";
});

function scrollToTop() {
  window.requestAnimationFrame(() => window.scrollTo({ top: 0 }));
}

async function unlockAndPlay() {
  await soundManager.unlock();
  await soundManager.play("level");
}

async function startAdventure() {
  await unlockAndPlay();
  const saved = progress.adventure.rainbowChapter;
  const startAt = saved >= rainbowChapters.length ? 0 : saved;
  unlockedChapter.value = Math.min(startAt, rainbowChapters.length - 1);
  missionIndex.value = startAt * 3;
  monsterHp.value = 4 - startAt;
  screen.value = "map";
  scrollToTop();
  soundManager.speak(
    "欢迎来到彩虹山谷。每一章有三个小任务，集齐能量石就能选择魔法。",
  );
}

function startChapter(index: number) {
  if (index > unlockedChapter.value) return;
  missionIndex.value = index * 3;
  monsterHp.value = Math.max(1, 4 - index);
  energyStones.value = 0;
  selectedCrystals.value = [];
  selectedIds.value = [];
  phase.value = "challenge";
  guide.value = rainbowChapters[index].story;
  screen.value = "play";
  scrollToTop();
  window.setTimeout(narrateCurrentMission, 350);
}

function speakCurrentMission() {
  if (!currentMission.value) return;
  soundManager.speak(currentMission.value.narration);
}

function narrateCurrentMission() {
  if (!currentMission.value) return;
  soundManager.narrate(currentMission.value.narration);
}

async function toggleSound() {
  const next = !progress.settings.sound;
  progress.setSetting("sound", next);
  if (next) {
    await soundManager.unlock();
    await soundManager.play("coin");
    speakCurrentMission();
  }
}

function toggleCrystal(index: number) {
  if (phase.value !== "challenge") return;
  const position = selectedCrystals.value.indexOf(index);
  if (position >= 0) selectedCrystals.value.splice(position, 1);
  else selectedCrystals.value.push(index);
  guide.value = `已经找到 ${selectedCrystals.value.length} 颗，再看看任务要几颗。`;
  void soundManager.play("coin");
}

function chooseOption(option: AdventureOption) {
  if (phase.value !== "challenge") return;
  if (currentMission.value.interaction === "multi-choice") {
    const position = selectedIds.value.indexOf(option.id);
    if (position >= 0) selectedIds.value.splice(position, 1);
    else selectedIds.value.push(option.id);
    guide.value = `已经选择 ${selectedIds.value.length} 个，选好后放进篮子。`;
    void soundManager.play("coin");
    return;
  }
  selectedIds.value = [option.id];
  checkAnswer();
}

function sameAnswers(actual: string[], expected: string[]) {
  return (
    actual.length === expected.length &&
    [...actual]
      .sort()
      .every((item, index) => item === [...expected].sort()[index])
  );
}

function checkAnswer() {
  const mission = currentMission.value;
  if (!mission || phase.value !== "challenge") return;

  let isCorrect = false;
  if (mission.interaction === "tap-count") {
    isCorrect = selectedCrystals.value.length === mission.answer;
  } else if (Array.isArray(mission.answer)) {
    isCorrect = sameAnswers(selectedIds.value, mission.answer);
  } else {
    isCorrect = selectedIds.value[0] === mission.answer;
  }

  if (!isCorrect) {
    wrongId.value = selectedIds.value[0] ?? "count";
    guide.value = mission.hint;
    combo.value = 0;
    void soundManager.play("retry");
    soundManager.speak(mission.hint);
    window.setTimeout(() => {
      wrongId.value = "";
      if (mission.interaction !== "multi-choice") selectedIds.value = [];
    }, 850);
    return;
  }

  correct.value += 1;
  combo.value += 1;
  energyStones.value += 1;
  guide.value = mission.success;
  phase.value = "reward";
  void soundManager.play("correct");
  soundManager.speak(`${mission.success} 获得一颗能量石。`);
}

function continueAfterReward() {
  if (energyStones.value >= 3) {
    phase.value = "spell";
    guide.value = "三颗能量石合在一起啦！选择你喜欢的魔法。";
    soundManager.speak("能量集齐啦！请选择一种魔法。");
    return;
  }
  missionIndex.value += 1;
  resetInteraction();
  window.setTimeout(narrateCurrentMission, 250);
}

function resetInteraction() {
  selectedCrystals.value = [];
  selectedIds.value = [];
  wrongId.value = "";
  phase.value = "challenge";
  guide.value = currentMission.value.instruction;
}

async function castSpell(id: string) {
  if (phase.value !== "spell") return;
  selectedSpell.value = id;
  phase.value = "attacking";
  guide.value = "Lumi 和你一起施展魔法！";
  await soundManager.play("level");

  window.setTimeout(() => {
    monsterHp.value -= 1;
    clearedChapter.value = currentChapter.value.index;
    const nextChapter = clearedChapter.value + 1;
    progress.saveRainbowChapter(
      nextChapter,
      currentChapter.value.sticker,
      combo.value,
    );
    energyStones.value = 0;

    if (nextChapter >= rainbowChapters.length) {
      progress.completeActivity({
        subject: "games",
        activityId: "rainbow-valley-v3",
        correct: correct.value,
        total: rainbowMissions.length,
        stars: 8,
        coins: 50,
        learnedItems: rainbowMissions.map((mission) => mission.skill),
      });
      screen.value = "complete";
      void soundManager.play("chest");
      soundManager.speak(
        "彩虹山谷恢复颜色啦！你完成了十二个任务，成为彩虹守护者！",
      );
      return;
    }

    unlockedChapter.value = Math.max(unlockedChapter.value, nextChapter);
    phase.value = "chapter";
    guide.value = `获得“${currentChapter.value.sticker}”，新的道路打开啦！`;
    void soundManager.play("chest");
  }, 900);
}

function returnToMap() {
  const next = Math.min(clearedChapter.value + 1, rainbowChapters.length - 1);
  missionIndex.value = next * 3;
  selectedSpell.value = "";
  phase.value = "challenge";
  screen.value = "map";
  scrollToTop();
}

function resetAdventure() {
  correct.value = 0;
  combo.value = 0;
  monsterHp.value = 4;
  missionIndex.value = 0;
  unlockedChapter.value = Math.max(
    0,
    Math.min(progress.adventure.rainbowChapter, rainbowChapters.length - 1),
  );
  screen.value = "map";
  scrollToTop();
}
</script>

<template>
  <div class="rainbow-game" :class="`rainbow-game--${screen}`">
    <header class="immersive-header">
      <button
        class="immersive-header__button"
        aria-label="返回游戏岛"
        @click="router.push('/games')"
      >
        <ArrowLeft />
      </button>
      <div class="immersive-header__title">
        <strong>彩虹山谷大冒险</strong>
        <span v-if="screen === 'play'">{{ currentChapter.title }}</span>
        <span v-else>原创思维闯关 · 4 章 12 关</span>
      </div>
      <div v-if="screen === 'play'" class="immersive-header__progress">
        <Gem /> {{ energyStones }}/3
      </div>
      <button
        class="immersive-header__button"
        :aria-label="isSoundOn ? '关闭声音' : '打开声音'"
        @click="toggleSound"
      >
        <Volume2 v-if="isSoundOn" />
        <VolumeX v-else />
      </button>
    </header>

    <main v-if="screen === 'intro'" class="rainbow-intro" :style="worldStyle">
      <div class="rainbow-intro__veil"></div>
      <section class="rainbow-intro__story">
        <p class="rainbow-kicker"><Sparkles /> Lumi 的第一季冒险</p>
        <h1>彩虹罐不见了！</h1>
        <p>
          云朵怪 Muddle 把颜色藏进了四个世界。和 Lumi
          一起数一数、分一分、听一听、想一想，把彩虹带回山谷。
        </p>
        <div class="rainbow-intro__steps">
          <span><strong>12</strong> 个动手任务</span>
          <span><strong>4</strong> 场魔法挑战</span>
          <span><strong>5</strong> 分钟一章</span>
        </div>
        <button class="rainbow-primary" @click="startAdventure">
          <Play fill="currentColor" /> 和 Lumi 出发
        </button>
        <small><Heart fill="currentColor" /> 答错不扣生命，Lumi 会给提示</small>
      </section>
      <img class="rainbow-intro__lumi" :src="lumiImage" alt="向导小龙 Lumi" />
      <img
        class="rainbow-intro__muddle"
        :src="muddleImage"
        alt="拿着彩虹罐的云朵怪 Muddle"
      />
    </main>

    <main v-else-if="screen === 'map'" class="rainbow-map-screen">
      <section class="rainbow-map-copy">
        <div>
          <p class="rainbow-kicker"><Gem /> 彩虹能量地图</p>
          <h1>下一站，去哪里？</h1>
          <p>每章 3 个小任务。完成一章，就能选择一次魔法并收藏一张贴纸。</p>
        </div>
        <div class="rainbow-map-copy__collection">
          <span>我的贴纸</span>
          <strong>{{ progress.adventure.rainbowStickers.length }}/4</strong>
        </div>
      </section>

      <section class="rainbow-world-map" :style="worldStyle">
        <img class="rainbow-world-map__lumi" :src="lumiImage" alt="" />
        <button
          v-for="chapter in rainbowChapters"
          :key="chapter.id"
          class="rainbow-map-node"
          :class="[
            `rainbow-map-node--${chapter.index + 1}`,
            {
              'rainbow-map-node--locked': chapter.index > unlockedChapter,
              'rainbow-map-node--done':
                progress.adventure.rainbowChapter > chapter.index,
              'rainbow-map-node--current': chapter.index === unlockedChapter,
            },
          ]"
          :disabled="chapter.index > unlockedChapter"
          @click="startChapter(chapter.index)"
        >
          <span class="rainbow-map-node__number">
            <Check v-if="progress.adventure.rainbowChapter > chapter.index" />
            <Lock v-else-if="chapter.index > unlockedChapter" />
            <template v-else>{{ chapter.index + 1 }}</template>
          </span>
          <strong>{{ chapter.shortTitle }}</strong>
          <small>{{ chapter.skills[0] }}</small>
        </button>
      </section>

      <section class="chapter-preview">
        <div class="chapter-preview__story">
          <span>当前任务</span>
          <h2>{{ rainbowChapters[unlockedChapter].title }}</h2>
          <p>{{ rainbowChapters[unlockedChapter].story }}</p>
          <div class="chapter-preview__skills">
            <span
              v-for="skill in rainbowChapters[unlockedChapter].skills"
              :key="skill"
              >{{ skill }}</span
            >
          </div>
        </div>
        <button class="rainbow-primary" @click="startChapter(unlockedChapter)">
          开始本章 <ChevronRight />
        </button>
      </section>
    </main>

    <main v-else-if="screen === 'play'" class="rainbow-playboard">
      <section
        class="rainbow-arena"
        :class="[
          `rainbow-arena--${phase}`,
          selectedSpell && `rainbow-arena--spell-${selectedSpell}`,
        ]"
        :style="worldStyle"
      >
        <div class="rainbow-arena__mission">
          <span>{{ currentMission.domainLabel }}</span>
          <strong>任务 {{ chapterMissionNumber }}/3</strong>
        </div>
        <img class="rainbow-arena__lumi" :src="lumiImage" alt="Lumi" />
        <div class="rainbow-arena__speech">
          <Sparkles />
          <span>{{ guide }}</span>
        </div>
        <div class="rainbow-energy-track" aria-label="本章能量石">
          <span
            v-for="stone in 3"
            :key="stone"
            :class="{ filled: stone <= energyStones }"
          >
            <Gem />
          </span>
        </div>
        <div
          class="rainbow-arena__boss"
          :class="{ hit: phase === 'attacking' }"
        >
          <div class="rainbow-boss-health">
            <span>彩虹罐 {{ monsterHp }}/4</span>
            <i><b :style="{ width: `${hpPercent}%` }"></b></i>
          </div>
          <img :src="muddleImage" alt="云朵怪 Muddle" />
        </div>
        <div v-if="phase === 'attacking'" class="rainbow-spell-effect">
          <Sparkles v-if="selectedSpell === 'rainbow'" />
          <Shield v-else-if="selectedSpell === 'bubble'" />
          <Star v-else />
        </div>
      </section>

      <article v-if="phase === 'challenge'" class="rainbow-challenge">
        <div class="rainbow-challenge__heading">
          <div>
            <span>{{ currentMission.skill }}</span>
            <h1>{{ currentMission.prompt }}</h1>
            <p>{{ currentMission.instruction }}</p>
          </div>
          <button class="rainbow-listen" @click="speakCurrentMission">
            <Volume2 /> 听题目
          </button>
        </div>

        <div
          v-if="currentMission.interaction === 'tap-count'"
          class="crystal-count-game"
        >
          <button
            v-for="crystal in 7"
            :key="crystal"
            :class="{ selected: selectedCrystals.includes(crystal) }"
            :aria-label="`第 ${crystal} 颗彩晶`"
            @click="toggleCrystal(crystal)"
          >
            <Gem />
          </button>
          <div class="crystal-count-game__counter">
            已选 <strong>{{ selectedCrystals.length }}</strong> 颗
          </div>
          <button
            class="rainbow-submit"
            :disabled="selectedCrystals.length === 0"
            @click="checkAnswer"
          >
            放进魔法罐 <ChevronRight />
          </button>
        </div>

        <div v-else class="mission-options">
          <button
            v-for="option in currentMission.options"
            :key="option.id"
            :class="[
              `mission-option--${option.tone ?? 'sky'}`,
              {
                selected: selectedIds.includes(option.id),
                wrong: wrongId === option.id,
              },
            ]"
            @click="chooseOption(option)"
          >
            <Check v-if="selectedIds.includes(option.id)" />
            <strong>{{ option.label }}</strong>
            <small v-if="option.detail">{{ option.detail }}</small>
          </button>
          <button
            v-if="currentMission.interaction === 'multi-choice'"
            class="rainbow-submit mission-options__submit"
            :disabled="selectedIds.length === 0"
            @click="checkAnswer"
          >
            放进红色篮子 <ChevronRight />
          </button>
        </div>
        <div class="rainbow-safety-hint">
          <Lightbulb /> 想不出来时，可以再听一遍；试错不会扣分。
        </div>
      </article>

      <article v-else-if="phase === 'reward'" class="rainbow-result-panel">
        <div class="reward-stone"><Gem /></div>
        <p class="rainbow-kicker">任务完成 · 能量石 +1</p>
        <h1>{{ currentMission.success }}</h1>
        <div class="rainbow-learning-card">
          <Check />
          <span>我学会了</span>
          <strong>{{ currentMission.skill }}</strong>
        </div>
        <button class="rainbow-primary" @click="continueAfterReward">
          {{ energyStones >= 3 ? "合成彩虹魔法" : "继续下一关" }}
          <ChevronRight />
        </button>
      </article>

      <article v-else-if="phase === 'spell'" class="rainbow-spell-panel">
        <p class="rainbow-kicker"><Gem /> 三颗能量石集齐</p>
        <h1>选择你的魔法！</h1>
        <p>没有标准答案，选你最喜欢的一种。</p>
        <div class="rainbow-spells">
          <button
            v-for="spell in spells"
            :key="spell.id"
            :class="`rainbow-spell--${spell.tone}`"
            @click="castSpell(spell.id)"
          >
            <component :is="spell.icon" />
            <strong>{{ spell.name }}</strong>
            <small>{{ spell.detail }}</small>
          </button>
        </div>
      </article>

      <article v-else-if="phase === 'attacking'" class="rainbow-result-panel">
        <div class="reward-stone reward-stone--casting"><Sparkles /></div>
        <p class="rainbow-kicker">魔法正在生效</p>
        <h1>Lumi 和你配合得太棒了！</h1>
        <p>Muddle 的彩虹罐打开了一层。</p>
      </article>

      <article v-else class="rainbow-chapter-clear">
        <div class="chapter-sticker"><Star fill="currentColor" /></div>
        <div>
          <p class="rainbow-kicker">章节完成</p>
          <h1>获得“{{ rainbowChapters[clearedChapter].sticker }}”</h1>
          <p>{{ rainbowChapters[clearedChapter].skills.join(" · ") }}</p>
        </div>
        <button class="rainbow-primary" @click="returnToMap">
          看看新道路 <ChevronRight />
        </button>
      </article>
    </main>

    <main v-else class="rainbow-complete" :style="worldStyle">
      <section>
        <div class="rainbow-complete__badge"><Star fill="currentColor" /></div>
        <p class="rainbow-kicker">第一季主线完成</p>
        <h1>彩虹山谷恢复颜色啦！</h1>
        <p>
          你完成了 12 个任务、4
          次魔法挑战，学会了数感、分类、图形、方位、识字、英语和规律。
        </p>
        <div class="rainbow-complete__collection">
          <span
            v-for="chapter in rainbowChapters"
            :key="chapter.id"
            :style="{ '--sticker-color': chapter.color }"
          >
            <Star fill="currentColor" />
            <strong>{{ chapter.sticker }}</strong>
          </span>
        </div>
        <div class="rainbow-complete__actions">
          <button class="rainbow-primary" @click="router.push('/games')">
            回到游戏岛 <ChevronRight />
          </button>
          <button class="rainbow-secondary" @click="resetAdventure">
            <RotateCcw /> 再玩一次
          </button>
        </div>
      </section>
      <img :src="lumiImage" alt="开心的 Lumi" />
      <Cloud class="rainbow-complete__cloud" />
    </main>
  </div>
</template>
