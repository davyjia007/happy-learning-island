<script setup lang="ts">
import { useProgressStore } from "@/stores/progress";

const progress = useProgressStore();
</script>

<template>
  <Transition name="toast">
    <div
      v-if="progress.toast"
      :key="progress.toast.id"
      class="reward-toast"
      role="status"
    >
      <span>{{ progress.toast.emoji }}</span>
      <strong>{{ progress.toast.message }}</strong>
    </div>
  </Transition>
</template>
