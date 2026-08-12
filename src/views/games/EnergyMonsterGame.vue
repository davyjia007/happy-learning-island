<script setup lang="ts">
import { computed, ref } from "vue";
import { Sparkles, Volume2 } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import { generateAdventureQuestion } from "@/utils/adventureQuestions";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";

const monsters = [
  { name: "果冻捣蛋怪", emoji: "👾", maxHp: 2, color: "#8b7bff" },
  { name: "乌云呼呼怪", emoji: "🌪️", maxHp: 3, color: "#57b9e9" },
  { name: "瞌睡小龙王", emoji: "🐲", maxHp: 4, color: "#ff7e73" },
];

const progress = useProgressStore();
const started = ref(false);
const done = ref(false);
const monsterIndex = ref(0);
const hp = ref(monsters[0].maxHp);
const energy = ref(0);
const coins = ref(0);
const correct = ref(0);
const charged = ref(false);
const attacking = ref(false);
const guide = ref("答对问题，收集彩虹能量！");
const question = ref(generateAdventureQuestion("math"));
const monster = computed(() => monsters[monsterIndex.value]);
const hpPercent = computed(() => (hp.value / monster.value.maxHp) * 100);
const totalHits = monsters.reduce((sum, item) => sum + item.maxHp, 0);

async function start() {
  started.value = true;
  await soundManager.unlock();
  await soundManager.play("level");
  soundManager.speak("彩虹能量勇士出发！答对问题，点一下能量球，赶走捣蛋怪！");
  window.setTimeout(speakQuestion, 1200);
}

function speakQuestion() {
  soundManager.speak(question.value.speak ?? question.value.prompt);
}

function charge() {
  correct.value += 1;
  energy.value += 1;
  charged.value = true;
  guide.value = "能量满啦！快点彩虹球发射！";
}

function retry() {
  guide.value = question.value.explanation ?? "看看图片，再试一次。";
}

async function attack() {
  if (!charged.value || attacking.value) return;
  attacking.value = true;
  charged.value = false;
  guide.value = "彩虹能量——发射！";
  await soundManager.play("level");
  hp.value -= 1;
  coins.value += 3;

  window.setTimeout(() => {
    if (hp.value <= 0) {
      void soundManager.play("chest");
      if (monsterIndex.value === monsters.length - 1) {
        done.value = true;
        progress.completeActivity({
          subject: "games",
          activityId: "energy-monsters",
          correct: correct.value,
          total: totalHits,
          stars: 5,
          coins: 30,
        });
        soundManager.speak("三只捣蛋怪都变成了好朋友！彩虹勇士通关啦！");
        return;
      }
      monsterIndex.value += 1;
      hp.value = monster.value.maxHp;
      guide.value = `${monster.value.name}出现啦，继续收集能量！`;
    } else {
      guide.value = `${monster.value.name}还剩一点点能量，再来一题！`;
    }
    question.value = generateAdventureQuestion();
    attacking.value = false;
    window.setTimeout(speakQuestion, 350);
  }, 650);
}

function reset() {
  started.value = false;
  done.value = false;
  monsterIndex.value = 0;
  hp.value = monsters[0].maxHp;
  energy.value = 0;
  coins.value = 0;
  correct.value = 0;
  charged.value = false;
  attacking.value = false;
  guide.value = "答对问题，收集彩虹能量！";
  question.value = generateAdventureQuestion("math");
}
</script>

<template>
  <div>
    <ActivityHeader
      title="彩虹能量勇士"
      subtitle="边学边蓄力，帮助怪兽找回笑脸"
      emoji="⚡"
    />

    <section v-if="!started" class="story-start story-start--energy">
      <div class="story-start__scene" aria-hidden="true">
        <span>🦸</span><span>🌈</span><span>👾</span>
      </div>
      <p class="eyebrow">原创学习冒险</p>
      <h1>捣蛋怪偷走了彩虹颜色！</h1>
      <p>
        完成数数、汉字和英语小题，获得能量球。每答对一题，就能释放一次彩虹魔法。
      </p>
      <ul class="story-rules">
        <li>✅ 答对：获得 1 格能量</li>
        <li>⚡ 点能量球：击退怪兽</li>
        <li>💛 答错不掉血，可以一直试</li>
      </ul>
      <button class="primary-button primary-button--large" @click="start">
        <Sparkles /> 我来守护彩虹！
      </button>
    </section>

    <LevelComplete
      v-else-if="done"
      :correct="correct"
      :total="totalHits"
      title="彩虹岛恢复颜色啦！"
      @again="reset"
    />

    <section
      v-else
      class="battle-stage"
      :style="{ '--monster-color': monster.color }"
    >
      <div class="battle-hud">
        <span>⚡ 能量 {{ energy }}</span>
        <strong>第 {{ monsterIndex + 1 }}/{{ monsters.length }} 只怪兽</strong>
        <span>🪙 {{ coins }}</span>
      </div>
      <div class="battle-scene">
        <div class="battle-hero" :class="{ attacking }">
          <span>🦸</span><small>彩虹勇士</small>
        </div>
        <button
          class="energy-orb"
          :class="{ 'energy-orb--ready': charged }"
          :disabled="!charged"
          aria-label="释放彩虹能量"
          @click="attack"
        >
          <Sparkles />
          <span>{{ charged ? "点我发射" : "等待能量" }}</span>
        </button>
        <div class="battle-monster" :class="{ hit: attacking }">
          <span>{{ monster.emoji }}</span
          ><strong>{{ monster.name }}</strong>
          <div class="monster-health">
            <i :style="{ width: `${hpPercent}%` }"></i>
          </div>
          <small>笑脸能量 {{ hp }}/{{ monster.maxHp }}</small>
        </div>
      </div>
      <div class="battle-guide">
        <span>🧚</span>
        <p>{{ guide }}</p>
      </div>
      <article class="battle-question">
        <div class="battle-question__label">{{ question.subjectLabel }}</div>
        <div class="battle-question__visual">{{ question.visual }}</div>
        <h2>{{ question.prompt }}</h2>
        <button class="listen-again" @click="speakQuestion">
          <Volume2 /> 听题目
        </button>
        <p v-if="charged" class="charged-message">
          ⚡ 已获得能量，请点击上面的彩虹球！
        </p>
        <AnswerChoices
          :key="question.id"
          :answers="question.answers"
          :correct-answer="question.correctAnswer"
          :disabled="charged"
          @correct="charge"
          @retry="retry"
        />
      </article>
    </section>
  </div>
</template>
