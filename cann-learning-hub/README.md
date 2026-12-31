# CANN Learning Hub

基于 GitCode [`cann/cann-learning-hub`](https://gitcode.com/cann/cann-learning-hub) 源仓库内容生成的官方学习中心网页，视觉与交互按本地高保真设计稿实现。

## 页面

- 入口：`index.html`（部署路径：[https://schihhsin.github.io/AscendCANN/cann-learning-hub/](https://schihhsin.github.io/AscendCANN/cann-learning-hub/)）
- 旧版索引：`index-v2.html`、`index-legacy.html`（保留备查）
- 数据：`data/site.json`（可读 JSON）与 `data/site-data.js`（站点直接加载）
- 静态样式与交互：`css/hub.css`、`js/hub.js`

## 字体层级与背景

五个标签页使用与 [GitCode CANN 组织首页](https://gitcode.com/cann) 一致的两档字体层级。断点按浏览器视口的 CSS 像素宽度判断。下表为字号和行高，单位均为 px。

| 层级 | 字重 | 视口 < 1920px | 视口 ≥ 1920px |
|---|---|---|---|
| 页面标题 | 700 | 18 / 32 | 24 / 32 |
| 页面副标题 | 400 | 14 / 24 | 16 / 24 |
| 板块及 Banner 标题 | 700 | 16 / 24.8 | 20 / 31 |
| Banner 正文 | 400 | 12 / 18.6 | 14 / 21.7 |
| 普通卡片标题 | 600 | 14 / 24 | 16 / 24 |
| 卡片正文、板块说明 | 400 | 12 / 22 | 14 / 22 |
| 标签 | 400 | 12 / 18 | 12 / 18 |

`css/hub.css` 在根元素定义各层级样式，宽屏仅切换四个字号变量。浏览器缩放和窗口大小变化后自动切换。手机沿用第一档，搜索输入框保持 16px 以避免聚焦时自动放大。课程与搜索结果列表的标题使用 500 字重，摘要沿用卡片正文。卡片随文字换行增高。

`assets/hub/hero-{map,pastel,grid}.webp` 由用户提供的三张无字 PNG 原尺寸无损转码。总览使用点阵地图，自主学习与贡献专区共用渐变图和 CSS 竖纹，教学专区与资料案例共用方格图，保留中央 1440px 的原始画面，两侧用浅蓝与暖杏渐变遮住切图异常边缘。标题、正文、按钮均由网页渲染。难度使用两枚 16px SVG，置灰版在 CSS 中补充灰度处理。

## 总览知识地图

地图按同步数据 `knowledgeMap[].rows` 的主题和难度分组。多课主题用灰色标题分组，下方直接列出所有课程，每个课名均可打开原文。鼠标悬浮或键盘聚焦时，仅当前课名变蓝并显示下划线。单课使用黑色标题，整格可点击。仅有一个主题的方向直接列出该级各门课。三个难度表头使用从左到右、各色标不透明度 5% 的渐变。窄屏只在地图内横向滚动。

## 站内搜索

点击右上角搜索入口，或按 `⌘ K`、`Ctrl K`、`/` 打开。常用关键词只展示在当前索引中有结果的预设词。路线、阶段数和时长读取同步数据。输入后可以用方向键选择、回车打开、Esc 关闭。清空输入会恢复关键词和路线。

搜索在浏览器本地完成。课程结果定位到对应章节，路线和教学结果跳到相应内容，案例和博客在新标签页打开原文。

## 图像清晰度

插画类背景直接使用设计原始切片，保留至少 2× 的像素密度。交流论坛直接使用专用背景图 `切图-背景/容器 91336983.png`（2984×504），不从设计稿截图或 3× 导出中裁切。`css/hub.css` 与 `js/hub.js` 中的图片引用带版本参数，用于刷新旧缓存。除非有明确性能要求，不要在压缩脚本里把 `assets/hub/` 的插画缩到 2000px 以下。

## 内容如何自动同步

`scripts/sync_content.py` 是唯一的数据入口，只有标准库依赖。它读取源仓库的：

- `README.md`：课程主线 / 学习阶段、第一课、前置基础、技术博客、科研案例、课程共建、社区入口、最新动态
- `standard_course/`：启航营、传统学科课程、CANN 品牌课程、原子课程与教材数据
- `contrib/blogs/research_cases/`：科研案例列表

并生成 `data/site.json` / `data/site-data.js`。页面会展示同步到的源提交号与时间，所有课程和文章链接都回指 GitCode 原文。

自主学习优先显示源表单节时长或标题注明的时长。缺少时按第一课或阶段总时长均分，区间取中值。未注明阶段时长时，按主线总时长扣除公共基础后均分到本主线章节。估算结果带「约」及悬浮说明，仅供安排学习节奏。

教学专区的「启航营通识类」只展示 `teaching.general`，「启航营专题」只展示 `teaching.topics`，保留大纲就绪状态与原链接。

手动重跑：

```bash
git clone --depth 1 --branch master https://gitcode.com/cann/cann-learning-hub.git /tmp/cann-learning-hub-src
python3 cann-learning-hub/scripts/sync_content.py \
  --source /tmp/cann-learning-hub-src \
  --out cann-learning-hub/data/site.json \
  --js-out cann-learning-hub/data/site-data.js
```

不传 `--source` 时脚本会临时浅克隆源仓库；不传 `--out` 时默认写入 `cann-learning-hub/data/site.json`。

## 每日自动同步

`.github/workflows/cann-learning-hub-sync.yml`：

1. 每天北京时间 09:17（UTC 01:17）以及手工 `workflow_dispatch` 时运行；
2. 浅克隆 GitCode 源仓库，重建课程 JSON；
3. 只有内容真的变化时才提交到 `main`（仅时间戳变化不会制造空提交）；
4. `main` 分支的 GitHub Pages 随即更新线上页面。
