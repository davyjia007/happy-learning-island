<script setup lang="ts">
import { computed, ref } from "vue";
import { Play } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import { generateMathQuestion } from "@/utils/mathGenerator";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";

const progress = useProgressStore();
const started = ref(false);
const round = ref(0);
const total = 7;
const correct = ref(0);
const done = ref(false);
const question = ref(generateMathQuestion(2, "addition"));
const colors = ["#ff718c", "#58b8ff", "#8b7bff"];
const answers = computed(() => question.value.answers as number[]);
function reset() {
  round.value = 0;
  correct.value = 0;
  done.value = false;
  question.value = generateMathQuestion(2, "addition");
}
async function start() {
  started.value = true;
  reset();
  await soundManager.unlock();
  await soundManager.play("level");
  soundManager.speak("数字气球起飞啦！算一算，再点正确的气球。");
  window.setTimeout(narrateQuestion, 1300);
}
function speakQuestion() {
  soundManager.speak(question.value.speak ?? question.value.prompt);
}

function narrateQuestion() {
  soundManager.narrate(question.value.speak ?? question.value.prompt);
}
function choose(answer: number) {
  if (answer !== question.value.correctAnswer) {
    progress.notify("这个气球还没准备好，再算一算～", "🎈");
    soundManager.play("retry");
    return;
  }
  correct.value += 1;
  soundManager.play("correct");
  window.setTimeout(() => {
    if (round.value === total - 1) {
      done.value = true;
      progress.completeActivity({
        subject: "games",
        activityId: "balloon",
        correct: correct.value,
        total,
        stars: 3,
        coins: 14,
      });
    } else {
      round.value += 1;
      question.value = generateMathQuestion(2, "addition");
      window.setTimeout(narrateQuestion, 150);
    }
  }, 450);
}
</script>

<template>
  <div>
    <ActivityHeader
      title="数字气球"
      subtitle="算出答案，点中正确的气球"
      emoji="🎈"
    />
    <section v-if="!started" class="story-start story-start--balloon">
      <div class="story-start__scene" aria-hidden="true">
        <span>🎈</span><span>🔢</span><span>🎈</span>
      </div>
      <p class="eyebrow">心算小游戏</p>
      <h1>找到会发光的答案气球</h1>
      <p>听一听题目，算出答案，再点击正确的气球。点错不会扣分。</p>
      <button class="primary-button primary-button--large" @click="start">
        <Play fill="currentColor" /> 听声音并开始
      </button>
    </section>
    <LevelComplete
      v-else-if="done"
      :correct="correct"
      :total="total"
      title="气球派对成功！"
      @again="reset"
    />
    <section v-else class="balloon-stage">
      <div class="balloon-sky">
        <div class="game-progress">
          <span :style="{ width: `${((round + 1) / total) * 100}%` }"></span>
        </div>
        <p>第 {{ round + 1 }}/{{ total }} 题</p>
        <div class="balloon-question">{{ question.prompt }}</div>
        <button class="listen-again balloon-listen" @click="speakQuestion">
          🔊 听一遍题目
        </button>
        <div class="balloon-field">
          <button
            v-for="(answer, index) in answers"
            :key="answer"
            class="balloon"
            :style="{
              '--balloon': colors[index],
              '--delay': `${index * -0.65}s`,
            }"
            @click="choose(answer)"
          >
            <span>{{ answer }}</span>
          </button>
        </div>
        <div class="balloon-ground">🌳 🏠 🌲 🌼 🌳</div>
      </div>
    </section>
  </div>
</template>
