import { createRouter, createWebHashHistory } from "vue-router";

const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("@/views/HomeView.vue"),
    },
    {
      path: "/chinese",
      name: "chinese",
      component: () => import("@/views/ChineseView.vue"),
    },
    {
      path: "/math",
      name: "math",
      component: () => import("@/views/MathView.vue"),
    },
    {
      path: "/english",
      name: "english",
      component: () => import("@/views/EnglishView.vue"),
    },
    {
      path: "/poems",
      name: "poems",
      component: () => import("@/views/PoemsView.vue"),
    },
    {
      path: "/knowledge",
      name: "knowledge",
      component: () => import("@/views/KnowledgeView.vue"),
    },
    {
      path: "/games",
      name: "games",
      component: () => import("@/views/GamesView.vue"),
    },
    {
      path: "/games/memory",
      name: "memory",
      component: () => import("@/views/games/MemoryGame.vue"),
    },
    {
      path: "/games/balloon",
      name: "balloon",
      component: () => import("@/views/games/BalloonGame.vue"),
    },
    {
      path: "/games/word-whack",
      name: "word-whack",
      component: () => import("@/views/games/WordWhackGame.vue"),
    },
    {
      path: "/games/energy-monsters",
      name: "energy-monsters",
      component: () => import("@/views/games/EnergyMonsterGame.vue"),
      meta: { hideNavigation: true },
    },
    {
      path: "/games/sun-garden",
      name: "sun-garden",
      component: () => import("@/views/games/SunGardenGame.vue"),
    },
    {
      path: "/rewards",
      name: "rewards",
      component: () => import("@/views/RewardsView.vue"),
    },
    {
      path: "/parent",
      name: "parent",
      component: () => import("@/views/ParentView.vue"),
    },
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      component: () => import("@/views/NotFoundView.vue"),
      meta: { hideNavigation: true },
    },
  ],
});

export default router;
