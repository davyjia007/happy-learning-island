<script setup lang="ts">
import { ArrowLeft, Volume2 } from "@lucide/vue";
import { useRouter } from "vue-router";

defineProps<{
  title: string;
  subtitle: string;
  emoji: string;
  speak?: string;
}>();
const emit = defineEmits<{ speak: [] }>();
const router = useRouter();
</script>

<template>
  <header class="activity-header">
    <button class="icon-button" aria-label="返回上一页" @click="router.back()">
      <ArrowLeft />
    </button>
    <div class="activity-header__icon" aria-hidden="true">{{ emoji }}</div>
    <div class="activity-header__copy">
      <h1>{{ title }}</h1>
      <p>{{ subtitle }}</p>
    </div>
    <button
      v-if="speak"
      class="icon-button icon-button--sound"
      :aria-label="`朗读${speak}`"
      @click="emit('speak')"
    >
      <Volume2 />
    </button>
  </header>
</template>
