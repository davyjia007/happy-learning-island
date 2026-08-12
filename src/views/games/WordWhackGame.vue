<script setup lang="ts">
import { computed, ref } from "vue";
import { Play } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import { englishWords, type EnglishWord } from "@/data/english/words";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";

const progress = useProgressStore();
const started = ref(false);
const total = 8;
const round = ref(0);
const correct = ref(0);
const done = ref(false);
const target = ref<EnglishWord>(englishWords[0]);
const holes = ref<EnglishWord[]>([]);
const bonk = ref("");
function shuffled<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}
function createRound() {
  target.value = shuffled(englishWords)[0];
  holes.value = shuffled([
    target.value,
    ...shuffled(
      englishWords.filter((word) => word.id !== target.value.id),
    ).slice(0, 5),
  ]);
  bonk.value = "";
  if (started.value) soundManager.speak(target.value.word, "en-US");
}
function reset() {
  round.value = 0;
  correct.value = 0;
  done.value = false;
  createRound();
}
async function start() {
  started.value = true;
  await soundManager.unlock();
  await soundManager.play("level");
  createRound();
  soundManager.speak("听单词，看图片，点中正确的小地鼠！");
  window.setTimeout(
    () => soundManager.narrate(target.value.word, "en-US"),
    1400,
  );
}
function choose(word: EnglishWord) {
  if (word.id !== target.value.id) {
    progress.notify("地鼠跑掉啦，再找找正确单词！", "🔍");
    soundManager.play("retry");
    return;
  }
  bonk.value = word.id;
  correct.value += 1;
  soundManager.play("correct");
  soundManager.speak(word.word, "en-US");
  window.setTimeout(() => {
    if (round.value === total - 1) {
      done.value = true;
      progress.completeActivity({
        subject: "games",
        activityId: "word-whack",
        correct: correct.value,
        total,
        stars: 3,
        coins: 16,
      });
    } else {
      round.value += 1;
      createRound();
    }
  }, 600);
}
const percent = computed(() => ((round.value + 1) / total) * 100);
reset();
</script>

<template>
  <div>
    <ActivityHeader
      title="单词打地鼠"
      subtitle="看图片，点中正确的英文单词"
      emoji="🔨"
    />
    <section v-if="!started" class="story-start story-start--whack">
      <div class="story-start__scene" aria-hidden="true">
        <span>🔨</span><span>🐹</span><span>🔤</span>
      </div>
      <p class="eyebrow">英语反应游戏</p>
      <h1>听单词，找到正确的小地鼠</h1>
      <p>先听英文发音，再看图片。点击带着正确单词的小地鼠，答错可以继续找。</p>
      <button class="primary-button primary-button--large" @click="start">
        <Play fill="currentColor" /> 听声音并开始
      </button>
    </section>
    <LevelComplete
      v-else-if="done"
      :correct="correct"
      :total="total"
      title="Word Master!"
      @again="reset"
    />
    <section v-else class="whack-stage">
      <div class="game-progress">
        <span :style="{ width: `${percent}%` }"></span>
      </div>
      <p class="quiz-counter">第 {{ round + 1 }}/{{ total }} 轮</p>
      <div class="whack-target">
        <span>{{ target.emoji }}</span>
        <div>
          <p class="eyebrow">找到这个单词</p>
          <h1>{{ target.meaning }}</h1>
          <button
            class="listen-again"
            @click="soundManager.speak(target.word, 'en-US')"
          >
            🔊 听一听
          </button>
        </div>
      </div>
      <div class="mole-grid">
        <button
          v-for="word in holes"
          :key="word.id"
          :class="{ bonk: bonk === word.id }"
          @click="choose(word)"
        >
          <span class="mole">🐹</span><strong>{{ word.word }}</strong
          ><span v-if="bonk === word.id" class="hammer">🔨</span>
        </button>
      </div>
    </section>
  </div>
</template>
