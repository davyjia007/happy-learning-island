export type EnglishCategory =
  | "Animals"
  | "Fruits"
  | "Colors"
  | "Numbers"
  | "Family"
  | "Food"
  | "Body"
  | "Vehicles"
  | "School";

export interface EnglishWord {
  id: string;
  word: string;
  meaning: string;
  emoji: string;
  category: EnglishCategory;
}

export const englishWords: EnglishWord[] = [
  { id: "dog", word: "Dog", meaning: "小狗", emoji: "🐶", category: "Animals" },
  { id: "cat", word: "Cat", meaning: "小猫", emoji: "🐱", category: "Animals" },
  { id: "fish", word: "Fish", meaning: "鱼", emoji: "🐟", category: "Animals" },
  {
    id: "bird",
    word: "Bird",
    meaning: "小鸟",
    emoji: "🐦",
    category: "Animals",
  },
  {
    id: "rabbit",
    word: "Rabbit",
    meaning: "兔子",
    emoji: "🐰",
    category: "Animals",
  },
  {
    id: "lion",
    word: "Lion",
    meaning: "狮子",
    emoji: "🦁",
    category: "Animals",
  },
  {
    id: "panda",
    word: "Panda",
    meaning: "熊猫",
    emoji: "🐼",
    category: "Animals",
  },
  {
    id: "elephant",
    word: "Elephant",
    meaning: "大象",
    emoji: "🐘",
    category: "Animals",
  },
  {
    id: "apple",
    word: "Apple",
    meaning: "苹果",
    emoji: "🍎",
    category: "Fruits",
  },
  {
    id: "banana",
    word: "Banana",
    meaning: "香蕉",
    emoji: "🍌",
    category: "Fruits",
  },
  {
    id: "orange",
    word: "Orange",
    meaning: "橙子",
    emoji: "🍊",
    category: "Fruits",
  },
  {
    id: "grape",
    word: "Grape",
    meaning: "葡萄",
    emoji: "🍇",
    category: "Fruits",
  },
  {
    id: "watermelon",
    word: "Watermelon",
    meaning: "西瓜",
    emoji: "🍉",
    category: "Fruits",
  },
  {
    id: "peach",
    word: "Peach",
    meaning: "桃子",
    emoji: "🍑",
    category: "Fruits",
  },
  {
    id: "strawberry",
    word: "Strawberry",
    meaning: "草莓",
    emoji: "🍓",
    category: "Fruits",
  },
  { id: "red", word: "Red", meaning: "红色", emoji: "🔴", category: "Colors" },
  {
    id: "blue",
    word: "Blue",
    meaning: "蓝色",
    emoji: "🔵",
    category: "Colors",
  },
  {
    id: "yellow",
    word: "Yellow",
    meaning: "黄色",
    emoji: "🟡",
    category: "Colors",
  },
  {
    id: "green",
    word: "Green",
    meaning: "绿色",
    emoji: "🟢",
    category: "Colors",
  },
  {
    id: "purple",
    word: "Purple",
    meaning: "紫色",
    emoji: "🟣",
    category: "Colors",
  },
  {
    id: "black",
    word: "Black",
    meaning: "黑色",
    emoji: "⚫",
    category: "Colors",
  },
  {
    id: "white",
    word: "White",
    meaning: "白色",
    emoji: "⚪",
    category: "Colors",
  },
  { id: "one", word: "One", meaning: "一", emoji: "1️⃣", category: "Numbers" },
  { id: "two", word: "Two", meaning: "二", emoji: "2️⃣", category: "Numbers" },
  {
    id: "three",
    word: "Three",
    meaning: "三",
    emoji: "3️⃣",
    category: "Numbers",
  },
  { id: "four", word: "Four", meaning: "四", emoji: "4️⃣", category: "Numbers" },
  { id: "five", word: "Five", meaning: "五", emoji: "5️⃣", category: "Numbers" },
  { id: "ten", word: "Ten", meaning: "十", emoji: "🔟", category: "Numbers" },
  {
    id: "mother",
    word: "Mother",
    meaning: "妈妈",
    emoji: "👩",
    category: "Family",
  },
  {
    id: "father",
    word: "Father",
    meaning: "爸爸",
    emoji: "👨",
    category: "Family",
  },
  {
    id: "sister",
    word: "Sister",
    meaning: "姐妹",
    emoji: "👧",
    category: "Family",
  },
  {
    id: "brother",
    word: "Brother",
    meaning: "兄弟",
    emoji: "👦",
    category: "Family",
  },
  {
    id: "grandma",
    word: "Grandma",
    meaning: "奶奶/外婆",
    emoji: "👵",
    category: "Family",
  },
  {
    id: "grandpa",
    word: "Grandpa",
    meaning: "爷爷/外公",
    emoji: "👴",
    category: "Family",
  },
  { id: "rice", word: "Rice", meaning: "米饭", emoji: "🍚", category: "Food" },
  {
    id: "bread",
    word: "Bread",
    meaning: "面包",
    emoji: "🍞",
    category: "Food",
  },
  { id: "egg", word: "Egg", meaning: "鸡蛋", emoji: "🥚", category: "Food" },
  { id: "milk", word: "Milk", meaning: "牛奶", emoji: "🥛", category: "Food" },
  { id: "cake", word: "Cake", meaning: "蛋糕", emoji: "🍰", category: "Food" },
  { id: "head", word: "Head", meaning: "头", emoji: "🙂", category: "Body" },
  { id: "eye", word: "Eye", meaning: "眼睛", emoji: "👁️", category: "Body" },
  { id: "ear", word: "Ear", meaning: "耳朵", emoji: "👂", category: "Body" },
  { id: "hand", word: "Hand", meaning: "手", emoji: "✋", category: "Body" },
  { id: "foot", word: "Foot", meaning: "脚", emoji: "🦶", category: "Body" },
  {
    id: "car",
    word: "Car",
    meaning: "汽车",
    emoji: "🚗",
    category: "Vehicles",
  },
  {
    id: "bus",
    word: "Bus",
    meaning: "公交车",
    emoji: "🚌",
    category: "Vehicles",
  },
  {
    id: "train",
    word: "Train",
    meaning: "火车",
    emoji: "🚆",
    category: "Vehicles",
  },
  {
    id: "bike",
    word: "Bike",
    meaning: "自行车",
    emoji: "🚲",
    category: "Vehicles",
  },
  {
    id: "plane",
    word: "Plane",
    meaning: "飞机",
    emoji: "✈️",
    category: "Vehicles",
  },
  { id: "book", word: "Book", meaning: "书", emoji: "📕", category: "School" },
  { id: "pen", word: "Pen", meaning: "钢笔", emoji: "🖊️", category: "School" },
  {
    id: "pencil",
    word: "Pencil",
    meaning: "铅笔",
    emoji: "✏️",
    category: "School",
  },
  { id: "bag", word: "Bag", meaning: "书包", emoji: "🎒", category: "School" },
  {
    id: "teacher",
    word: "Teacher",
    meaning: "老师",
    emoji: "🧑‍🏫",
    category: "School",
  },
];

export const englishCategories: EnglishCategory[] = [
  "Animals",
  "Fruits",
  "Colors",
  "Numbers",
  "Family",
  "Food",
  "Body",
  "Vehicles",
  "School",
];
export const categoryNames: Record<EnglishCategory, string> = {
  Animals: "动物",
  Fruits: "水果",
  Colors: "颜色",
  Numbers: "数字",
  Family: "家庭",
  Food: "食物",
  Body: "身体",
  Vehicles: "交通",
  School: "学校",
};
