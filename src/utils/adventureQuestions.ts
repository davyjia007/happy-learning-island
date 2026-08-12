import type { Question, SubjectId } from "@/types/learning";
import { chineseCharacters } from "@/data/chinese/characters";
import { englishWords } from "@/data/english/words";
import { generateMathQuestion } from "@/utils/mathGenerator";

export interface AdventureQuestion extends Question<string | number> {
  subject: Extract<SubjectId, "math" | "chinese" | "english">;
  subjectLabel: string;
}

function shuffled<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function chineseQuestion(): AdventureQuestion {
  const pool = chineseCharacters.slice(0, 24);
  const target = shuffled(pool)[0];
  const wrong = shuffled(pool.filter((item) => item.id !== target.id))
    .slice(0, 2)
    .map((item) => item.character);
  return {
    id: `battle-chinese-${target.id}-${Date.now()}`,
    subject: "chinese",
    subjectLabel: "汉字魔法",
    prompt: `“${target.word}”的第一个汉字是哪一个？`,
    visual: target.emoji,
    answers: shuffled([target.character, ...wrong]),
    correctAnswer: target.character,
    explanation: `${target.emoji} ${target.word}，第一个汉字是“${target.character}”，读 ${target.pinyin}。`,
    speak: `${target.word}的第一个汉字是哪一个？`,
  };
}

function englishQuestion(): AdventureQuestion {
  const pool = englishWords.filter((word) =>
    ["Animals", "Fruits", "Colors"].includes(word.category),
  );
  const target = shuffled(pool)[0];
  const wrong = shuffled(pool.filter((item) => item.id !== target.id))
    .slice(0, 2)
    .map((item) => item.word);
  return {
    id: `battle-english-${target.id}-${Date.now()}`,
    subject: "english",
    subjectLabel: "英语星光",
    prompt: `图片里的“${target.meaning}”用英语怎么说？`,
    visual: target.emoji,
    answers: shuffled([target.word, ...wrong]),
    correctAnswer: target.word,
    explanation: `${target.emoji} ${target.word}，意思是“${target.meaning}”。`,
    speak: `What is this? ${target.meaning}.`,
  };
}

function mathQuestion(): AdventureQuestion {
  const question = generateMathQuestion(1);
  return {
    ...question,
    id: `battle-${question.id}`,
    subject: "math",
    subjectLabel: "数数能量",
  };
}

export function generateAdventureQuestion(
  forced?: AdventureQuestion["subject"],
): AdventureQuestion {
  const subject =
    forced ??
    shuffled<AdventureQuestion["subject"]>(["math", "chinese", "english"])[0];
  if (subject === "chinese") return chineseQuestion();
  if (subject === "english") return englishQuestion();
  return mathQuestion();
}
