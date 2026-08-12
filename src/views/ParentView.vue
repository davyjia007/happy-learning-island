<script setup lang="ts">
import { computed, ref } from "vue";
import {
  ShieldCheck,
  Clock3,
  Volume2,
  Gauge,
  Trash2,
  LockKeyhole,
  ArrowLeft,
  TrendingUp,
  BookOpen,
} from "@lucide/vue";
import { useRouter } from "vue-router";
import ActivityHeader from "@/ui/ActivityHeader.vue";
import { useProgressStore } from "@/stores/progress";

const router = useRouter();
const progress = useProgressStore();
const allowed = ref(false);
const answer = ref("");
const gateMessage = ref("");
const confirmReset = ref(false);
const recentSevenDays = computed(() => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 6);
  const cutoffKey = cutoff.toLocaleDateString("sv-SE");
  return progress.studyDays.filter((day) => day >= cutoffKey).length;
});
const subjectCards = computed(() => [
  { id: "chinese" as const, label: "语文", emoji: "📚", color: "#ff8a7a" },
  { id: "math" as const, label: "数学", emoji: "🔢", color: "#58b8ff" },
  { id: "english" as const, label: "英语", emoji: "🔤", color: "#8b7bff" },
  { id: "poems" as const, label: "古诗", emoji: "🏮", color: "#ffb94e" },
]);
function checkGate() {
  if (Number(answer.value) === 25) {
    allowed.value = true;
    gateMessage.value = "";
  } else {
    gateMessage.value = "答案不对，请让爸爸妈妈再算一算。";
    answer.value = "";
  }
}
function resetData() {
  if (!confirmReset.value) {
    confirmReset.value = true;
    return;
  }
  progress.resetAll();
  confirmReset.value = false;
}
function starsFor(correct: number, attempts: number) {
  if (!attempts) return "☆☆☆☆☆";
  const count = Math.max(1, Math.round((correct / attempts) * 5));
  return "★".repeat(count) + "☆".repeat(5 - count);
}
</script>

<template>
  <div v-if="!allowed" class="parent-gate">
    <button
      class="icon-button parent-gate__back"
      aria-label="返回"
      @click="router.back()"
    >
      <ArrowLeft />
    </button>
    <section class="parent-gate__card">
      <div class="parent-gate__icon"><LockKeyhole /></div>
      <p class="eyebrow">家长入口</p>
      <h1>请家长完成一道题</h1>
      <p>这个小问题可以防止孩子误改设置。</p>
      <label for="parent-answer">17 + 8 = ?</label>
      <div class="parent-gate__answer">
        <input
          id="parent-answer"
          v-model="answer"
          inputmode="numeric"
          pattern="[0-9]*"
          maxlength="3"
          placeholder="输入答案"
          @keyup.enter="checkGate"
        /><button class="primary-button" @click="checkGate">
          <ShieldCheck /> 进入
        </button>
      </div>
      <p v-if="gateMessage" class="gate-message" role="alert">
        {{ gateMessage }}
      </p>
      <small>不会收集或发送任何个人信息。</small>
    </section>
  </div>

  <div v-else>
    <ActivityHeader
      title="家长中心"
      subtitle="了解成长节奏，轻松管理本地设置"
      emoji="🛡️"
    />
    <section class="parent-summary">
      <div>
        <p class="eyebrow">今天学习</p>
        <h1>{{ progress.daily.minutes }}<small>分钟</small></h1>
        <p>完成 {{ progress.daily.activities }} 个学习活动</p>
      </div>
      <div class="summary-orbit">
        <span>⭐ {{ progress.stars }}</span
        ><span>🔥 {{ progress.streak }} 天</span
        ><span>🎯 {{ progress.accuracy }}%</span>
      </div>
    </section>
    <section class="parent-kpis">
      <article>
        <Clock3 /><span
          ><strong>{{ recentSevenDays }}</strong> 天</span
        ><small>本周学习</small>
      </article>
      <article>
        <BookOpen /><span
          ><strong>{{ progress.totalCompleted }}</strong> 次</span
        ><small>累计活动</small>
      </article>
      <article>
        <TrendingUp /><span
          ><strong>{{ progress.accuracy }}</strong
          >%</span
        ><small>整体正确率</small>
      </article>
    </section>
    <section class="subject-report">
      <div class="section-heading">
        <div>
          <p class="eyebrow">学习足迹</p>
          <h2>各科成长</h2>
        </div>
      </div>
      <div class="subject-report__grid">
        <article
          v-for="subject in subjectCards"
          :key="subject.id"
          :style="{ '--subject': subject.color }"
        >
          <span>{{ subject.emoji }}</span>
          <div>
            <h3>{{ subject.label }}</h3>
            <p class="subject-stars">
              {{
                starsFor(
                  progress.subjects[subject.id].correct,
                  progress.subjects[subject.id].attempts,
                )
              }}
            </p>
            <small
              >完成 {{ progress.subjects[subject.id].completed }} 次 · 学会
              {{ progress.subjects[subject.id].learned.length }} 项</small
            >
          </div>
        </article>
      </div>
    </section>
    <section class="parent-settings">
      <div>
        <p class="eyebrow">家长设置</p>
        <h2>学习环境</h2>
        <p>设置只保存在当前浏览器。</p>
      </div>
      <div class="settings-list">
        <label class="setting-row"
          ><span class="setting-row__icon"><Clock3 /></span
          ><span
            ><strong>每日学习时间</strong
            ><small>建议每次学习后休息眼睛</small></span
          ><select
            :value="progress.settings.dailyMinutes"
            @change="
              progress.setSetting(
                'dailyMinutes',
                Number(($event.target as HTMLSelectElement).value),
              )
            "
          >
            <option :value="15">15 分钟</option>
            <option :value="25">25 分钟</option>
            <option :value="35">35 分钟</option>
          </select></label
        ><label class="setting-row"
          ><span class="setting-row__icon"><Volume2 /></span
          ><span
            ><strong>声音与朗读</strong
            ><small>按钮、答题反馈和语音</small></span
          ><input
            type="checkbox"
            :checked="progress.settings.sound"
            @change="
              progress.setSetting(
                'sound',
                ($event.target as HTMLInputElement).checked,
              )
            " /></label
        ><label class="setting-row"
          ><span class="setting-row__icon"><Gauge /></span
          ><span
            ><strong>默认数学难度</strong
            ><small>孩子也可以在关卡页选择</small></span
          ><select
            :value="progress.settings.difficulty"
            @change="
              progress.setSetting(
                'difficulty',
                Number(($event.target as HTMLSelectElement).value) as
                  1 | 2 | 3 | 4,
              )
            "
          >
            <option :value="1">Level 1</option>
            <option :value="2">Level 2</option>
            <option :value="3">Level 3</option>
            <option :value="4">Level 4</option>
          </select></label
        >
        <div class="setting-row setting-row--danger">
          <span class="setting-row__icon"><Trash2 /></span
          ><span
            ><strong>清除本地数据</strong
            ><small>{{
              confirmReset
                ? "再次点击确认，数据将无法在页面内恢复"
                : "清除星星、金币和学习记录"
            }}</small></span
          ><button class="danger-button" @click="resetData">
            {{ confirmReset ? "确认清除" : "清除数据" }}
          </button>
        </div>
      </div>
    </section>
    <aside class="privacy-note">
      <ShieldCheck />
      <div>
        <strong>儿童隐私保护</strong>
        <p>
          不需要姓名、邮箱、电话、位置、照片或录音；无广告、无分析追踪。学习数据保存在当前设备的浏览器中。
        </p>
      </div>
    </aside>
  </div>
</template>
