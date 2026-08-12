<script setup lang="ts">
import { computed, ref } from "vue";
import { Play, Volume2 } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import { generateAdventureQuestion } from "@/utils/adventureQuestions";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";

const visitors = [
  { name: "灰灰瞌睡虫", emoji: "🦠", hp: 3 },
  { name: "贪吃云朵怪", emoji: "☁️", hp: 3 },
];

const progress = useProgressStore();
const started = ref(false);
const done = ref(false);
const phase = ref<"collect" | "question" | "shoot">("collect");
const wave = ref(0);
const hp = ref(visitors[0].hp);
const sunshine = ref(0);
const correct = ref(0);
const guide = ref("先点一个飘落的小太阳吧！");
const question = ref(generateAdventureQuestion("math"));
const visitor = computed(() => visitors[wave.value]);
const hpPercent = computed(() => (hp.value / visitor.value.hp) * 100);
const total = visitors.reduce((sum, item) => sum + item.hp, 0);

async function start() {
  started.value = true;
  await soundManager.unlock();
  await soundManager.play("chest");
  soundManager.speak("欢迎来到向日葵花园！先点一个小太阳，再完成学习魔法吧！");
}

async function collectSun() {
  if (phase.value !== "collect") return;
  sunshine.value += 1;
  phase.value = "question";
  guide.value = "阳光收集成功！完成小题，让向日葵发射星星。";
  question.value = generateAdventureQuestion();
  await soundManager.play("coin");
  window.setTimeout(narrateQuestion, 250);
}

function speakQuestion() {
  soundManager.speak(question.value.speak ?? question.value.prompt);
}

function narrateQuestion() {
  soundManager.narrate(question.value.speak ?? question.value.prompt);
}

function retry() {
  guide.value = question.value.explanation ?? "看着图片慢慢想，我们不着急。";
}

async function shoot() {
  correct.value += 1;
  phase.value = "shoot";
  guide.value = "向日葵星星炮，发射！";
  await soundManager.play("level");
  hp.value -= 1;

  window.setTimeout(() => {
    if (hp.value <= 0) {
      if (wave.value === visitors.length - 1) {
        done.value = true;
        progress.completeActivity({
          subject: "games",
          activityId: "sun-garden",
          correct: correct.value,
          total,
          stars: 5,
          coins: 28,
        });
        void soundManager.play("chest");
        soundManager.speak("花园开满了笑脸花！向日葵守护队胜利啦！");
        return;
      }
      wave.value += 1;
      hp.value = visitor.value.hp;
      guide.value = `${visitor.value.name}来了，收集新的阳光吧！`;
    } else {
      guide.value = "守护成功！再收集一个小太阳吧。";
    }
    phase.value = "collect";
  }, 900);
}

function reset() {
  started.value = false;
  done.value = false;
  phase.value = "collect";
  wave.value = 0;
  hp.value = visitors[0].hp;
  sunshine.value = 0;
  correct.value = 0;
  guide.value = "先点一个飘落的小太阳吧！";
  question.value = generateAdventureQuestion("math");
}
</script>

<template>
  <div>
    <ActivityHeader
      title="向日葵花园守护战"
      subtitle="收集阳光，用知识星星赶走瞌睡怪"
      emoji="🌻"
    />

    <section v-if="!started" class="story-start story-start--garden">
      <div class="story-start__scene" aria-hidden="true">
        <span>🌻</span><span>☀️</span><span>🦠</span>
      </div>
      <p class="eyebrow">原创花园防守游戏</p>
      <h1>帮助向日葵守护笑脸花园</h1>
      <p>
        先点击飘落的阳光，再完成一个幼儿园小问题。答对后，向日葵会发射知识星星。
      </p>
      <ul class="story-rules">
        <li>☀️ 第一步：点阳光</li>
        <li>🧠 第二步：完成数数、识字或英语</li>
        <li>🌟 第三步：看向日葵发射星星</li>
      </ul>
      <button class="primary-button primary-button--large" @click="start">
        <Play fill="currentColor" /> 加入守护队
      </button>
    </section>

    <LevelComplete
      v-else-if="done"
      :correct="correct"
      :total="total"
      title="笑脸花园保住啦！"
      @again="reset"
    />

    <section v-else class="garden-game">
      <div class="garden-hud">
        <span>☀️ 收集 {{ sunshine }}</span>
        <strong>第 {{ wave + 1 }}/{{ visitors.length }} 波</strong>
        <span>🌻 守护队</span>
      </div>
      <div class="garden-scene">
        <div class="sunflower-team" :class="{ shooting: phase === 'shoot' }">
          <span>🌻</span><span>🌻</span><span>🌻</span>
        </div>
        <div v-if="phase === 'shoot'" class="knowledge-star" aria-hidden="true">
          ⭐
        </div>
        <div class="garden-visitor" :class="{ hit: phase === 'shoot' }">
          <span>{{ visitor.emoji }}</span
          ><strong>{{ visitor.name }}</strong>
          <div class="monster-health">
            <i :style="{ width: `${hpPercent}%` }"></i>
          </div>
        </div>
        <template v-if="phase === 'collect'">
          <button
            v-for="index in 3"
            :key="index"
            class="sun-bubble"
            :class="`sun-bubble--${index}`"
            aria-label="收集阳光"
            @click="collectSun"
          >
            ☀️<small>点我</small>
          </button>
        </template>
        <div class="garden-ground">🌷 🌱 🌼 🌱 🌷 🌱 🌼</div>
      </div>

      <div class="battle-guide battle-guide--garden">
        <span>🦋</span>
        <p>{{ guide }}</p>
      </div>

      <article
        v-if="phase === 'question'"
        class="battle-question garden-question"
      >
        <div class="battle-question__label">{{ question.subjectLabel }}</div>
        <div class="battle-question__visual">{{ question.visual }}</div>
        <h2>{{ question.prompt }}</h2>
        <button class="listen-again" @click="speakQuestion">
          <Volume2 /> 听题目
        </button>
        <AnswerChoices
          :key="question.id"
          :answers="question.answers"
          :correct-answer="question.correctAnswer"
          @correct="shoot"
          @retry="retry"
        />
      </article>
      <div v-else-if="phase === 'collect'" class="collect-callout">
        ☀️ 点任意一个小太阳开始本回合
      </div>
      <div v-else class="collect-callout collect-callout--shoot">
        🌟 知识星星正在飞向捣蛋怪！
      </div>
    </section>
  </div>
</template>
