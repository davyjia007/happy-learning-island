<script setup lang="ts">
import { computed, onMounted } from "vue";
import { RouterView, useRoute } from "vue-router";
import AppHeader from "@/ui/AppHeader.vue";
import BottomNav from "@/ui/BottomNav.vue";
import AvatarPicker from "@/ui/AvatarPicker.vue";
import RewardToast from "@/ui/RewardToast.vue";
import { useProgressStore } from "@/stores/progress";

const route = useRoute();
const progress = useProgressStore();
const showNavigation = computed(() => route.meta.hideNavigation !== true);

onMounted(() => progress.startSession());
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
