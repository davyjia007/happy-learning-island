<script setup lang="ts">
import { ref } from "vue";
import { Check } from "@lucide/vue";
import { avatarOptions, type AvatarId } from "@/config/app";
import { useProgressStore } from "@/stores/progress";

const progress = useProgressStore();
const selected = ref<AvatarId>("rabbit");
</script>

<template>
  <div
    class="modal-backdrop"
    role="dialog"
    aria-modal="true"
    aria-labelledby="avatar-title"
  >
    <section class="modal-card avatar-picker">
      <div class="modal-card__sparkles" aria-hidden="true">✨ 🌈 ✨</div>
      <p class="eyebrow">欢迎来到快乐学习岛</p>
      <h1 id="avatar-title">选一位冒险伙伴吧！</h1>
      <p>以后还能换衣服、戴帽子，装扮你的小伙伴。</p>
      <div class="avatar-grid">
        <button
          v-for="avatar in avatarOptions"
          :key="avatar.id"
          class="avatar-option"
          :class="{ 'avatar-option--selected': selected === avatar.id }"
          :style="{ '--avatar-color': avatar.color }"
          @click="selected = avatar.id"
        >
          <span class="avatar-option__emoji">{{ avatar.emoji }}</span>
          <span>{{ avatar.label }}</span>
          <Check
            v-if="selected === avatar.id"
            class="avatar-option__check"
            :size="21"
          />
        </button>
      </div>
      <button
        class="primary-button primary-button--large"
        @click="progress.chooseAvatar(selected)"
      >
        开始冒险！ 🚀
      </button>
      <small>不用姓名、电话或邮箱，学习记录只保存在这台设备。</small>
    </section>
  </div>
</template>
