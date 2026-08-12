<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  CheckCircle2,
  Hand,
  Image,
  ListOrdered,
  Play,
  RotateCcw,
  Sparkles,
  TextCursorInput,
  Volume2,
} from "@lucide/vue";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import AnswerChoices from "@/ui/AnswerChoices.vue";
import { poems, type Poem } from "@/data/poems/poems";
import { soundManager } from "@/services/sound";
import { useProgressStore } from "@/stores/progress";

type Mode = "learn" | "repeat" | "rhythm" | "blank" | "order" | "scene";

const progress = useProgressStore();
const mode = ref<Mode>("learn");
const selected = ref<Poem>(poems[0]);
const orderPool = ref<string[]>([]);
const ordered = ref<string[]>([]);
const orderMessage = ref("");
const solved = ref(false);
const sceneOptions = ref<Poem[]>([]);
const repeatLineIndex = ref(0);
const repeatDone = ref(false);
const rhythmBeat = ref(0);
const rhythmDone = ref(false);

const isLearned = computed(() =>
  progress.subjects.poems.learned.includes(selected.value.id),
);
const focusWords = computed(
  () =>
    selected.value.keywords ?? [
      selected.value.lines[0].replace(/[，。]/g, ""),
      selected.value.lines[3].replace(/[，。]/g, ""),
    ],
);
const currentRepeatLine = computed(
  () => selected.value.lines[repeatLineIndex.value],
);
const rhythmLineIndex = computed(() =>
  Math.min(Math.floor(rhythmBeat.value / 2), selected.value.lines.length - 1),
);

function poemSpeech() {
  return `${selected.value.title}，${selected.value.dynasty}，${selected.value.author}。${selected.value.lines.join("")}`;
}

function speakAll(automatic = false) {
  const text = poemSpeech();
  if (automatic) soundManager.narrate(text, "zh-CN", 0.68);
  else soundManager.speak(text, "zh-CN", 0.68);
}

function playLine(index: number, automatic = false) {
  const line = selected.value.lines[index];
  if (!line) return;
  if (automatic) soundManager.narrate(line, "zh-CN", 0.65);
  else soundManager.speak(line, "zh-CN", 0.65);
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
  soundManager.stopSpeech();
  mode.value = modeName;
  solved.value = false;
  orderMessage.value = "";
  repeatLineIndex.value = 0;
  repeatDone.value = false;
  rhythmBeat.value = 0;
  rhythmDone.value = false;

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

  window.setTimeout(() => {
    if (modeName === "learn") speakAll(true);
    if (modeName === "repeat") playLine(0, true);
    if (modeName === "rhythm") {
      soundManager.narrate(
        "跟着诗句拍节奏。每一句拍两下。准备，一、二。",
        "zh-CN",
        0.72,
      );
      window.setTimeout(() => playLine(0, true), 1450);
    }
    if (modeName === "blank") {
      soundManager.narrate(`古诗填空。${selected.value.blank.prompt}`);
    }
    if (modeName === "order") {
      soundManager.narrate("点一点，让四句诗按照正确顺序排好队。");
    }
    if (modeName === "scene") {
      soundManager.narrate(`看看画面，这个场景是哪一首诗？`);
    }
  }, 100);
}

