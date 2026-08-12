<script setup lang="ts">
import { computed, ref } from "vue";
import { Play, Trophy, Sparkles, ChevronRight } from "@lucide/vue";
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
    label: "数字小芽",
    range: "0～5",
    emoji: "🌱",
    color: "#52c99a",
  },
  {
    id: 2 as const,
    label: "加减乐园",
    range: "0～10",
    emoji: "🎡",
    color: "#58b8ff",
  },
  {
    id: 3 as const,
    label: "智慧森林",
    range: "0～20",
    emoji: "🌳",
    color: "#8f83ef",
  },
  {
    id: 4 as const,
    label: "数字城堡",
    range: "两位数",
    emoji: "🏰",
    color: "#f19a54",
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

function startChallenge(chosen = level.value) {
  level.value = chosen;
  progress.setSetting("difficulty", chosen);
  questions.value = generateChallenge(chosen, 7);
  index.value = 0;
  correct.value = 0;
  done.value = false;
  started.value = true;
  answered.value = false;
  soundManager.play("tap");
}

function handleCorrect() {
  correct.value += 1;
  answered.value = true;
  window.setTimeout(next, 700);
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
  }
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
            每次都会生成不一样的题目。加法、减法、比较、排序和找规律，一起出发吧！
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
          <p>数字范围：{{ item.range }}</p>
          <span class="level-card__go"
            ><Play :size="19" /> 开始闯关 <ChevronRight :size="18"
          /></span>
        </button>
      </section>
      <aside class="math-promise">
        <Sparkles /><span
          ><strong>超过 100 道动态变化</strong
          ><small>每关 7 个小挑战，难度会慢慢增加</small></span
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
        <p class="eyebrow">
          {{
            current.visual === "从小到大排队" ||
            current.visual === "找一找藏起来的规律"
              ? current.visual
              : "仔细想一想"
          }}
        </p>
        <h2 class="math-prompt">{{ current.prompt }}</h2>
        <AnswerChoices
          :answers="current.answers"
          :correct-answer="current.correctAnswer"
          :disabled="answered"
          @correct="handleCorrect"
        />
      </template>
    </section>
  </div>
</template>
