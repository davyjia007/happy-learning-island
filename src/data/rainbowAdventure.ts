export type MissionInteraction = "tap-count" | "single-choice" | "multi-choice";

export interface AdventureOption {
  id: string;
  label: string;
  detail?: string;
  tone?: "coral" | "sky" | "sun" | "mint" | "violet";
}

export interface RainbowMission {
  id: string;
  chapter: number;
  title: string;
  domain: "number" | "logic" | "chinese" | "english" | "mixed";
  domainLabel: string;
  skill: string;
  prompt: string;
  instruction: string;
  interaction: MissionInteraction;
  targetCount?: number;
  options?: AdventureOption[];
  answer: string | string[] | number;
  hint: string;
  success: string;
  narration: string;
}

export interface RainbowChapter {
  id: string;
  index: number;
  title: string;
  shortTitle: string;
  story: string;
  skills: string[];
  sticker: string;
  color: string;
}

export const rainbowChapters: RainbowChapter[] = [
  {
    id: "crystal-creek",
    index: 0,
    title: "第一章 · 彩晶溪谷",
    shortTitle: "彩晶溪谷",
    story: "小溪失去了亮光。找到正确数量的彩晶，点亮第一座彩虹桥。",
    skills: ["1—5 数感", "多少比较", "数字顺序"],
    sticker: "彩晶桥贴纸",
    color: "#ff7d7d",
  },
  {
    id: "shape-forest",
    index: 1,
    title: "第二章 · 形状森林",
    shortTitle: "形状森林",
    story: "森林路牌被风吹乱了。分类、认形状、辨方向，帮 Lumi 找到路。",
    skills: ["颜色分类", "基础图形", "左右方位"],
    sticker: "形状树贴纸",
    color: "#58bd87",
  },
  {
    id: "sound-town",
    index: 2,
    title: "第三章 · 声音小镇",
    shortTitle: "声音小镇",
    story: "小镇的声音泡泡不见了。听一听、认一认，把汉字和英语送回家。",
    skills: ["象形识字", "词语理解", "英语听辨"],
    sticker: "声音屋贴纸",
    color: "#5aa7ee",
  },
  {
    id: "cloud-castle",
    index: 3,
    title: "第四章 · 云顶城堡",
    shortTitle: "云顶城堡",
    story: "Muddle 在城堡等着最后一场魔法比赛。用规律和数感夺回彩虹罐。",
    skills: ["AB 规律", "5 的分解", "生活应用"],
    sticker: "彩虹守护者徽章",
    color: "#8b72e8",
  },
];