function selectPoem(poem: Poem) {
  selected.value = poem;
  start(mode.value);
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

function completeRepeatLine() {
  if (repeatDone.value) return;
  void soundManager.play("correct");
  if (repeatLineIndex.value >= selected.value.lines.length - 1) {
    repeatDone.value = true;
    completeChallenge(`poem-repeat-${selected.value.id}`);
    soundManager.speak("四句都跟读完成啦！现在把整首诗连起来听一遍。");
    window.setTimeout(() => speakAll(true), 1500);
    return;
  }
  repeatLineIndex.value += 1;
  window.setTimeout(() => playLine(repeatLineIndex.value, true), 300);
}

function resetRepeat() {
  repeatLineIndex.value = 0;
  repeatDone.value = false;
  solved.value = false;
  playLine(0);
}

function tapRhythm() {
  if (rhythmDone.value) return;
  rhythmBeat.value += 1;
  void soundManager.play("tap");

  if (rhythmBeat.value >= selected.value.lines.length * 2) {
    rhythmDone.value = true;
    completeChallenge(`poem-rhythm-${selected.value.id}`);
    soundManager.speak("节奏全拍对啦！你听见每句诗的停顿了。", "zh-CN", 0.72);
    return;
  }

  if (rhythmBeat.value % 2 === 0) {
    window.setTimeout(() => playLine(rhythmLineIndex.value, true), 180);
  }
}

function resetRhythm() {
  rhythmBeat.value = 0;
  rhythmDone.value = false;
  solved.value = false;
  playLine(0);
}

function pickLine(line: string) {
  orderPool.value.splice(orderPool.value.indexOf(line), 1);
  ordered.value.push(line);
  soundManager.speak(line, "zh-CN", 0.68);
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
    completeChallenge(`poem-order-${selected.value.id}`);
    window.setTimeout(() => speakAll(true), 500);
  } else {
    orderMessage.value = "差一点点！点一下诗句放回去，再排一次吧。";
    void soundManager.play("retry");
    soundManager.speak(orderMessage.value);
  }
}

function chooseScene(poem: Poem) {
  if (poem.id === selected.value.id) {
    completeChallenge(`scene-guess-${selected.value.id}`);
    soundManager.speak(`找对啦，这是${selected.value.title}。`);
  } else {
    progress.notify("再看看画面里的小线索～", "🔍");
    void soundManager.play("retry");
    soundManager.speak("再看看画面里的季节、动物和景物线索。");
  }
}

onMounted(() => {
  window.setTimeout(() => speakAll(true), 180);
});
onBeforeUnmount(() => soundManager.stopSpeech());
</script>

