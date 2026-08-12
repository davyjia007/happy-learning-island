<script setup lang="ts">
import { Home, RotateCcw } from "@lucide/vue";
import { useRouter } from "vue-router";

defineProps<{ correct: number; total: number; title?: string }>();
const emit = defineEmits<{ again: [] }>();
const router = useRouter();
</script>

<template>
  <section class="complete-card">
    <div class="complete-card__celebration" aria-hidden="true">🎊 🌟 🎊</div>
    <h2>{{ title ?? "闯关成功！" }}</h2>
    <p>你完成了 {{ total }} 个挑战，答对 {{ correct }} 个！</p>
    <div class="complete-card__stars" aria-label="完成星级">
      {{
        correct / Math.max(1, total) >= 0.8
          ? "⭐⭐⭐"
          : correct / Math.max(1, total) >= 0.5
            ? "⭐⭐"
            : "⭐"
      }}
    </div>
    <div class="complete-card__actions">
      <button class="secondary-button" @click="router.push('/')">
        <Home /> 回学习岛
      </button>
      <button class="primary-button" @click="emit('again')">
        <RotateCcw /> 再玩一次
      </button>
    </div>
  </section>
</template>
