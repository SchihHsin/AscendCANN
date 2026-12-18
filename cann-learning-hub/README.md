# CANN Learning Hub

基于 GitCode [`cann/cann-learning-hub`](https://gitcode.com/cann/cann-learning-hub) 源仓库内容生成的官方学习中心网页，视觉与交互按本地高保真设计稿实现。

## 页面

- 入口：`index.html`（部署路径：[https://schihhsin.github.io/AscendCANN/cann-learning-hub/](https://schihhsin.github.io/AscendCANN/cann-learning-hub/)）
- 旧版索引：`index-v2.html`、`index-legacy.html`（保留备查）
- 数据：`data/site.json`（可读 JSON）与 `data/site-data.js`（站点直接加载）
- 静态样式与交互：`css/hub.css`、`js/hub.js`

## 内容如何自动同步

`scripts/sync_content.py` 是唯一的数据入口，只有标准库依赖。它读取源仓库的：

- `README.md`：课程主线 / 学习阶段、第一课、前置基础、技术博客、科研案例、课程共建、社区入口、最新动态
- `standard_course/`：启航营、传统学科课程、CANN 品牌课程、原子课程与教材数据
- `contrib/blogs/research_cases/`：科研案例列表

并生成 `data/site.json` / `data/site-data.js`。页面会展示同步到的源提交号与时间，所有课程和文章链接都回指 GitCode 原文。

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
