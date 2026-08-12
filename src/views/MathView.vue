<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Play,
  Trophy,
  Sparkles,
  ChevronRight,
  Volume2,
  Lightbulb,
} from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import { generateChallenge } from "@/utils/mathGenerator";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";
import type { Question } from "@/types/learning";

const progress = useProgressStore();
const levels = [
  {
    id: 1 as const,
    label: "小手数一数",
    range: "1～3 · 两个答案",
    emoji: "🐣",
    color: "#52c99a",
    age: "幼儿园启蒙",
    detail: "看图片、点着数，不考符号",
  },
  {
    id: 2 as const,
    label: "数字小花园",
    range: "0～5",
    emoji: "🎡",
    color: "#58b8ff",
    age: "幼儿园进阶",
    detail: "数数和简单合并",
  },
  {
    id: 3 as const,
    label: "智慧森林",
    range: "0～10",
    emoji: "🌳",
    color: "#8f83ef",
    age: "幼小衔接",
    detail: "加入简单加减和比较",
  },
  {
    id: 4 as const,
    label: "数字城堡",
    range: "0～20",
    emoji: "🏰",
    color: "#f19a54",
    age: "小学一年级",
    detail: "规律、排序和综合挑战",
  },
];
const level = ref<1 | 2 | 3 | 4>(progress.settings.difficulty);
const questions = ref<Question<string | number>[]>([]);
const index = ref(0);
const correct = ref(0);
const done = ref(false);
const started = ref(false);
const answered = ref(false);
const current = computed(() => questions.value[index.value]);
const hintVisible = ref(false);
const guideMessage = ref("我会陪你一起数，答错也没关系哦！");

function startChallenge(chosen = level.value) {
  level.value = chosen;
  progress.setSetting("difficulty", chosen);
  questions.value = generateChallenge(chosen);
  index.value = 0;
  correct.value = 0;
  done.value = false;
  started.value = true;
  answered.value = false;
  hintVisible.value = false;
  guideMessage.value =
    chosen === 1
      ? "伸出小手指，一个一个点着数，我们出发吧！"
      : "慢慢看、认真想，你一定可以！";
  void soundManager.play("tap");
  window.setTimeout(() => speakQuestion(true), 120);
}

function handleCorrect() {
  correct.value += 1;
  answered.value = true;
  guideMessage.value = "耶！你和数字成为好朋友啦！";
  window.setTimeout(next, 1350);
}

function next() {
  if (index.value === questions.value.length - 1) {
    done.value = true;
    progress.completeActivity({
      subject: "math",
      activityId: `level-${level.value}`,
      correct: correct.value,
      total: questions.value.length,
    });
  } else {
    index.value += 1;
    answered.value = false;
    hintVisible.value = false;
    guideMessage.value = "看看图片，用小手指点一点吧。";
    window.setTimeout(() => speakQuestion(true), 120);
  }
}

function speakQuestion(automatic = false) {
  if (!current.value) return;
  const text =
    current.value.speak ?? current.value.prompt.replace(/[？?]/g, "");
  if (automatic) soundManager.narrate(text);
  else soundManager.speak(text);
}

function showHint() {
  hintVisible.value = true;
  guideMessage.value = current.value.explanation ?? "用小手指慢慢数一数。";
  soundManager.speak(guideMessage.value);
}

function handleRetry() {
  guideMessage.value = "没关系，小手指一个一个点，再数一次。";
}
</script>

<template>
  <div>
    <ActivityHeader
      title="数学岛"
      subtitle="数一数、算一算，挑战聪明大脑"
      emoji="🔢"
    />
    <template v-if="!started">
      <section class="math-intro">
        <div>
          <p class="eyebrow">无限动态题库</p>
          <h1>选择今天的冒险路线</h1>
          <p>
            从实物数数开始，再慢慢认识加减、比较、排序和规律。每个孩子都能找到合适的一关。
          </p>
        </div>
        <div class="math-intro__mascot" aria-hidden="true">
          🤖<span>➕</span><span>⭐</span>
        </div>
      </section>
      <section class="level-grid">
        <button
          v-for="item in levels"
          :key="item.id"
          class="level-card"
          :style="{ '--level-color': item.color }"
          @click="startChallenge(item.id)"
        >
          <span class="level-card__number">第 {{ item.id }} 关</span
          ><span class="level-card__emoji">{{ item.emoji }}</span>
          <h2>{{ item.label }}</h2>
          <strong class="level-card__age">{{ item.age }}</strong>
          <p>{{ item.range }}</p>
          <small>{{ item.detail }}</small>
          <span class="level-card__go"
            ><Play :size="19" /> 开始闯关 <ChevronRight :size="18"
          /></span>
        </button>
      </section>
      <aside class="math-promise">
        <Sparkles /><span
          ><strong>第 1 关专为幼儿园孩子重做</strong
          ><small>只有 5 个小挑战、1～3 个实物、两个大答案按钮</small></span
        >
      </aside>
    </template>

    <section v-else class="quiz-stage math-quiz-stage">
      <LevelComplete
        v-if="done"
        :correct="correct"
        :total="questions.length"
        :title="level === 4 ? '数字城堡通关！' : '数学闯关成功！'"
        @again="startChallenge()"
      />
      <template v-else-if="current">
        <div class="quiz-topline">
          <span>第 {{ level }} 关</span
          ><strong v-if="index === questions.length - 1"
            ><Trophy /> Boss 挑战</strong
          ><span>{{ index + 1 }}/{{ questions.length }}</span>
        </div>
        <div class="quiz-progress">
          <span
            :style="{ width: `${((index + 1) / questions.length) * 100}%` }"
          ></span>
        </div>
        <div class="math-visual">{{ current.visual }}</div>
        <div
          class="mascot-guide"
          :class="{ 'mascot-guide--celebrate': answered }"
        >
          <span aria-hidden="true">🐰</span>
          <p>{{ guideMessage }}</p>
        </div>
        <p class="eyebrow">
          {{
            current.visual === "从小到大排队" ||
            current.visual === "找一找藏起来的规律"
              ? current.visual
              : "仔细想一想"
          }}
        </p>
        <h2 class="math-prompt">{{ current.prompt }}</h2>
        <div class="learning-help-row">
          <button class="listen-again" @click="speakQuestion()">
            <Volume2 /> 听题目
          </button>
          <button class="hint-button" @click="showHint">
            <Lightbulb /> 给我一点提示
          </button>
        </div>
        <p v-if="hintVisible" class="learning-hint">
          💡 {{ current.explanation }}
        </p>
        <AnswerChoices
          :answers="current.answers"
          :correct-answer="current.correctAnswer"
          :disabled="answered"
          @correct="handleCorrect"
          @retry="handleRetry"
        />
      </template>
    </section>
  </div>
</template>
