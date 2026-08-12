<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { Volume2, CheckCircle2, Play, BookOpen, CaseUpper } from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import LevelComplete from "@/ui/LevelComplete.vue";
import {
  categoryNames,
  englishCategories,
  englishWords,
  type EnglishCategory,
  type EnglishWord,
} from "@/data/english/words";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";
import type { Question } from "@/types/learning";

type Tab = "words" | "abc" | "quiz";
const progress = useProgressStore();
const tab = ref<Tab>("words");
const category = ref<EnglishCategory>("Animals");
const selected = ref<EnglishWord>(englishWords[0]);
const quiz = ref<Question[]>([]);
const index = ref(0);
const correct = ref(0);
const done = ref(false);
const answered = ref(false);
const wordsInCategory = computed(() =>
  englishWords.filter((word) => word.category === category.value),
);
const current = computed(() => quiz.value[index.value]);
const isLearned = computed(() =>
  progress.subjects.english.learned.includes(selected.value.id),
);
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

function speak(word = selected.value.word) {
  soundManager.speak(word, "en-US", 0.78);
}
function narrateCurrentWord() {
  soundManager.narrate(
    `${selected.value.word}. ${selected.value.word}.`,
    "en-US",
    0.72,
  );
}
function selectCategory(value: EnglishCategory) {
  category.value = value;
  selected.value =
    englishWords.find((word) => word.category === value) ?? englishWords[0];
  narrateCurrentWord();
}
function learn() {
  if (isLearned.value) return;
  progress.completeActivity({
    subject: "english",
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
  const picks = shuffled(englishWords).slice(0, 6);
  quiz.value = picks.map((word, position) => ({
    id: `english-${position}`,
    prompt: "看图片，选出正确的英文单词",
    visual: word.emoji,
    answers: shuffled([
      word.word,
      ...shuffled(englishWords.filter((item) => item.id !== word.id))
        .slice(0, 2)
        .map((item) => item.word),
    ]),
    correctAnswer: word.word,
    speak: word.word,
  }));
  index.value = 0;
  correct.value = 0;
  done.value = false;
  answered.value = false;
  tab.value = "quiz";
  window.setTimeout(narrateQuizQuestion, 120);
}
function narrateQuizQuestion() {
  if (!current.value) return;
  soundManager.narrate(
    String(current.value.speak ?? current.value.correctAnswer),
    "en-US",
    0.72,
  );
}
function handleCorrect() {
  correct.value += 1;
  answered.value = true;
  soundManager.speak(String(current.value.correctAnswer), "en-US");
  window.setTimeout(next, 750);
}
function next() {
  if (index.value === quiz.value.length - 1) {
    done.value = true;
    progress.completeActivity({
      subject: "english",
      activityId: "picture-words",
      correct: correct.value,
      total: quiz.value.length,
    });
  } else {
    index.value += 1;
    answered.value = false;
    window.setTimeout(narrateQuizQuestion, 120);
  }
}

onMounted(narrateCurrentWord);
onBeforeUnmount(() => soundManager.stopSpeech());
</script>

<template>
  <div>
    <ActivityHeader
      title="英语岛"
      subtitle="Picture + Word + Sound，一起开口说"
      emoji="🔤"
      :speak="selected.word"
      @speak="speak()"
    />
    <nav class="learning-tabs" aria-label="英语学习模式">
      <button :class="{ active: tab === 'words' }" @click="tab = 'words'">
        <BookOpen /> 单词乐园
      </button>
      <button :class="{ active: tab === 'abc' }" @click="tab = 'abc'">
        <CaseUpper /> ABC 城堡
      </button>
      <button :class="{ active: tab === 'quiz' }" @click="startQuiz">
        <Play /> 单词闯关
      </button>
    </nav>

    <template v-if="tab === 'words'">
      <div class="category-strip">
        <button
          v-for="item in englishCategories"
          :key="item"
          :class="{ active: category === item }"
          @click="selectCategory(item)"
        >
          <strong>{{ item }}</strong
          ><span>{{ categoryNames[item] }}</span>
        </button>
      </div>
      <section class="split-learning-layout english-layout">
        <div class="learning-list-panel">
          <div class="panel-title">
            <div>
              <p class="eyebrow">
                {{ categoryNames[category] }} · {{ category }}
              </p>
              <h2>点卡片听发音</h2>
            </div>
            <span
              >{{ progress.subjects.english.learned.length }}/{{
                englishWords.length
              }}</span
            >
          </div>
          <div class="word-grid">
            <button
              v-for="word in wordsInCategory"
              :key="word.id"
              :class="{
                active: selected.id === word.id,
                learned: progress.subjects.english.learned.includes(word.id),
              }"
              @click="
                selected = word;
                speak(word.word);
              "
            >
              <span class="word-grid__emoji">{{ word.emoji }}</span
              ><strong>{{ word.word }}</strong
              ><small>{{ word.meaning }}</small
              ><CheckCircle2
                v-if="progress.subjects.english.learned.includes(word.id)"
              />
            </button>
          </div>
        </div>
        <article class="flashcard flashcard--english">
          <button
            class="flashcard__sound icon-button"
            aria-label="朗读单词"
            @click="speak()"
          >
            <Volume2 />
          </button>
          <div class="flashcard__picture flashcard__picture--english">
            {{ selected.emoji }}
          </div>
          <div class="english-word">{{ selected.word }}</div>
          <div class="english-meaning">{{ selected.meaning }}</div>
          <button class="sound-word-button" @click="speak()">
            <Volume2 /> {{ selected.word }}
          </button>
          <button
            class="primary-button primary-button--large"
            :disabled="isLearned"
            @click="learn"
          >
            <CheckCircle2 /> {{ isLearned ? "已经学会啦" : "我学会了" }}
          </button>
        </article>
      </section>
    </template>

    <section v-else-if="tab === 'abc'" class="alphabet-castle">
      <div class="alphabet-castle__hero">
        <span>🏰</span>
        <div>
          <p class="eyebrow">ABC 学习</p>
          <h1>大小写字母找朋友</h1>
          <p>点击字母，听听它怎么读。</p>
        </div>
      </div>
      <div class="alphabet-grid">
        <button
          v-for="letter in alphabet"
          :key="letter"
          @click="soundManager.speak(letter, 'en-US', 0.65)"
        >
          <strong>{{ letter }}</strong
          ><span>{{ letter.toLowerCase() }}</span
          ><Volume2 />
        </button>
      </div>
    </section>

    <section v-else class="quiz-stage">
      <LevelComplete
        v-if="done"
        :correct="correct"
        :total="quiz.length"
        title="English Star!"
        @again="startQuiz"
      />
      <template v-else-if="current">
        <div class="quiz-progress">
          <span
            :style="{ width: `${((index + 1) / quiz.length) * 100}%` }"
          ></span>
        </div>
        <p class="quiz-counter">第 {{ index + 1 }} / {{ quiz.length }} 题</p>
        <div class="quiz-visual">{{ current.visual }}</div>
        <h2>{{ current.prompt }}</h2>
        <button
          class="listen-again"
          @click="speak(String(current.correctAnswer))"
        >
          <Volume2 /> 听一听
        </button>
        <AnswerChoices
          :answers="current.answers"
          :correct-answer="current.correctAnswer"
          :disabled="answered"
          @correct="handleCorrect"
        />
      </template>
    </section>
  </div>
</template>
