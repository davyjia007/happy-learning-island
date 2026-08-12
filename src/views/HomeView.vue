<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { LockKeyhole, Gift, ChevronRight, Sparkles } from "@lucide/vue";
import { activities } from "@/data/activities";
import { avatarOptions } from "@/config/app";
import { useProgressStore } from "@/stores/progress";
import type { ActivityDefinition } from "@/types/learning";

const router = useRouter();
const progress = useProgressStore();
const avatar = computed(
  () =>
    avatarOptions.find((item) => item.id === progress.profile.avatar) ??
    avatarOptions[0],
);
const dailyPercent = computed(() =>
  Math.round((progress.completedDailyTasks / progress.dailyTasks.length) * 100),
);

function openIsland(island: ActivityDefinition) {
  if (progress.stars < island.unlockStars) {
    progress.notify(
      `再收集 ${island.unlockStars - progress.stars} 颗星星就能解锁！`,
      "🔒",
    );
    return;
  }
  router.push(island.route);
}
</script>

<template>
  <div class="home-page">
    <section class="welcome-card">
      <div>
        <p class="eyebrow">今日冒险 · 第 {{ progress.streak }} 天</p>
        <h1>嗨，{{ avatar.label }}！<br /><span>今天想去哪里探险？</span></h1>
        <p>完成小挑战，点亮更多神奇岛屿吧。</p>
        <button class="primary-button" @click="router.push('/math')">
          <Sparkles :size="21" /> 开始今日挑战
        </button>
      </div>
      <div class="hero-avatar" aria-hidden="true">
        <span class="hero-avatar__cloud">☁️</span>
        <span class="hero-avatar__rainbow">🌈</span>
        <span class="hero-avatar__face">{{ avatar.emoji }}</span>
        <span class="hero-avatar__boat">⛵</span>
      </div>
    </section>

    <section class="featured-adventures" aria-labelledby="adventure-title">
      <div class="section-heading section-heading--compact">
        <div>
          <p class="eyebrow">今天就能玩的故事关卡</p>
          <h2 id="adventure-title">选一个任务，边玩边学</h2>
        </div>
        <span class="featured-adventures__free">✨ 无需星星解锁</span>
      </div>
      <div class="featured-adventures__grid">
        <button
          class="adventure-promo adventure-promo--energy"
          @click="router.push('/games/energy-monsters')"
        >
          <span class="adventure-promo__scene" aria-hidden="true">🦸🌈👾</span>
          <span class="adventure-promo__copy">
            <small>三关连续冒险 · 数学 + 识字 + 英语</small>
            <strong>彩虹能量勇士</strong>
            <span>答题蓄能量，点能量球赶走 3 只捣蛋怪</span>
          </span>
          <ChevronRight />
        </button>
        <button
          class="adventure-promo adventure-promo--garden"
          @click="router.push('/games/sun-garden')"
        >
          <span class="adventure-promo__scene" aria-hidden="true">🌻☀️🦠</span>
          <span class="adventure-promo__copy">
            <small>两波花园守护 · 每回合三步</small>
            <strong>向日葵花园守护战</strong>
            <span>收阳光、答小题、发射知识星星</span>
          </span>
          <ChevronRight />
        </button>
      </div>
    </section>

    <section class="island-section" aria-labelledby="island-title">
      <div class="section-heading">
        <div>
          <p class="eyebrow">学习冒险地图</p>
          <h2 id="island-title">六座神奇岛屿</h2>
        </div>
        <div class="map-legend">
          <span>⭐ {{ progress.stars }}</span> 已收集
        </div>
      </div>
      <div class="island-map">
        <div class="map-cloud map-cloud--one" aria-hidden="true">☁️</div>
        <div class="map-cloud map-cloud--two" aria-hidden="true">☁️</div>
        <div class="map-route" aria-hidden="true"></div>
        <button
          v-for="(island, index) in activities"
          :key="island.id"
          class="island-node"
          :class="[
            `island-node--${index + 1}`,
            { 'island-node--locked': progress.stars < island.unlockStars },
          ]"
          :style="{ '--island-color': island.color }"
          :aria-label="
            progress.stars < island.unlockStars
              ? `${island.title}，需要${island.unlockStars}颗星解锁`
              : `进入${island.title}`
          "
          @click="openIsland(island)"
        >
          <span class="island-node__land">
            <span class="island-node__emoji">{{ island.emoji }}</span>
            <LockKeyhole
              v-if="progress.stars < island.unlockStars"
              class="island-node__lock"
            />
          </span>
          <span class="island-node__label"
            ><strong>{{ island.title }}</strong
            ><small>{{ island.subtitle }}</small></span
          >
          <span
            v-if="progress.stars < island.unlockStars"
            class="island-node__need"
            >⭐ {{ island.unlockStars }}</span
          >
          <span v-else class="island-node__level"
            >{{ progress.subjects[island.id].completed }} 关</span
          >
        </button>
      </div>
    </section>

    <section class="dashboard-grid">
      <article class="daily-card">
        <div class="section-heading section-heading--compact">
          <div>
            <p class="eyebrow">每天一点点</p>
            <h2>今日挑战</h2>
          </div>
          <div
            class="ring-progress"
            :style="{ '--progress': `${dailyPercent * 3.6}deg` }"
          >
            <span>{{ dailyPercent }}%</span>
          </div>
        </div>
        <div class="task-list">
          <button
            v-for="task in progress.dailyTasks"
            :key="task.id"
            class="task-row"
            @click="router.push(`/${task.subject}`)"
          >
            <span class="task-row__icon">{{ task.icon }}</span>
            <span class="task-row__main"
              ><strong>{{ task.label }}</strong
              ><span class="mini-progress"
                ><i
                  :style="{
                    width: `${Math.min(100, (task.progress / task.target) * 100)}%`,
                  }"
                ></i></span
            ></span>
            <span class="task-row__count"
              >{{ Math.min(task.progress, task.target) }}/{{
                task.target
              }}</span
            >
            <ChevronRight :size="20" />
          </button>
        </div>
      </article>

      <article
        class="chest-card"
        :class="{
          'chest-card--ready': progress.chestReady && !progress.chestClaimed,
        }"
      >
        <div class="chest-card__glow"></div>
        <span class="chest-card__emoji" aria-hidden="true">{{
          progress.chestClaimed ? "✅" : progress.chestReady ? "🎁" : "🧰"
        }}</span>
        <p class="eyebrow">完成四项挑战</p>
        <h2>
          {{
            progress.chestClaimed
              ? "今日宝箱已领取"
              : progress.chestReady
                ? "宝箱准备好啦！"
                : "今日奖励宝箱"
          }}
        </h2>
        <p>
          {{
            progress.chestClaimed
              ? "明天再来完成新的挑战吧！"
              : progress.chestReady
                ? "快来看看里面有什么惊喜。"
                : `还差 ${progress.dailyTasks.length - progress.completedDailyTasks} 项任务`
          }}
        </p>
        <button
          class="primary-button"
          :disabled="!progress.chestReady || progress.chestClaimed"
          @click="progress.claimDailyChest()"
        >
          <Gift />{{ progress.chestClaimed ? "已经领取" : "打开宝箱" }}
        </button>
      </article>
    </section>
  </div>
</template>
