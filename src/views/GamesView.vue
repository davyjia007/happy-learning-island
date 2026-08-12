<script setup lang="ts">
import { useRouter } from "vue-router";
import { Play, Hand } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";

const router = useRouter();
const games = [
  {
    id: "energy-monsters",
    title: "彩虹能量勇士",
    subtitle: "答题蓄力，释放彩虹魔法击退三只怪兽",
    emoji: "⚡",
    route: "/games/energy-monsters",
    color: "#ff6f91",
    skill: "综合闯关",
    featured: true,
  },
  {
    id: "sun-garden",
    title: "向日葵花园守护战",
    subtitle: "收集阳光，用知识星星守护笑脸花园",
    emoji: "🌻",
    route: "/games/sun-garden",
    color: "#f4b942",
    skill: "花园防守",
    featured: true,
  },
  {
    id: "memory",
    title: "记忆翻牌",
    subtitle: "翻开卡片，找到一样的小伙伴",
    emoji: "🧠",
    route: "/games/memory",
    color: "#8b7bff",
    skill: "记忆力",
    featured: false,
  },
  {
    id: "balloon",
    title: "数字气球",
    subtitle: "算出答案，点中飞翔的气球",
    emoji: "🎈",
    route: "/games/balloon",
    color: "#58b8ff",
    skill: "心算力",
    featured: false,
  },
  {
    id: "word-whack",
    title: "单词打地鼠",
    subtitle: "看图片，找到正确的英文单词",
    emoji: "🔨",
    route: "/games/word-whack",
    color: "#ff8d70",
    skill: "反应力",
    featured: false,
  },
];
</script>

<template>
  <div>
    <ActivityHeader
      title="游戏岛"
      subtitle="真正可以玩的学习小游戏"
      emoji="🎮"
    />
    <section class="games-hero">
      <div>
        <p class="eyebrow">Play & Learn</p>
        <h1>准备好了吗？游戏时间到！</h1>
        <p>每个游戏都能练习一种超能力。用手指点一点，就能开始。</p>
      </div>
      <div aria-hidden="true">🎮<span>✨</span></div>
    </section>
    <section class="games-grid">
      <button
        v-for="game in games"
        :key="game.id"
        class="game-card"
        :class="{ 'game-card--featured': game.featured }"
        :style="{ '--game-color': game.color }"
        @click="router.push(game.route)"
      >
        <span v-if="game.featured" class="game-card__new">全新闯关</span>
        <span class="game-card__skill"
          ><Hand :size="15" /> {{ game.skill }}</span
        ><span class="game-card__emoji">{{ game.emoji }}</span>
        <h2>{{ game.title }}</h2>
        <p>{{ game.subtitle }}</p>
        <span class="game-card__play"
          ><Play fill="currentColor" /> 开始游戏</span
        >
      </button>
    </section>
    <aside class="touch-tip">
      👆 所有小游戏都为 iPad 和手机触摸操作优化，不需要键盘。
    </aside>
  </div>
</template>
