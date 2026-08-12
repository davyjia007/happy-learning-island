<script setup lang="ts">
import { computed } from "vue";
import { Coins, Check, ShoppingBag } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import { avatarOptions } from "@/config/app";
import { useProgressStore } from "@/stores/progress";

const progress = useProgressStore();
const avatar = computed(
  () =>
    avatarOptions.find((item) => item.id === progress.profile.avatar) ??
    avatarOptions[0],
);
const items = [
  { id: "crown", emoji: "👑", name: "星星王冠", price: 80, type: "帽子" },
  { id: "wizard", emoji: "🧙", name: "魔法帽", price: 60, type: "帽子" },
  { id: "flower", emoji: "🌺", name: "彩虹花", price: 40, type: "配饰" },
  { id: "glasses", emoji: "🕶️", name: "酷酷眼镜", price: 50, type: "配饰" },
  { id: "pet-cat", emoji: "🐱", name: "橘猫伙伴", price: 100, type: "宠物" },
  { id: "pet-dragon", emoji: "🐲", name: "小龙伙伴", price: 140, type: "宠物" },
];

function isOwned(id: string) {
  return progress.inventory.includes(id);
}
</script>

<template>
  <div>
    <ActivityHeader
      title="奖励小屋"
      subtitle="用学习金币装扮你的冒险伙伴"
      emoji="🎁"
    />
    <section class="wardrobe-hero">
      <div class="wardrobe-avatar">
        <span
          v-if="progress.profile.outfit !== 'none'"
          class="wardrobe-avatar__outfit"
          >{{
            items.find((item) => item.id === progress.profile.outfit)?.emoji
          }}</span
        >
        <span class="wardrobe-avatar__face">{{ avatar.emoji }}</span>
        <span
          v-if="progress.profile.outfit.startsWith('pet-')"
          class="wardrobe-avatar__pet"
          >{{
            items.find((item) => item.id === progress.profile.outfit)?.emoji
          }}</span
        >
      </div>
      <div>
        <p class="eyebrow">我的衣帽间</p>
        <h1>{{ avatar.label }}的新造型</h1>
        <p>学习越多，能收藏的神奇装扮就越多。</p>
      </div>
      <div class="coin-wallet">
        <Coins /> <strong>{{ progress.coins }}</strong
        ><span>可用金币</span>
      </div>
    </section>
    <section class="shop-grid" aria-label="奖励商店">
      <article v-for="item in items" :key="item.id" class="shop-item">
        <span class="shop-item__type">{{ item.type }}</span>
        <div class="shop-item__emoji">{{ item.emoji }}</div>
        <h2>{{ item.name }}</h2>
        <button
          v-if="isOwned(item.id)"
          class="secondary-button"
          :class="{ 'shop-item__wearing': progress.profile.outfit === item.id }"
          @click="progress.wearItem(item.id)"
        >
          <Check v-if="progress.profile.outfit === item.id" />
          {{ progress.profile.outfit === item.id ? "正在使用" : "换上看看" }}
        </button>
        <button
          v-else
          class="primary-button"
          :disabled="progress.coins < item.price"
          @click="progress.buyItem(item.id, item.price)"
        >
          <ShoppingBag /> {{ item.price }} 金币
        </button>
      </article>
    </section>
  </div>
</template>