<template>
  <div>
    <ActivityHeader
      title="诗词岛"
      :subtitle="`${poems.length} 首启蒙古诗 · 听读、跟读、节奏和理解`"
      emoji="🏮"
      :speak="selected.title"
      @speak="speakAll()"
    />

    <section class="poem-learning-path">
      <div>
        <p class="eyebrow"><Sparkles /> 古诗六步学习法</p>
        <h1>先听懂，再读出节奏</h1>
        <p>
          一首诗不只背答案：听完整朗诵、逐句跟读、拍节奏、理解词语，再完成两个小游戏。
        </p>
      </div>
      <div class="poem-learning-path__steps">
        <span>1 听</span><span>2 跟</span><span>3 拍</span><span>4 想</span
        ><span>5 排</span><span>6 用</span>
      </div>
    </section>

    <nav class="learning-tabs poem-tabs" aria-label="古诗学习模式">
      <button :class="{ active: mode === 'learn' }" @click="start('learn')">
        <Volume2 /> 场景朗读
      </button>
      <button :class="{ active: mode === 'repeat' }" @click="start('repeat')">
        <Play /> 逐句跟读
      </button>
      <button :class="{ active: mode === 'rhythm' }" @click="start('rhythm')">
        <Hand /> 节奏拍拍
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
        @click="selectPoem(poem)"
      >
        <span>{{ poem.scene.split(" ")[0] }}</span
        ><strong>{{ poem.title }}</strong
        ><small>{{ poem.author }}</small>
      </button>
    </div>

    <section v-if="mode === 'learn'" class="poem-stage poem-stage--rich">
      <div class="poem-scene">
        <div class="poem-scene__sky"></div>
        <div class="poem-scene__emoji">{{ selected.scene }}</div>
        <div class="poem-scene__story">
          <span>诗里发生了什么？</span>
          <p>{{ selected.note }}</p>
        </div>
      </div>
      <article class="poem-paper">
        <p class="eyebrow">{{ selected.dynasty }} · {{ selected.author }}</p>
        <h1>《{{ selected.title }}》</h1>
        <div class="poem-lines">
          <button
            v-for="(line, lineIndex) in selected.lines"
            :key="line"
            @click="playLine(lineIndex)"
          >
            {{ line }}<Volume2 />
          </button>
        </div>
        <div class="poem-discovery">
          <div>
            <span>词语小宝藏</span>
            <div class="poem-keywords">
              <button
                v-for="word in focusWords"
                :key="word"
                @click="soundManager.speak(word, 'zh-CN', 0.65)"
              >
                {{ word }} <Volume2 />
              </button>
            </div>
          </div>
          <p><Sparkles /> {{ selected.wonder ?? selected.note }}</p>
        </div>
        <div class="poem-actions">
          <button class="secondary-button" @click="speakAll()">
            <Volume2 /> 完整朗诵
          </button>
          <button class="primary-button" :disabled="isLearned" @click="learn">
            <CheckCircle2 /> {{ isLearned ? "已经学会" : "学完这首诗" }}
          </button>
        </div>
      </article>
    </section>

    <section v-else-if="mode === 'repeat'" class="poem-interaction-card">
      <div class="poem-interaction-card__scene">{{ selected.scene }}</div>
      <p class="eyebrow">逐句跟读 · {{ selected.title }}</p>
      <h1 v-if="!repeatDone">先听 Lumi 读，再大声跟着读</h1>
      <h1 v-else>四句都读完啦！</h1>
      <div class="repeat-progress" aria-label="跟读进度">
        <span
          v-for="(_, index) in selected.lines"
          :key="index"
          :class="{
            done: index < repeatLineIndex || repeatDone,
            active: index === repeatLineIndex && !repeatDone,
          }"
          >{{ index + 1 }}</span
        >
      </div>
      <button class="repeat-line" @click="playLine(repeatLineIndex)">
        <Volume2 /> {{ currentRepeatLine }}
      </button>
      <p>听清楚停顿后，大声读一遍。读好就点下面的按钮。</p>
      <button
        v-if="!repeatDone"
        class="primary-button primary-button--large"
        @click="completeRepeatLine"
      >
        <CheckCircle2 /> 我跟读完成了
      </button>
      <button v-else class="secondary-button" @click="resetRepeat">
        <RotateCcw /> 再跟读一次
      </button>
    </section>

    <section
      v-else-if="mode === 'rhythm'"
      class="poem-interaction-card rhythm-game"
    >
      <p class="eyebrow">节奏拍拍 · 每句两拍</p>
      <h1>{{ rhythmDone ? "节奏全部点亮啦！" : "跟着朗诵拍一拍" }}</h1>
      <div class="rhythm-line">
        {{ selected.lines[rhythmLineIndex] }}
        <button @click="playLine(rhythmLineIndex)"><Volume2 /> 再听</button>
      </div>
      <div class="rhythm-track" aria-label="诗歌节奏进度">
        <span
          v-for="beat in selected.lines.length * 2"
          :key="beat"
          :class="{ lit: beat <= rhythmBeat }"
        >
          {{ beat % 2 === 0 ? "停" : "读" }}
        </span>
      </div>
      <button
        v-if="!rhythmDone"
        class="rhythm-pad"
        aria-label="拍一下节奏"
        @click="tapRhythm"
      >
        <Hand />
        <strong>拍一下</strong>
        <small>{{ rhythmBeat }}/{{ selected.lines.length * 2 }} 拍</small>
      </button>
      <button v-else class="secondary-button" @click="resetRhythm">
        <RotateCcw /> 再拍一次
      </button>
    </section>

    <section v-else-if="mode === 'blank'" class="poem-game-card">
      <div class="poem-game-card__scene">{{ selected.scene }}</div>
      <p class="eyebrow">古诗填空 · {{ selected.title }}</p>
      <h1>{{ selected.blank.prompt }}</h1>
      <button
        class="listen-again"
        @click="soundManager.speak(selected.blank.prompt)"
      >
        <Volume2 /> 听题目
      </button>
      <AnswerChoices
        :answers="selected.blank.options"
        :correct-answer="selected.blank.answer"
        :disabled="solved"
        @correct="completeChallenge(`poem-blank-${selected.id}`)"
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
