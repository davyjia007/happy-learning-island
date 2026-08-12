<script setup lang="ts">
import { computed, ref } from "vue";
import { Play, RotateCcw } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";

interface Card {
  id: string;
  pair: string;
  emoji: string;
  flipped: boolean;
  matched: boolean;
}
const symbols = ["🐶", "🐱", "🐼", "🦊", "🐸", "🦁"];
const progress = useProgressStore();
const started = ref(false);
const cards = ref<Card[]>([]);
const locked = ref(false);
const moves = ref(0);
const matchedPairs = computed(
  () => cards.value.filter((card) => card.matched).length / 2,
);
const complete = computed(() => matchedPairs.value === symbols.length);

function reset() {
  cards.value = symbols
    .flatMap((emoji, index) =>
      [0, 1].map((copy) => ({
        id: `${index}-${copy}-${Date.now()}`,
        pair: String(index),
        emoji,
        flipped: false,
        matched: false,
      })),
    )
    .sort(() => Math.random() - 0.5);
  locked.value = false;
  moves.value = 0;
}
async function start() {
  started.value = true;
  reset();
  await soundManager.unlock();
  await soundManager.play("level");
  soundManager.speak("翻开两张卡片，找到一样的动物朋友吧！");
}
function flip(card: Card) {
  if (locked.value || card.flipped || card.matched || complete.value) return;
  soundManager.play("tap");
  card.flipped = true;
  const open = cards.value.filter((item) => item.flipped && !item.matched);
  if (open.length === 2) {
    moves.value += 1;
    locked.value = true;
    window.setTimeout(() => {
      if (open[0].pair === open[1].pair) {
        open.forEach((item) => {
          item.matched = true;
        });
        void soundManager.play("correct");
        soundManager.speak("找到一对动物朋友啦！");
      } else {
        open.forEach((item) => {
          item.flipped = false;
        });
        void soundManager.play("retry");
      }
      locked.value = false;
      if (complete.value)
        progress.completeActivity({
          subject: "games",
          activityId: "memory",
          correct: symbols.length,
          total: symbols.length,
          stars: 3,
          coins: 12,
        });
    }, 650);
  }
}
reset();
</script>

<template>
  <div>
    <ActivityHeader
      title="记忆翻牌"
      subtitle="记住位置，找到 6 对动物朋友"
      emoji="🧠"
    />
    <section v-if="!started" class="story-start story-start--memory">
      <div class="story-start__scene" aria-hidden="true">
        <span>🧠</span><span>🐶</span><span>🐶</span>
      </div>
      <p class="eyebrow">记忆力小游戏</p>
      <h1>帮助动物朋友找到伙伴</h1>
      <p>
        每次翻开两张卡片。图案一样就配对成功，不一样也没关系，记住它们的位置再来一次。
      </p>
      <button class="primary-button primary-button--large" @click="start">
        <Play fill="currentColor" /> 听声音并开始
      </button>
    </section>
    <LevelComplete
      v-else-if="complete"
      :correct="symbols.length"
      :total="symbols.length"
      :title="`${moves} 步完成配对！`"
      @again="reset"
    />
    <section v-else class="memory-stage">
      <div class="game-status">
        <span
          >已找到
          <strong>{{ matchedPairs }}/{{ symbols.length }}</strong> 对</span
        ><span
          >翻牌 <strong>{{ moves }}</strong> 次</span
        ><button class="secondary-button" @click="reset">
          <RotateCcw /> 重来
        </button>
      </div>
      <div class="memory-grid">
        <button
          v-for="card in cards"
          :key="card.id"
          class="memory-card"
          :class="{
            flipped: card.flipped || card.matched,
            matched: card.matched,
          }"
          :aria-label="
            card.flipped || card.matched ? card.emoji : '未翻开的卡片'
          "
          @click="flip(card)"
        >
          <span class="memory-card__inner"
            ><span class="memory-card__back">⭐</span
            ><span class="memory-card__front">{{ card.emoji }}</span></span
          >
        </button>
      </div>
    </section>
  </div>
</template>
