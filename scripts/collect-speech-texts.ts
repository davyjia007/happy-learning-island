import { chineseCharacters } from "../src/data/chinese/characters";
import { englishWords } from "../src/data/english/words";
import { knowledgeFacts } from "../src/data/knowledge/facts";
import { poems } from "../src/data/poems/poems";
import { rainbowMissions } from "../src/data/rainbowAdventure";

type SpeechLanguage = "zh-CN" | "en-US";
interface SpeechText {
  text: string;
  lang: SpeechLanguage;
  rate: number;
}

const requests = new Map<string, SpeechText>();

function normalize(text: string) {
  return text.trim().replace(/\s+/g, " ");
}

function add(text: string, lang: SpeechLanguage = "zh-CN", rate = -1) {
  const normalized = normalize(text);
  if (!normalized) return;
  requests.set(`${lang}|${normalized}`, { text: normalized, lang, rate });
}

for (const poem of poems) {
  add(
    `${poem.title}，${poem.dynasty}，${poem.author}。${poem.lines.join("")}`,
    "zh-CN",
    -2,
  );
  poem.lines.forEach((line) => add(line, "zh-CN", -2));
  const focusWords = poem.keywords ?? [
    poem.lines[0].replace(/[，。]/g, ""),
    poem.lines[3].replace(/[，。]/g, ""),
  ];
  focusWords.forEach((word) => add(word, "zh-CN", -2));
  add(`古诗填空。${poem.blank.prompt}`);
  add(poem.blank.prompt);
}

for (const item of chineseCharacters) {
  add(`${item.character}，${item.word}。${item.sentence}`);
  add(`看图片，选出正确的词语。${item.word}`);
  add(`哪一个汉字是${item.word}的朋友？`);
}

for (const word of englishWords) {
  add(word.word, "en-US", 0);
  add(`${word.word}. ${word.word}.`, "en-US", -1);
}

for (const fact of knowledgeFacts) {
  add(`${fact.title}。${fact.fact}。${fact.question}`);
}

for (const mission of rainbowMissions) add(mission.narration);

for (const item of chineseCharacters.slice(0, 24)) {
  add(`${item.word}的第一个汉字是哪一个？`);
}

[
  "先数左边，再数右边。两边合在一起，一共有几个？",
  "用小手指一个一个点，数一数，一共有几个？",
  "跟着诗句拍节奏。每一句拍两下。准备，一、二。",
  "点一点，让四句诗按照正确顺序排好队。",
  "看看画面，这个场景是哪一首诗？",
  "四句都跟读完成啦！现在把整首诗连起来听一遍。",
  "节奏全拍对啦！你听见每句诗的停顿了。",
  "太棒啦！你答对了！",
  "哇，你真会动脑筋！",
  "答对啦！送你一颗小星星！",
  "真厉害，我们继续探险吧！",
  "没关系，我们慢慢来，再试一次吧！",
].forEach((text) => add(text));

add("What is this?", "en-US", -1);

process.stdout.write(JSON.stringify([...requests.values()]));
