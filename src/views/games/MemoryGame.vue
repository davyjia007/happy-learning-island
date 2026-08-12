<script setup lang="ts">
import { computed, ref } from "vue";
import { RotateCcw } from "@lucide/vue";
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
        soundManager.play("correct");
      } else {
        open.forEach((item) => {
          item.flipped = false;
        });
        soundManager.play("retry");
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
    <LevelComplete
      v-if="complete"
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
