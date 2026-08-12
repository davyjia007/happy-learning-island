<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import {
  Brain,
  Check,
  ChevronRight,
  CircleDot,
  Clock3,
  Flower2,
  Gem,
  Grid3x3,
  Languages,
  Play,
  Puzzle,
  Shapes,
  Sparkles,
  Target,
  Volume2,
} from "@lucide/vue";
import { rainbowChapters } from "@/data/rainbowAdventure";
import { useProgressStore } from "@/stores/progress";
import lumiImage from "@/assets/game-v3/lumi-mascot.webp";
import worldImage from "@/assets/game-v3/rainbow-valley-world.webp";

const router = useRouter();
const progress = useProgressStore();
const chapterIndex = computed(() =>
  Math.min(progress.adventure.rainbowChapter, rainbowChapters.length - 1),
);
const currentChapter = computed(() => rainbowChapters[chapterIndex.value]);
const mainCta = computed(() =>
  progress.adventure.rainbowChapter > 0 ? "继续主线" : "开始第一章",
);
const worldStyle = { backgroundImage: `url(${worldImage})` };

const quickGames = [
  {
    id: "sun-garden",
    title: "花园守护队",
    subtitle: "收集阳光，用知识星星守护花园",
    route: "/games/sun-garden",
    icon: Flower2,
    color: "#f3ae32",
    skill: "数感 · 观察",
    minutes: 5,
  },
  {
    id: "memory",
    title: "记忆翻牌",
    subtitle: "找到一样的图案伙伴",
    route: "/games/memory",
    icon: Grid3x3,
    color: "#8a70e8",
    skill: "工作记忆",
    minutes: 4,
  },
  {
    id: "balloon",
    title: "数字气球",
    subtitle: "算一算，点中正确气球",
    route: "/games/balloon",
    icon: CircleDot,
    color: "#4ca9e9",
    skill: "5 以内数感",
    minutes: 3,
  },
  {
    id: "word-whack",
    title: "单词找找看",
    subtitle: "听图片线索，找英文单词",
    route: "/games/word-whack",
    icon: Languages,
    color: "#ed765e",
    skill: "英语听辨",
    minutes: 4,
  },
  {
    id: "logic-preview",
    title: "规律实验室",
    subtitle: "颜色、形状和顺序挑战",
    route: "/games/energy-monsters",
    icon: Puzzle,
    color: "#55b886",
    skill: "分类 · 规律",
    minutes: 5,
  },
];
</script>

<template>
  <div class="games-v3">
    <section class="games-v3__titlebar">
      <div>
        <p class="rainbow-kicker"><Sparkles /> 今日冒险站</p>
        <h1>玩着玩着，就学会了</h1>
        <p>先探索一章主线，再选一个五分钟小游戏。</p>
      </div>
      <div class="games-v3__today">
        <Target />
        <span>今天建议</span>
        <strong>10 分钟</strong>
      </div>
    </section>

    <section class="featured-journey" :style="worldStyle">
      <div class="featured-journey__veil"></div>
      <div class="featured-journey__copy">
        <div class="featured-journey__eyebrow">
          <span>全新主线</span>
          <span>4 章 · 12 关</span>
        </div>
        <h2>彩虹山谷大冒险</h2>
        <p>
          和原创伙伴 Lumi
          一起点数、分类、认图形、找规律、听汉字和英语，集齐能量选择魔法。
        </p>
        <div class="featured-journey__skills">
          <span><Gem /> 点数收集</span>
          <span><Shapes /> 分类推理</span>
          <span><Volume2 /> 听辨语言</span>
        </div>
        <button
          class="rainbow-primary"
          @click="router.push('/games/energy-monsters')"
        >
          <Play fill="currentColor" /> {{ mainCta }}
        </button>
      </div>
      <img
        class="featured-journey__lumi"
        :src="lumiImage"
        alt="向导小龙 Lumi"
      />
      <div class="featured-journey__progress">
        <span>主线进度</span>
        <strong>{{ progress.adventure.rainbowChapter }}/4 章</strong>
        <i>
          <b
            :style="{
              width: `${(progress.adventure.rainbowChapter / 4) * 100}%`,
            }"
          ></b>
        </i>
      </div>
    </section>

    <section class="journey-strip" aria-label="彩虹山谷章节">
      <div class="journey-strip__heading">
        <div>
          <span>连续学习路线</span>
          <h2>{{ currentChapter.title }}</h2>
        </div>
        <strong>{{ progress.adventure.rainbowStickers.length }} 张贴纸</strong>
      </div>
      <div class="journey-strip__nodes">
        <button
          v-for="chapter in rainbowChapters"
          :key="chapter.id"
          :class="{
            done: progress.adventure.rainbowChapter > chapter.index,
            current: chapter.index === chapterIndex,
            locked: chapter.index > chapterIndex,
          }"
          :disabled="chapter.index > chapterIndex"
          @click="router.push('/games/energy-monsters')"
        >
          <span>
            <Check v-if="progress.adventure.rainbowChapter > chapter.index" />
            <template v-else>{{ chapter.index + 1 }}</template>
          </span>
          <strong>{{ chapter.shortTitle }}</strong>
          <small>{{ chapter.skills.join(" · ") }}</small>
        </button>
      </div>
    </section>

    <section class="quick-play-section">
      <div class="quick-play-section__heading">
        <div>
          <p class="rainbow-kicker"><Clock3 /> 五分钟小游戏</p>
          <h2>还想再玩一会儿？</h2>
        </div>
        <span>每次只练一个小能力</span>
      </div>
      <div class="quick-game-grid">
        <button
          v-for="game in quickGames"
          :key="game.id"
          class="quick-game-card"
          :style="{ '--quick-color': game.color }"
          @click="router.push(game.route)"
        >
          <span class="quick-game-card__icon"
            ><component :is="game.icon"
          /></span>
          <div>
            <span class="quick-game-card__meta">
              {{ game.skill }} · {{ game.minutes }} 分钟
            </span>
            <h3>{{ game.title }}</h3>
            <p>{{ game.subtitle }}</p>
          </div>
          <ChevronRight class="quick-game-card__arrow" />
        </button>
      </div>
    </section>

    <aside class="games-parent-note">
      <Brain />
      <div>
        <strong>这一版不只是做题</strong>
        <span
          >主线包含点数、选择、多选分类、听辨和技能决策，答错会给步骤提示。</span
        >
      </div>
    </aside>
  </div>
</template>
