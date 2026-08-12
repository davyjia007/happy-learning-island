<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Volume2,
  Play,
  CheckCircle2,
  ListOrdered,
  Image,
  TextCursorInput,
} from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import { poems, type Poem } from "@/data/poems/poems";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";

type Mode = "learn" | "blank" | "order" | "scene";
const progress = useProgressStore();
const mode = ref<Mode>("learn");
const selected = ref<Poem>(poems[0]);
const orderPool = ref<string[]>([]);
const ordered = ref<string[]>([]);
const orderMessage = ref("");
const solved = ref(false);
const sceneOptions = ref<Poem[]>([]);
const isLearned = computed(() =>
  progress.subjects.poems.learned.includes(selected.value.id),
);

function speakAll() {
  soundManager.speak(
    `${selected.value.title}，${selected.value.dynasty}，${selected.value.author}。${selected.value.lines.join("")}`,
    "zh-CN",
    0.72,
  );
}
function learn() {
  if (isLearned.value) return;
  progress.completeActivity({
    subject: "poems",
    activityId: selected.value.id,
    correct: 1,
    total: 1,
    stars: 2,
    coins: 4,
    learnedItems: [selected.value.id],
  });
}
function start(modeName: Mode) {
  mode.value = modeName;
  solved.value = false;
  orderMessage.value = "";
  if (modeName === "order") {
    orderPool.value = [...selected.value.lines].sort(() => Math.random() - 0.5);
    ordered.value = [];
  }
  if (modeName === "scene") {
    const others = poems
      .filter((poem) => poem.id !== selected.value.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 2);
    sceneOptions.value = [selected.value, ...others].sort(
      () => Math.random() - 0.5,
    );
  }
}
function completeChallenge(activityId: string) {
  if (solved.value) return;
  solved.value = true;
  progress.completeActivity({
    subject: "poems",
    activityId,
    correct: 1,
    total: 1,
    stars: 2,
    coins: 5,
    learnedItems: [selected.value.id],
  });
}
function pickLine(line: string) {
  orderPool.value.splice(orderPool.value.indexOf(line), 1);
  ordered.value.push(line);
  if (!orderPool.value.length) checkOrder();
}
function undoLine(line: string) {
  ordered.value.splice(ordered.value.indexOf(line), 1);
  orderPool.value.push(line);
  orderMessage.value = "";
}
function checkOrder() {
  if (
    ordered.value.every((line, index) => line === selected.value.lines[index])
  ) {
    orderMessage.value = "诗句排好队啦，真厉害！";
    completeChallenge("poem-order");
  } else {
    orderMessage.value = "差一点点！点一下诗句放回去，再排一次吧。";
    soundManager.play("retry");
  }
}
function chooseScene(poem: Poem) {
  if (poem.id === selected.value.id) completeChallenge("scene-guess");
  else {
    progress.notify("再看看画面里的小线索～", "🔍");
    soundManager.play("retry");
  }
}
</script>

<template>
  <div>
    <ActivityHeader
      title="诗词岛"
      subtitle="在画面、声音和游戏里遇见古诗"
      emoji="🏮"
      :speak="selected.title"
      @speak="speakAll"
    />
    <nav class="learning-tabs poem-tabs" aria-label="古诗学习模式">
      <button :class="{ active: mode === 'learn' }" @click="mode = 'learn'">
        <Play /> 场景朗读
      </button>
      <button :class="{ active: mode === 'blank' }" @click="start('blank')">
        <TextCursorInput /> 古诗填空
      </button>
      <button :class="{ active: mode === 'order' }" @click="start('order')">
        <ListOrdered /> 诗句排序
      </button>
      <button :class="{ active: mode === 'scene' }" @click="start('scene')">
        <Image /> 看图猜诗
      </button>
    </nav>
    <div class="poem-selector" aria-label="选择古诗">
      <button
        v-for="poem in poems"
        :key="poem.id"
        :class="{ active: selected.id === poem.id }"
        @click="
          selected = poem;
          start(mode);
        "
      >
        <span>{{ poem.scene.split(" ")[0] }}</span
        ><strong>{{ poem.title }}</strong
        ><small>{{ poem.author }}</small>
      </button>
    </div>

    <section v-if="mode === 'learn'" class="poem-stage">
      <div class="poem-scene">
        <div class="poem-scene__sky"></div>
        <div class="poem-scene__emoji">{{ selected.scene }}</div>
        <p>{{ selected.note }}</p>
      </div>
      <article class="poem-paper">
        <p class="eyebrow">{{ selected.dynasty }} · {{ selected.author }}</p>
        <h1>《{{ selected.title }}》</h1>
        <div class="poem-lines">
          <button
            v-for="line in selected.lines"
            :key="line"
            @click="soundManager.speak(line, 'zh-CN', 0.72)"
          >
            {{ line }}<Volume2 />
          </button>
        </div>
        <div class="poem-actions">
          <button class="secondary-button" @click="speakAll">
            <Volume2 /> 自动朗读</button
          ><button class="primary-button" :disabled="isLearned" @click="learn">
            <CheckCircle2 /> {{ isLearned ? "已经学会" : "学完这首诗" }}
          </button>
        </div>
      </article>
    </section>

    <section v-else-if="mode === 'blank'" class="poem-game-card">
      <div class="poem-game-card__scene">{{ selected.scene }}</div>
      <p class="eyebrow">古诗填空 · {{ selected.title }}</p>
      <h1>{{ selected.blank.prompt }}</h1>
      <AnswerChoices
        :answers="selected.blank.options"
        :correct-answer="selected.blank.answer"
        :disabled="solved"
        @correct="completeChallenge('poem-blank')"
      />
    </section>

    <section v-else-if="mode === 'order'" class="poem-game-card">
      <p class="eyebrow">诗句排序 · {{ selected.title }}</p>
      <h1>点一点，让诗句排好队</h1>
      <div class="ordered-lines">
        <button
          v-for="(line, index) in ordered"
          :key="line"
          @click="undoLine(line)"
        >
          <span>{{ index + 1 }}</span
          >{{ line }}
        </button>
        <div v-for="slot in 4 - ordered.length" :key="slot" class="empty-line">
          第 {{ ordered.length + slot }} 句
        </div>
      </div>
      <div class="line-pool">
        <button v-for="line in orderPool" :key="line" @click="pickLine(line)">
          {{ line }}
        </button>
      </div>
      <p class="order-message" role="status">{{ orderMessage }}</p>
    </section>

    <section v-else class="poem-game-card scene-guess">
      <p class="eyebrow">看图猜诗</p>
      <div class="scene-guess__picture">{{ selected.scene }}</div>
      <h1>这个场景是哪一首诗？</h1>
      <div class="scene-options">
        <button
          v-for="poem in sceneOptions"
          :key="poem.id"
          :disabled="solved"
          @click="chooseScene(poem)"
        >
          <strong>《{{ poem.title }}》</strong
          ><span>{{ poem.dynasty }} · {{ poem.author }}</span>
        </button>
      </div>
      <p v-if="solved" class="kind-feedback kind-feedback--good">
        太棒啦！你找到了画面里的诗！
      </p>
    </section>
  </div>
</template>
