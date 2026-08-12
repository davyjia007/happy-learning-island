<script setup lang="ts">
import { computed, ref } from "vue";
import { Lightbulb, CheckCircle2 } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import {
  knowledgeCategories,
  knowledgeFacts,
  type KnowledgeFact,
} from "@/data/knowledge/facts";
import { useProgressStore } from "@/stores/progress";
import { soundManager } from "@/services/sound";

const progress = useProgressStore();
const category = ref("全部");
const selected = ref<KnowledgeFact | null>(null);
const filtered = computed(() =>
  category.value === "全部"
    ? knowledgeFacts
    : knowledgeFacts.filter((fact) => fact.category === category.value),
);
const learned = computed(() =>
  selected.value
    ? progress.subjects.knowledge.learned.includes(selected.value.id)
    : false,
);
function open(fact: KnowledgeFact) {
  selected.value = fact;
  soundManager.speak(`${fact.title}。${fact.fact}。${fact.question}`);
}
function complete() {
  if (!selected.value || learned.value) return;
  progress.completeActivity({
    subject: "knowledge",
    activityId: selected.value.id,
    correct: 1,
    total: 1,
    stars: 1,
    coins: 3,
    learnedItems: [selected.value.id],
  });
}
</script>

<template>
  <div>
    <ActivityHeader
      title="趣味知识岛"
      subtitle="每张卡片，都藏着一个有趣的小秘密"
      emoji="🚀"
    />
    <section class="knowledge-hero">
      <div>
        <p class="eyebrow">十万个为什么</p>
        <h1>好奇心，是最棒的超能力！</h1>
        <p>卡片很短，知识很大。选一张开始探索吧。</p>
      </div>
      <span aria-hidden="true">🔭</span>
    </section>
    <div class="category-strip knowledge-categories">
      <button
        v-for="item in knowledgeCategories"
        :key="item"
        :class="{ active: category === item }"
        @click="category = item"
      >
        <strong>{{ item }}</strong
        ><span v-if="item !== '全部'">发现</span>
      </button>
    </div>
    <section class="knowledge-grid">
      <button
        v-for="fact in filtered"
        :key="fact.id"
        class="knowledge-card"
        :class="{
          learned: progress.subjects.knowledge.learned.includes(fact.id),
        }"
        @click="open(fact)"
      >
        <span class="knowledge-card__category">{{ fact.category }}</span
        ><span class="knowledge-card__emoji">{{ fact.emoji }}</span>
        <h2>{{ fact.title }}</h2>
        <p>{{ fact.fact }}</p>
        <span class="knowledge-card__more"
          ><CheckCircle2
            v-if="progress.subjects.knowledge.learned.includes(fact.id)"
          />{{
            progress.subjects.knowledge.learned.includes(fact.id)
              ? "已经发现"
              : "点开小问题"
          }}</span
        >
      </button>
    </section>
    <div
      v-if="selected"
      class="modal-backdrop"
      role="dialog"
      aria-modal="true"
      :aria-label="selected.title"
      @click.self="selected = null"
    >
      <article class="modal-card fact-modal">
        <button
          class="fact-modal__close"
          aria-label="关闭"
          @click="selected = null"
        >
          ×
        </button>
        <div class="fact-modal__emoji">{{ selected.emoji }}</div>
        <p class="eyebrow">{{ selected.category }}小发现</p>
        <h1>{{ selected.title }}</h1>
        <p class="fact-modal__fact"><Lightbulb />{{ selected.fact }}</p>
        <h2>{{ selected.question }}</h2>
        <AnswerChoices
          :answers="selected.answers"
          :correct-answer="selected.correctAnswer"
          :disabled="learned"
          @correct="complete"
        />
      </article>
    </div>
  </div>
</template>
