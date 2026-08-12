# 快乐学习岛 · Happy Learning Island

面向 4～8 岁儿童的游戏化学习 PWA。孩子可以在六座学习岛之间探险，通过汉字、数学、
英语、古诗、趣味知识和小游戏获得星星与金币；家长可以在本机查看学习节奏并调整设置。

> 核心原则：快乐学习、即时鼓励、每天一点点进步。无广告、无第三方追踪，不要求姓名、
> 电话或邮箱，第一阶段的学习数据只保存在当前浏览器。

- 在线体验：<https://davyjia007.github.io/happy-learning-island/>
- 源代码：<https://github.com/davyjia007/happy-learning-island>
- 主要终端：iPad mini；同时适配 375/390 手机、768/1024 平板和 1440 桌面浏览器

## 项目截图

![快乐学习岛 iPad 首页](docs/screenshots/home-ipad.png)

截图文件位于 `docs/screenshots/`，便于后续版本持续更新。

## 已实现功能

- 学习冒险地图：语文、数学、英语、诗词、知识、游戏六座岛屿与星星解锁路径
- 语文岛：32 个汉字、拼音声母/韵母、看图识字、汉字找朋友、中文朗读
- 数学岛：四级动态题目生成器，覆盖数量、加减法、比较、排序与规律，每局 7 题
- 英语岛：9 类 54 个单词、图片与浏览器发音、单词闯关、大小写 ABC 城堡
- 诗词岛：20 首常见启蒙古诗、作者与朝代、整首/逐句朗读、填空、排序、看图猜诗
- 知识岛：动物、恐龙、太空、海洋、昆虫、身体、交通、天气、植物短卡与趣味问答
- 小游戏：记忆翻牌、数字气球、单词打地鼠；汉字配对与诗句拼图集成在学科模块中
- 游戏化成长：星星、金币、爱心、连续学习天数、关卡奖励、每日任务和奖励宝箱
- 角色与装扮：五种冒险伙伴、帽子/配饰/宠物商店、本地金币购买与换装
- 家长中心：成年人算术门、当天/本周记录、各科学习、正确率、声音/时间/难度设置
- PWA：离线缓存、自动更新、桌面图标、iOS 主屏幕图标、GitHub Pages 自动部署

## 技术栈

- Vue 3 + TypeScript + Composition API
- Vite 7 + Vue Router（Hash 模式，适配 GitHub Pages 刷新）
- Pinia + `localStorage` 持久化
- CSS 响应式布局与轻量动画
- Web Audio API + SpeechSynthesis（`zh-CN` / `en-US`）
- Lucide 图标、vite-plugin-pwa / Workbox
- Vitest、Vue Test Utils、ESLint、vue-tsc

## 本地运行

需要 Node.js 20.19+（推荐 Node.js 24）和 npm 10+。

```bash
npm install
npm run dev
```

浏览器打开终端中显示的本地地址。

常用命令：

```bash
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run test       # 单元测试
npm run build      # 类型检查 + 生产构建
npm run preview    # 预览 dist
```

## 项目结构

```text
src/
├─ config/              # 产品名、角色等全局配置
├─ data/
│  ├─ chinese/          # 汉字与拼音
│  ├─ english/          # 英语单词
│  ├─ knowledge/        # 趣味知识卡
│  └─ poems/            # 古诗数据库
├─ router/              # 学习页与小游戏路由
├─ services/            # 声音与语音服务
├─ stores/              # 本地学习进度、奖励与设置
├─ styles/              # 儿童 UI、动画、响应式断点
├─ types/               # 题目与学习结果类型
├─ ui/                  # 通用答题、页头、反馈组件
├─ utils/               # 数学动态题目生成器
└─ views/               # 首页、各学习岛、小游戏、家长中心
public/                 # PWA 图标与静态入口资源
.github/workflows/      # CI 与 GitHub Pages 发布
```

应用名称统一在 `src/config/app.ts` 中配置。若修改 GitHub 仓库名，同时更新
`vite.config.ts` 中的 Pages `base`。

## 扩充学习内容

### 增加汉字

编辑 `src/data/chinese/characters.ts`，为每项提供稳定 `id`、汉字、拼音、例词、
Emoji 场景和短句。不要在 Vue 页面内直接写题库。

### 增加英语单词

编辑 `src/data/english/words.ts`。单词类别应属于现有 9 类之一，或同时扩充
`EnglishCategory`、`englishCategories` 与 `categoryNames`。

### 增加古诗

编辑 `src/data/poems/poems.ts`。提交前请逐项校对标题、作者、朝代、标点和原文；并提供
简短场景、儿童解释和一道填空题。

### 增加知识卡

编辑 `src/data/knowledge/facts.ts`，保持“一张卡只讲一个知识点”，正文使用儿童能理解的
短句，并提供 3 个答案的轻量问答。

### 扩展数学题型

在 `src/utils/mathGenerator.ts` 增加纯函数生成器，并为题目范围、正确答案和选项唯一性补充
Vitest 测试。不要存储大量固定加减法题。

### 增加小游戏

1. 在 `src/views/games/` 新建独立组件；
2. 在 `src/router/index.ts` 注册懒加载路由；
3. 在 `src/views/GamesView.vue` 添加入口；
4. 完成时调用 `progress.completeActivity()` 统一记录奖励；
5. 确保所有核心触摸目标至少 48px，并在 375px 宽度检查无横向溢出。

## 数据与儿童隐私

- 学习进度、金币、角色和家长设置保存在浏览器 `localStorage`
- 不接入广告、Google Analytics、Facebook Pixel 或第三方用户追踪
- 不采集姓名、邮箱、电话、位置、照片、录音
- 浏览器朗读使用设备自带 SpeechSynthesis，不上传儿童语音
- 家长可以在家长中心双重确认后清除全部本地记录

清除浏览器网站数据、使用隐私模式或更换设备会丢失当前进度。未来接入云同步时，应先加入
明确的家长同意、最小化采集和儿童隐私合规设计。

## GitHub Pages 部署

推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会依次执行安装、Lint、测试、构建并
发布 `dist/`。首次为新仓库启用时，在 **Settings → Pages → Build and deployment** 选择
**GitHub Actions**。

本项目使用 Hash Router，因此学习页刷新不会依赖服务器重写规则；PWA 资源路径会在 GitHub
Actions 环境自动切换到 `/happy-learning-island/`。

## 开源基础与改造说明

工程起点是 [timmalich/edukiz](https://github.com/timmalich/edukiz)（MIT License）。本项目
保留其 MIT 版权声明，并完成了以下重构：

- Vue 2 / Vue CLI / JavaScript 升级为 Vue 3 / Vite / TypeScript / Pinia
- 删除旧德语音频、旧图像素材、旧 FTP/证书发布文件和原有学习组件
- 重建信息架构、题库、PWA、儿童 UI、奖励进度、家长中心和自动化测试

产品研究同时参考了 Sugarizer（Apache-2.0）的模块化活动、Oppia（Apache-2.0）的数据驱动
练习、Kolibri（MIT）的离线优先、Antura（BSD-2-Clause）的冒险奖励、Rapid Router
（AGPL-3.0）的渐进关卡和 Materia（AGPL-3.0）的统一反馈。这里只参考产品思路，未复制这些
项目的代码或美术资产。详见 [NOTICE.md](NOTICE.md)。

## License

[MIT](LICENSE)。
