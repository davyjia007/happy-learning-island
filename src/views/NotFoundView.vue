<script setup lang="ts">
import { Home } from "@lucide/vue";
</script>

<template>
  <main class="not-found">
    <div class="not-found__island">🏝️</div>
    <p class="eyebrow">404 · 迷路啦</p>
    <h1>这座小岛还没有开放</h1>
    <p>坐上小船，我们回到快乐学习岛吧！</p>
    <RouterLink to="/" class="primary-button"><Home /> 返回学习岛</RouterLink>
  </main>
</template>
