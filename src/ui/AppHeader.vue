<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import {
  Flame,
  Heart,
  Coins,
  Star,
  ShieldCheck,
  Volume2,
  VolumeX,
} from "@lucide/vue";
import { avatarOptions } from "@/config/app";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";

const router = useRouter();
const progress = useProgressStore();
const avatar = computed(
  () =>
    avatarOptions.find((item) => item.id === progress.profile.avatar) ??
    avatarOptions[0],
);

async function toggleSound() {
  const enabled = !progress.settings.sound;
  // 立即同步声音状态，避免 Vue watcher 尚未刷新时第一次试听被跳过。
  soundManager.setEnabled(enabled);
  progress.setSetting("sound", enabled);
  if (enabled) {
    await soundManager.unlock();
    await soundManager.play("level");
    soundManager.speak("声音打开啦！跟我一起快乐学习吧！");
  }
}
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
      class="sound-toggle touch-target"
      :class="{ 'sound-toggle--off': !progress.settings.sound }"
      :aria-label="progress.settings.sound ? '关闭声音' : '打开并试听声音'"
      :title="progress.settings.sound ? '声音已打开' : '声音已关闭'"
      @click="toggleSound"
    >
      <Volume2 v-if="progress.settings.sound" :size="22" />
      <VolumeX v-else :size="22" />
      <span>{{ progress.settings.sound ? "有声" : "静音" }}</span>
    </button>
    <button
      class="parent-link touch-target"
      aria-label="进入家长中心"
      @click="router.push('/parent')"
    >
      <ShieldCheck :size="22" /> <span>家长</span>
    </button>
  </header>
</template>