export const rainbowMissions: RainbowMission[] = [
  {
    id: "creek-count-3",
    chapter: 0,
    title: "找三颗彩晶",
    domain: "number",
    domainLabel: "数感启蒙",
    skill: "手口一致点数",
    prompt: "请收集 3 颗彩晶",
    instruction: "点亮彩晶，数到 3 就停下来。",
    interaction: "tap-count",
    targetCount: 3,
    answer: 3,
    hint: "跟着 Lumi 慢慢数：1、2、3。",
    success: "正好 3 颗！你会一一对应地点数了。",
    narration: "请收集三颗彩晶。点一颗，数一个数，数到三就停下来。",
  },
  {
    id: "creek-more",
    chapter: 0,
    title: "哪边更多",
    domain: "number",
    domainLabel: "数感启蒙",
    skill: "比较多少",
    prompt: "哪一队彩晶更多？",
    instruction: "先数一数两队，再点“更多”的那一队。",
    interaction: "single-choice",
    options: [
      { id: "two", label: "2 颗", detail: "一、二", tone: "sky" },
      { id: "four", label: "4 颗", detail: "一、二、三、四", tone: "sun" },
    ],
    answer: "four",
    hint: "2 后面还能继续数到 3、4，所以 4 更多。",
    success: "4 比 2 多，你找到更长的一队了。",
    narration: "哪一队彩晶更多？先数一数两队，再选择。",
  },
  {
    id: "creek-order",
    chapter: 0,
    title: "补上数字桥",
    domain: "number",
    domainLabel: "数感启蒙",
    skill: "数字顺序",
    prompt: "1、2、3、4，下一块桥板是？",
    instruction: "沿着数字桥往前数一步。",
    interaction: "single-choice",
    options: [
      { id: "three", label: "3", tone: "coral" },
      { id: "five", label: "5", tone: "mint" },
      { id: "seven", label: "7", tone: "violet" },
    ],
    answer: "five",
    hint: "从 4 再往后数一个数：5。",
    success: "数字桥接好啦：1、2、3、4、5。",
    narration: "一、二、三、四，下一块桥板应该放数字几？",
  },
  {
    id: "forest-sort-red",
    chapter: 1,
    title: "红色篮子",
    domain: "logic",
    domainLabel: "逻辑分类",
    skill: "按颜色分类",
    prompt: "找出所有红色的东西",
    instruction: "可以选两个，选好后放进红色篮子。",
    interaction: "multi-choice",
    options: [
      { id: "red-apple", label: "红苹果", detail: "红色", tone: "coral" },
      { id: "blue-berry", label: "蓝莓", detail: "蓝色", tone: "sky" },
      { id: "red-balloon", label: "红气球", detail: "红色", tone: "coral" },
      { id: "green-leaf", label: "绿叶", detail: "绿色", tone: "mint" },
    ],
    answer: ["red-apple", "red-balloon"],
    hint: "找一找名称里写着“红”的两个朋友。",
    success: "红苹果和红气球是一类，因为它们都是红色。",
    narration: "请找出所有红色的东西。可以选择两个。",
  },
  {
    id: "forest-triangle",
    chapter: 1,
    title: "三条边的路牌",
    domain: "logic",
    domainLabel: "图形启蒙",
    skill: "辨认三角形",
    prompt: "哪种图形有 3 条边、3 个角？",
    instruction: "用手指沿着边数一数。",
    interaction: "single-choice",
    options: [
      { id: "circle", label: "圆形", detail: "圆圆的，没有角", tone: "sun" },
      {
        id: "triangle",
        label: "三角形",
        detail: "3 条边、3 个角",
        tone: "coral",
      },
      { id: "square", label: "正方形", detail: "4 条边、4 个角", tone: "sky" },
    ],
    answer: "triangle",
    hint: "三角形的名字里就藏着“三个角”。",
    success: "三角形有 3 条边、3 个角。",
    narration: "哪种图形有三条边和三个角？",
  },
  {
    id: "forest-left",
    chapter: 1,
    title: "Lumi 在哪边",
    domain: "logic",
    domainLabel: "空间方位",
    skill: "辨别左右",
    prompt: "Lumi 站在路牌的左边，应该选哪个词？",
    instruction: "举起写字的手，再找一找另一边。",
    interaction: "single-choice",
    options: [
      { id: "left", label: "左边", tone: "mint" },
      { id: "right", label: "右边", tone: "violet" },
    ],
    answer: "left",
    hint: "题目已经告诉我们：Lumi 在“左边”。",
    success: "找到了左边！方位词能帮我们说清位置。",
    narration: "Lumi 站在路牌的左边，应该选择哪个词？",
  },
  {
    id: "town-water",
    chapter: 2,
    title: "会流动的汉字",
    domain: "chinese",
    domainLabel: "象形识字",
    skill: "图意联系汉字",
    prompt: "弯弯的水流，对应哪个汉字？",
    instruction: "看字形，找像水流一样的字。",
    interaction: "single-choice",
    options: [
      { id: "water", label: "水", detail: "shuǐ", tone: "sky" },
      { id: "mountain", label: "山", detail: "shān", tone: "mint" },
      { id: "sun", label: "日", detail: "rì", tone: "sun" },
    ],
    answer: "water",
    hint: "“水”字中间像水流，两边像小水滴。",
    success: "水，shuǐ。字形和意思连起来，更容易记住。",
    narration: "弯弯的水流，对应水、山、日里的哪一个汉字？",
  },
  {
    id: "town-mountain",
    chapter: 2,
    title: "三座山峰",
    domain: "chinese",
    domainLabel: "象形识字",
    skill: "观察字形",
    prompt: "哪个字像三座高高低低的山峰？",
    instruction: "观察每个字的轮廓，再选择。",
    interaction: "single-choice",
    options: [
      { id: "fire", label: "火", detail: "huǒ", tone: "coral" },
      { id: "mountain", label: "山", detail: "shān", tone: "mint" },
      { id: "person", label: "人", detail: "rén", tone: "violet" },
    ],
    answer: "mountain",
    hint: "“山”中间高、两边低，像三座山峰。",
    success: "山，shān。你会用图形线索来认字了。",
    narration: "哪个汉字像三座高高低低的山峰？",
  },
  {
    id: "town-red",
    chapter: 2,
    title: "听颜色口令",
    domain: "english",
    domainLabel: "英语听辨",
    skill: "听懂颜色词",
    prompt: "听一听：请找到 red",
    instruction: "点“听题目”可以再听一次。",
    interaction: "single-choice",
    options: [
      { id: "red", label: "red", detail: "红色", tone: "coral" },
      { id: "blue", label: "blue", detail: "蓝色", tone: "sky" },
      { id: "green", label: "green", detail: "绿色", tone: "mint" },
    ],
    answer: "red",
    hint: "red 读起来像“瑞德”，意思是红色。",
    success: "Red means 红色。你听懂了颜色口令。",
    narration: "Listen and choose. Red. Red means 红色。",
  },
  {
    id: "castle-pattern",
    chapter: 3,
    title: "彩旗规律",
    domain: "logic",
    domainLabel: "规律推理",
    skill: "发现 AB 规律",
    prompt: "红、蓝、红、蓝，下一面是什么颜色？",
    instruction: "小声读一遍：红、蓝、红、蓝……",
    interaction: "single-choice",
    options: [
      { id: "red", label: "红色", tone: "coral" },
      { id: "blue", label: "蓝色", tone: "sky" },
      { id: "yellow", label: "黄色", tone: "sun" },
    ],
    answer: "red",
    hint: "它们两个一组重复：红、蓝，再从红开始。",
    success: "这是 AB 规律，下一面回到红色。",
    narration: "红、蓝、红、蓝，下一面是什么颜色？",
  },
  {
    id: "castle-five",
    chapter: 3,
    title: "凑成五点能量",
    domain: "number",
    domainLabel: "数的分解",
    skill: "5 的组成",
    prompt: "已经有 2 点能量，再加几点会变成 5？",
    instruction: "从 2 继续数：3、4、5，一共走了几步？",
    interaction: "single-choice",
    options: [
      { id: "two", label: "2 点", tone: "sky" },
      { id: "three", label: "3 点", tone: "sun" },
      { id: "four", label: "4 点", tone: "violet" },
    ],
    answer: "three",
    hint: "2 加 3 是 5，可以用三根手指接着数。",
    success: "2 和 3 合起来是 5。",
    narration: "已经有两点能量，再加几点会变成五？",
  },
  {
    id: "castle-story",
    chapter: 3,
    title: "彩虹罐小故事",
    domain: "mixed",
    domainLabel: "生活应用",
    skill: "理解减法情境",
    prompt: "Muddle 有 3 罐彩泥，送给 Lumi 1 罐，还剩几罐？",
    instruction: "摆出 3 根手指，收起 1 根。",
    interaction: "single-choice",
    options: [
      { id: "one", label: "1 罐", tone: "coral" },
      { id: "two", label: "2 罐", tone: "mint" },
      { id: "three", label: "3 罐", tone: "violet" },
    ],
    answer: "two",
    hint: "从 3 罐里拿走 1 罐，桌上还看得到 2 罐。",
    success: "3 减 1 等于 2。你把数学用进故事里了。",
    narration: "Muddle 有三罐彩泥，送给 Lumi 一罐，还剩几罐？",
  },
];
