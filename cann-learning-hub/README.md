# CANN Learning Hub

基于 GitCode [`cann/cann-learning-hub`](https://gitcode.com/cann/cann-learning-hub) 源仓库内容生成的官方学习中心网页，视觉与交互按本地高保真设计稿实现。

## 页面

- 入口：`index.html`（部署路径：[https://schihhsin.github.io/AscendCANN/cann-learning-hub/](https://schihhsin.github.io/AscendCANN/cann-learning-hub/)）
- 旧版索引：`index-v2.html`、`index-legacy.html`（保留备查）
- 数据：`data/site.json`（可读 JSON）与 `data/site-data.js`（站点直接加载）
- 静态样式与交互：`css/hub.css`、`js/hub.js`

## 字体层级与背景

`css/hub.css` 顶部定义五个标签页共用的字号。页面标题为 48px / 700，副标题 20px。板块标题为 24px / 600，副标题 16px。卡片标题为 20px / 500，正文 14px，辅助文字和标签 12px。第一课横幅沿用 24px 标题、16px 正文、14px 元信息及按钮。

`assets/hub/hero-{map,pastel,grid}.webp` 由用户提供的三张无字 PNG 原尺寸无损转码。总览使用点阵地图，自主学习与贡献专区共用渐变图和 CSS 竖纹，教学专区与资料案例共用方格图。标题、正文、按钮均由网页渲染。难度使用两枚 16px SVG，置灰版在 CSS 中补充灰度处理。

## 图像清晰度

插画类背景直接使用设计原始切片，保留至少 2× 的像素密度。交流论坛直接使用专用背景图 `切图-背景/容器 91336983.png`（2984×504），不从设计稿截图或 3× 导出中裁切。`css/hub.css` 与 `js/hub.js` 中的图片引用带版本参数，用于刷新旧缓存。除非有明确性能要求，不要在压缩脚本里把 `assets/hub/` 的插画缩到 2000px 以下。

## 内容如何自动同步

`scripts/sync_content.py` 是唯一的数据入口，只有标准库依赖。它读取源仓库的：

- `README.md`：课程主线 / 学习阶段、第一课、前置基础、技术博客、科研案例、课程共建、社区入口、最新动态
- `standard_course/`：启航营、传统学科课程、CANN 品牌课程、原子课程与教材数据
- `contrib/blogs/research_cases/`：科研案例列表

并生成 `data/site.json` / `data/site-data.js`。页面会展示同步到的源提交号与时间，所有课程和文章链接都回指 GitCode 原文。

自主学习优先显示源表单节时长或标题注明的时长。缺少时按第一课或阶段总时长均分，区间取中值。未注明阶段时长时，按主线总时长扣除公共基础后均分到本主线章节。估算结果带「约」及悬浮说明，仅供安排学习节奏。专题类培训与专题分区共用 `teaching.topics`，保留大纲就绪状态与原链接。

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
