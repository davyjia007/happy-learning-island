<script setup lang="ts">
import { Home, Gamepad2, Gift, BarChart3 } from "@lucide/vue";
</script>

<template>
  <nav class="bottom-nav" aria-label="主要导航">
    <RouterLink to="/" class="bottom-nav__item"
      ><Home /><span>学习岛</span></RouterLink
    >
    <RouterLink to="/games" class="bottom-nav__item"
      ><Gamepad2 /><span>小游戏</span></RouterLink
    >
    <RouterLink to="/rewards" class="bottom-nav__item"
      ><Gift /><span>奖励屋</span></RouterLink
    >
    <RouterLink to="/parent" class="bottom-nav__item"
      ><BarChart3 /><span>成长</span></RouterLink
    >
  </nav>
</template>
