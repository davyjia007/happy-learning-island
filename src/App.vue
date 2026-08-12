<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from "vue";
import { RouterView, useRoute } from "vue-router";
import AppHeader from "@/ui/AppHeader.vue";
import BottomNav from "@/ui/BottomNav.vue";
import AvatarPicker from "@/ui/AvatarPicker.vue";
import RewardToast from "@/ui/RewardToast.vue";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";

const route = useRoute();
const progress = useProgressStore();
const showNavigation = computed(() => route.meta.hideNavigation !== true);

function unlockSound() {
  soundManager.activateSpeech();
  void soundManager.unlock();
  window.removeEventListener("pointerdown", unlockSound);
  window.removeEventListener("touchstart", unlockSound);
}

onMounted(() => {
  progress.startSession();
  window.addEventListener("pointerdown", unlockSound, { once: true });
  window.addEventListener("touchstart", unlockSound, { once: true });
});
onBeforeUnmount(() => {
  window.removeEventListener("pointerdown", unlockSound);
  window.removeEventListener("touchstart", unlockSound);
});
</script>

<template>
  <div class="app-shell">
    <AppHeader v-if="showNavigation" />
    <main class="app-main" :class="{ 'app-main--plain': !showNavigation }">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
    <BottomNav v-if="showNavigation" />
    <AvatarPicker v-if="!progress.profile.hasChosenAvatar" />
    <RewardToast />
  </div>
</template>
