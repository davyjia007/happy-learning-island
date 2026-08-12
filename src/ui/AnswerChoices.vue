<script setup lang="ts">
import { ref, watch } from "vue";
import { Check, RotateCcw } from "@lucide/vue";
import { soundManager } from "@/services/sound";

const props = defineProps<{
  answers: Array<string | number>;
  correctAnswer: string | number;
  disabled?: boolean;
}>();
const emit = defineEmits<{
  correct: [answer: string | number];
  retry: [answer: string | number];
}>();
const selected = ref<string | number | null>(null);
const isCorrect = ref(false);
const praise = ref("太棒啦！你答对了！");

watch(
  () => props.correctAnswer,
  () => {
    selected.value = null;
    isCorrect.value = false;
  },
);

function choose(answer: string | number) {
  if (props.disabled || isCorrect.value) return;
  selected.value = answer;
  isCorrect.value = answer === props.correctAnswer;
  if (isCorrect.value) {
    void soundManager.play("correct");
    praise.value = soundManager.praise();
    emit("correct", answer);
  } else {
    void soundManager.play("retry");
    soundManager.retry();
    emit("retry", answer);
  }
}
</script>

<template>
  <div class="answer-stack">
    <button
      v-for="answer in answers"
      :key="String(answer)"
      class="answer-button"
      :class="{
        'answer-button--correct': selected === answer && isCorrect,
        'answer-button--retry': selected === answer && !isCorrect,
      }"
      :disabled="disabled || isCorrect"
      @click="choose(answer)"
    >
      <span>{{ answer }}</span>
      <Check v-if="selected === answer && isCorrect" />
      <RotateCcw v-else-if="selected === answer && !isCorrect" />
    </button>
    <Transition name="bounce">
      <div
        v-if="selected !== null"
        class="kind-feedback"
        :class="{ 'kind-feedback--good': isCorrect }"
        role="status"
      >
        <span v-if="isCorrect" class="feedback-stars" aria-hidden="true"
          >⭐ ✨ 🌟</span
        >
        <strong>{{ isCorrect ? praise : "差一点点，再试一次吧！" }}</strong>
        <span class="feedback-friend" aria-hidden="true">{{
          isCorrect ? "🐰🎉" : "🐻💛"
        }}</span>
      </div>
    </Transition>
  </div>
</template>
