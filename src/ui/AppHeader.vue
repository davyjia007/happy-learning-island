<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { Flame, Heart, Coins, Star, ShieldCheck } from "@lucide/vue";
import { avatarOptions } from "@/config/app";
import { useProgressStore } from "@/stores/progress";

const router = useRouter();
const progress = useProgressStore();
const avatar = computed(
  () =>
    avatarOptions.find((item) => item.id === progress.profile.avatar) ??
    avatarOptions[0],
);
</script>

<template>
  <header class="topbar">
    <button
      class="avatar-chip touch-target"
      aria-label="返回学习岛首页"
      @click="router.push('/')"
    >
      <span class="avatar-chip__face">{{ avatar.emoji }}</span>
      <span class="avatar-chip__name">{{ avatar.label }}</span>
    </button>
    <div class="resource-row" aria-label="学习奖励">
      <span class="resource resource--streak" title="连续学习"
        ><Flame :size="20" />{{ progress.streak }}</span
      >
      <span class="resource resource--heart" title="爱心"
        ><Heart :size="20" fill="currentColor" />{{ progress.hearts }}</span
      >
      <span class="resource resource--star" title="星星"
        ><Star :size="20" fill="currentColor" />{{ progress.stars }}</span
      >
      <span class="resource resource--coin" title="金币"
        ><Coins :size="20" />{{ progress.coins }}</span
      >
    </div>
    <button
      class="parent-link touch-target"
      aria-label="进入家长中心"
      @click="router.push('/parent')"
    >
      <ShieldCheck :size="22" /> <span>家长</span>
    </button>
  </header>
</template>
