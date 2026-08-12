<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  Volume2,
  CheckCircle2,
  Play,
  BookOpen,
  Languages,
  Puzzle,
} from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import {
  chineseCharacters,
  finals,
  initials,
  type ChineseCharacter,
} from "@/data/chinese/characters";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";
import type { Question } from "@/types/learning";

type Tab = "learn" | "quiz" | "pinyin" | "match";
const progress = useProgressStore();
const tab = ref<Tab>("learn");
const selected = ref<ChineseCharacter>(chineseCharacters[0]);
const quiz = ref<Question[]>([]);
const questionIndex = ref(0);
const quizCorrect = ref(0);
const quizDone = ref(false);
const answered = ref(false);
const matchItem = ref<ChineseCharacter>(chineseCharacters[0]);
const matchChoices = ref<string[]>([]);
const matchRound = ref(0);
const matchDone = ref(false);
const currentQuestion = computed(() => quiz.value[questionIndex.value]);
const isLearned = computed(() =>
  progress.subjects.chinese.learned.includes(selected.value.id),
);

function speakCharacter(item = selected.value) {
  soundManager.speak(`${item.character}，${item.word}。${item.sentence}`);
}

function narrateCharacter(item = selected.value) {
  soundManager.narrate(`${item.character}，${item.word}。${item.sentence}`);
}

function learnSelected() {
  if (isLearned.value) return;
  progress.completeActivity({
    subject: "chinese",
    activityId: selected.value.id,
    correct: 1,
    total: 1,
    stars: 1,
    coins: 2,
    learnedItems: [selected.value.id],
  });
}

function shuffled<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function startQuiz() {
  const picks = shuffled(chineseCharacters).slice(0, 5);
  quiz.value = picks.map((item, index) => {
    const wrong = shuffled(
      chineseCharacters.filter((candidate) => candidate.id !== item.id),
    )
      .slice(0, 2)
      .map((candidate) => candidate.word);
    return {
      id: `hanzi-${index}`,
      prompt: "看图片，选出正确的词语",
      visual: item.emoji,
      answers: shuffled([item.word, ...wrong]),
      correctAnswer: item.word,
      speak: item.word,
    };
  });
  questionIndex.value = 0;
  quizCorrect.value = 0;
  quizDone.value = false;
  answered.value = false;
  tab.value = "quiz";
  window.setTimeout(narrateQuizQuestion, 120);
}

function narrateQuizQuestion() {
  if (!currentQuestion.value) return;
  soundManager.narrate(
    `${currentQuestion.value.prompt}。${currentQuestion.value.speak ?? ""}`,
  );
}

function nextMatch() {
  const item = shuffled(chineseCharacters)[0];
  const wrong = shuffled(
    chineseCharacters.filter((candidate) => candidate.id !== item.id),
  )
    .slice(0, 2)
    .map((candidate) => candidate.character);
  matchItem.value = item;
  matchChoices.value = shuffled([item.character, ...wrong]);
  window.setTimeout(
    () => soundManager.narrate(`哪一个汉字是${item.word}的朋友？`),
    120,
  );
}

function startMatch() {
  matchRound.value = 0;
  matchDone.value = false;
  nextMatch();
  tab.value = "match";
}

function handleMatchCorrect() {
  window.setTimeout(() => {
    if (matchRound.value >= 4) {
      matchDone.value = true;
      progress.completeActivity({
        subject: "chinese",
        activityId: "hanzi-friends",
        correct: 5,
        total: 5,
        stars: 3,
        coins: 10,
      });
      return;
    }
    matchRound.value += 1;
    nextMatch();
  }, 700);
}

function handleCorrect() {
  quizCorrect.value += 1;
  answered.value = true;
  window.setTimeout(nextQuestion, 750);
}

function nextQuestion() {
  if (questionIndex.value >= quiz.value.length - 1) {
    quizDone.value = true;
    progress.completeActivity({
      subject: "chinese",
      activityId: "picture-quiz",
      correct: quizCorrect.value,
      total: quiz.value.length,
      learnedItems: [],
    });
  } else {
    questionIndex.value += 1;
    answered.value = false;
    window.setTimeout(narrateQuizQuestion, 120);
  }
}

onMounted(narrateCharacter);
onBeforeUnmount(() => soundManager.stopSpeech());
</script>

