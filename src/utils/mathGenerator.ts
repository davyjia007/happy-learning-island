import type { Question } from "@/types/learning";

export type MathQuestionType =
  "addition" | "subtraction" | "compare" | "count" | "pattern" | "order";
const ranges = { 1: 3, 2: 5, 3: 10, 4: 20 } as const;
const icons = ["🍎", "🍓", "⭐", "🐟", "🦋"];

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function uniqueAnswers(correct: number, min = 0, max = 100) {
  const answers = new Set<number>([correct]);
  let guard = 0;
  while (answers.size < 3 && guard < 30) {
    answers.add(Math.max(min, Math.min(max, correct + randomInt(-3, 3))));
    guard += 1;
  }
  while (answers.size < 3)
    answers.add(Math.max(min, Math.min(max, correct + answers.size + 1)));
  return [...answers].sort(() => Math.random() - 0.5);
}

function twoFriendlyAnswers(correct: number, min = 1, max = 3) {
  const alternative = correct === max ? correct - 1 : correct + 1;
  return [correct, Math.max(min, alternative)].sort(() => Math.random() - 0.5);
}

function generateKindergartenQuestion(): Question<string | number> {
  const id = `kindergarten-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const icon = icons[randomInt(0, icons.length - 1)];
  const useAddition = Math.random() < 0.35;

  if (useAddition) {
    const a = randomInt(1, 2);
    const b = randomInt(1, 3 - a);
    const correct = a + b;
    return {
      id,
      prompt: "两边的小伙伴合在一起，一共有几个？",
      visual: `${icon.repeat(a)} + ${icon.repeat(b)}`,
      answers: twoFriendlyAnswers(correct),
      correctAnswer: correct,
      explanation: `先数左边 ${a} 个，再接着数右边 ${b} 个，一共 ${correct} 个。`,
      speak: "先数左边，再数右边。两边合在一起，一共有几个？",
    };
  }

  const count = randomInt(1, 3);
  return {
    id,
    prompt: `帮小动物数一数，一共有几个${icon}？`,
    visual: icon.repeat(count),
    answers: twoFriendlyAnswers(count),
    correctAnswer: count,
    explanation: `用小手指一个一个点：${Array.from({ length: count }, (_, i) => i + 1).join("、")}，一共 ${count} 个。`,
    speak: "用小手指一个一个点，数一数，一共有几个？",
  };
}

export function generateMathQuestion(
  level: 1 | 2 | 3 | 4,
  forcedType?: MathQuestionType,
): Question<string | number> {
  if (level === 1 && !forcedType) return generateKindergartenQuestion();
  const max = ranges[level];
  const available: MathQuestionType[] =
    level === 1
      ? ["addition", "count"]
      : level === 2
        ? ["addition", "count", "compare"]
        : level === 3
          ? ["addition", "subtraction", "count", "compare", "pattern"]
          : ["addition", "subtraction", "compare", "pattern", "order"];
  const type = forcedType ?? available[randomInt(0, available.length - 1)];
  const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (type === "addition") {
    const a = randomInt(level === 4 ? 2 : 0, max);
    const b = randomInt(0, Math.max(1, max - a));
    const correct = a + b;
    const icon = icons[randomInt(0, icons.length - 1)];
    return {
      id,
      prompt: `${a} + ${b} = ?`,
      visual: level <= 2 ? `${icon.repeat(a)}  +  ${icon.repeat(b)}` : "➕",
      answers: uniqueAnswers(correct, 0, max * 2),
      correctAnswer: correct,
      explanation: `${a} 加 ${b} 等于 ${correct}`,
    };
  }
  if (type === "subtraction") {
    const a = randomInt(level === 4 ? 20 : 1, max);
    const b = randomInt(0, a);
    const correct = a - b;
    return {
      id,
      prompt: `${a} − ${b} = ?`,
      visual: "🍪".repeat(Math.min(a, 10)),
      answers: uniqueAnswers(correct, 0, max),
      correctAnswer: correct,
      explanation: `${a} 减 ${b} 等于 ${correct}`,
    };
  }
  if (type === "count") {
    const count = randomInt(1, max);
    const icon = icons[randomInt(0, icons.length - 1)];
    return {
      id,
      prompt: `一共有几个${icon}？`,
      visual: icon.repeat(count),
      answers: uniqueAnswers(count, 1, max),
      correctAnswer: count,
    };
  }
  if (type === "compare") {
    const a = randomInt(0, max);
    let b = randomInt(0, max);
    if (level === 1 && a === b) b = (b + 1) % (max + 1);
    const correct = a > b ? ">" : a < b ? "<" : "=";
    return {
      id,
      prompt: `${a}  ○  ${b}`,
      visual: "选出正确的符号",
      answers: [">", "=", "<"],
      correctAnswer: correct,
      explanation: `${a} ${correct} ${b}`,
    };
  }
  if (type === "pattern") {
    const start = randomInt(0, Math.max(2, max - 4));
    const step = level >= 3 ? randomInt(2, 4) : 1;
    const sequence = [start, start + step, start + step * 2, start + step * 3];
    const correct = start + step * 4;
    return {
      id,
      prompt: `${sequence.join("，")}，？`,
      visual: "找一找藏起来的规律",
      answers: uniqueAnswers(correct, 0, max + 10),
      correctAnswer: correct,
      explanation: `每次增加 ${step}`,
    };
  }
  const unique: number[] = [];
  while (unique.length < 4) {
    const value = randomInt(0, max);
    if (!unique.includes(value)) unique.push(value);
  }
  const correct = [...unique].sort((a, b) => a - b).join(" < ");
  const reversed = [...unique].sort((a, b) => b - a).join(" < ");
  const mixed = [...unique].sort(() => Math.random() - 0.5).join(" < ");
  return {
    id,
    prompt: `${unique.join("，")}`,
    visual: "从小到大排队",
    answers: [...new Set([correct, reversed, mixed])],
    correctAnswer: correct,
  };
}

export function generateChallenge(
  level: 1 | 2 | 3 | 4,
  count = level === 1 ? 5 : 7,
) {
  return Array.from({ length: count }, () => generateMathQuestion(level));
}