<template>
  <div>
    <ActivityHeader
      title="语文岛"
      subtitle="听一听、看一看，和汉字交朋友"
      emoji="📚"
      :speak="selected.character"
      @speak="speakCharacter()"
    />
    <nav class="learning-tabs" aria-label="语文学习模式">
      <button :class="{ active: tab === 'learn' }" @click="tab = 'learn'">
        <BookOpen /> 汉字乐园
      </button>
      <button :class="{ active: tab === 'pinyin' }" @click="tab = 'pinyin'">
        <Languages /> 拼音乐园
      </button>
      <button :class="{ active: tab === 'quiz' }" @click="startQuiz">
        <Play /> 看图闯关
      </button>
      <button :class="{ active: tab === 'match' }" @click="startMatch">
        <Puzzle /> 汉字找朋友
      </button>
    </nav>

    <section v-if="tab === 'learn'" class="split-learning-layout">
      <div class="learning-list-panel">
        <div class="panel-title">
          <div>
            <p class="eyebrow">{{ chineseCharacters.length }} 个基础汉字</p>
            <h2>点一点，听一听</h2>
          </div>
          <span
            >{{ progress.subjects.chinese.learned.length }}/{{
              chineseCharacters.length
            }}</span
          >
        </div>
        <div class="hanzi-grid">
          <button
            v-for="item in chineseCharacters"
            :key="item.id"
            :class="{
              active: selected.id === item.id,
              learned: progress.subjects.chinese.learned.includes(item.id),
            }"
            @click="
              selected = item;
              speakCharacter(item);
            "
          >
            <span>{{ item.character }}</span
            ><small>{{ item.pinyin }}</small
            ><CheckCircle2
              v-if="progress.subjects.chinese.learned.includes(item.id)"
            />
          </button>
        </div>
      </div>
      <article class="flashcard flashcard--hanzi">
        <button
          class="flashcard__sound icon-button"
          aria-label="朗读汉字"
          @click="speakCharacter()"
        >
          <Volume2 />
        </button>
        <div class="flashcard__picture">{{ selected.emoji }}</div>
        <div class="flashcard__hanzi">{{ selected.character }}</div>
        <div class="flashcard__pinyin">{{ selected.pinyin }}</div>
        <h2>{{ selected.word }}</h2>
        <p>{{ selected.sentence }}</p>
        <button
          class="primary-button primary-button--large"
          :disabled="isLearned"
          @click="learnSelected"
        >
          <CheckCircle2 /> {{ isLearned ? "已经学会啦" : "我学会了" }}
        </button>
      </article>
    </section>

    <section v-else-if="tab === 'pinyin'" class="pinyin-world">
      <div class="pinyin-board">
        <p class="eyebrow">声母城堡</p>
        <h2>b p m f，跟着一起读</h2>
        <div class="pinyin-grid">
          <button
            v-for="item in initials"
            :key="item"
            @click="soundManager.speak(item, 'zh-CN', 0.65)"
          >
            {{ item }}<Volume2 />
          </button>
        </div>
      </div>
      <div class="pinyin-board pinyin-board--finals">
        <p class="eyebrow">韵母花园</p>
        <h2>a o e，张开小嘴巴</h2>
        <div class="pinyin-grid">
          <button
            v-for="item in finals"
            :key="item"
            @click="soundManager.speak(item, 'zh-CN', 0.65)"
          >
            {{ item }}<Volume2 />
          </button>
        </div>
      </div>
    </section>

    <section v-else-if="tab === 'match'" class="quiz-stage">
      <LevelComplete
        v-if="matchDone"
        :correct="5"
        :total="5"
        title="汉字朋友都找到啦！"
        @again="startMatch"
      />
      <template v-else>
        <div class="quiz-progress">
          <span :style="{ width: `${((matchRound + 1) / 5) * 100}%` }"></span>
        </div>
        <p class="quiz-counter">第 {{ matchRound + 1 }} / 5 题</p>
        <div class="quiz-visual">{{ matchItem.emoji }}</div>
        <h2>哪一个汉字是“{{ matchItem.word }}”的朋友？</h2>
        <button
          class="listen-again"
          @click="soundManager.speak(`哪一个汉字是${matchItem.word}的朋友？`)"
        >
          <Volume2 /> 听题目
        </button>
        <AnswerChoices
          :key="matchRound"
          :answers="matchChoices"
          :correct-answer="matchItem.character"
          @correct="handleMatchCorrect"
        />
      </template>
    </section>

    <section v-else class="quiz-stage">
      <LevelComplete
        v-if="quizDone"
        :correct="quizCorrect"
        :total="quiz.length"
        title="看图识字闯关成功！"
        @again="startQuiz"
      />
      <template v-else-if="currentQuestion">
        <div class="quiz-progress">
          <span
            :style="{ width: `${((questionIndex + 1) / quiz.length) * 100}%` }"
          ></span>
        </div>
        <p class="quiz-counter">
          第 {{ questionIndex + 1 }} / {{ quiz.length }} 题
        </p>
        <div class="quiz-visual">{{ currentQuestion.visual }}</div>
        <h2>{{ currentQuestion.prompt }}</h2>
        <button
          class="listen-again"
          @click="
            soundManager.speak(
              `${currentQuestion.prompt}。${currentQuestion.speak ?? ''}`,
            )
          "
        >
          <Volume2 /> 听题目
        </button>
        <AnswerChoices
          :answers="currentQuestion.answers"
          :correct-answer="currentQuestion.correctAnswer"
          :disabled="answered"
          @correct="handleCorrect"
        />
      </template>
    </section>
  </div>
</template>
