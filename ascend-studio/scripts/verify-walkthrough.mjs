// Start a static server at the repository root. Pass its base URL, including
// a trailing slash, as the first argument. Uses the workspace Playwright install.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(new URL("../../tools/cann-reader/package.json", import.meta.url))("playwright");
const base = process.argv[2] || "http://127.0.0.1:5501/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const open = async (url, options) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...options });
  page.on("pageerror", error => errors.push(error.message));
  page.setDefaultTimeout(35000);
  const target = new URL(url, base);
  if (process.argv[3]) target.searchParams.set("v", process.argv[3]);
  await page.goto(target.href, { waitUntil: "domcontentloaded" });
  return page;
};

async function homeFolders() {
  const url = "ascstudio/?home=classic";
  const page = await open(url);
  const cards = page.locator(".new-task-home__card");
  const summary = ".new-task-home__card-summary";
  await cards.nth(2).waitFor();
  assert.equal(await cards.locator(".new-task-home__card-toggle").count(), 0);
  for (const [index, position] of [{ x: 12, y: 42 }, { x: 120, y: 110 }, { x: 218, y: 40 }].entries()) {
    const card = cards.nth(index);
    await card.hover({ position });
    await card.locator('.folder-surface[aria-hidden="false"]').waitFor();
    assert.equal(await cards.locator('[aria-expanded="true"]').count(), 1);
    await page.mouse.move(10, 10);
    await card.locator('.folder-surface[aria-hidden="true"]').waitFor();
  }
  const first = cards.first().locator(summary);
  await first.press("Enter");
  await cards.first().locator(".folder-close:focus").waitFor();
  await page.keyboard.press("ArrowRight");
  await cards.first().locator('[aria-label="第 2 条"][aria-pressed="true"]').waitFor();
  await page.keyboard.press("Escape");
  await cards.first().locator(summary + ":focus").waitFor();
  await first.click();
  assert.ok(await page.locator(".new-task-home__field textarea").inputValue());
  await page.close();

  const touch = await open(url, { hasTouch: true });
  await touch.locator(summary).first().tap();
  await touch.locator('.folder-surface[aria-hidden="false"] .folder-close').tap();
  await touch.locator(summary + '[aria-expanded="false"]').first().waitFor();
  assert.equal(await touch.locator(".new-task-home__field textarea").inputValue(), "");
  await touch.close();
  console.log("Whole-card hover, keyboard, quick click and touch ✓");
}

async function chapter(number, positions) {
  const page = await open("ascstudio-pc/?chapter=" + number);
  const app = page.frameLocator("#demo-frame");
  const position = page.locator("#note-position");
  for (const label of positions) {
    await page.locator(label === positions[0] ? "#cover-enter" : "#note-next").click();
    if (label === "设计点 1.1") {
      await app.locator('.is-error-learning .folder-surface[aria-hidden="false"]').waitFor();
      await app.locator('.is-error-learning [aria-label="第 2 条"][aria-pressed="true"]').waitFor();
    }
    if (label === "设计点 1.2") {
      assert.equal(await page.locator("#note-text strong").textContent(), "可视化连线");
      for (const field of ["parallel-strategy", "data-parallel"]) {
        await app.locator(".sky-drag").waitFor();
        await app.locator(`[data-field="${field}"][aria-pressed="true"]`).waitFor();
      }
    }
    if (label === "设计点 1.3") {
      const input = app.locator('.composer textarea[aria-label="继续提问"]');
      await app.locator('.composer .send-button:enabled').waitFor();
      const prompt = await input.inputValue();
      assert.match(prompt, /我会 Python.*每天只有 15 分钟/);
      const sent = app.locator(".user-message .user-bubble").filter({ hasText: prompt });
      await sent.waitFor();
      assert.equal(await input.inputValue(), "");
      await app.locator(".assistant-message .extra-message").waitFor();
      await app.locator('[data-learning-step="model-signature"].is-proposed-add').waitFor();
      await app.locator('[data-learning-step="model-signature"].is-proposal-accepted').waitFor();
      assert.equal(await sent.count(), 1);
    }
    await page.locator("#showcase:is([data-playback=done],[data-playback=retry],[data-playback=manual])").waitFor();
    assert.equal(await page.locator("#showcase").getAttribute("data-playback"), "done", label);
    assert.equal(await position.textContent(), label);
    if (label === "设计点 1.1") assert.ok(await app.locator(".new-task-home__field textarea").inputValue());
    if (label === "设计点 1.2") {
      const goal = app.locator(".sky-composer textarea");
      assert.match(await goal.inputValue(), /模型训练.*设计并行策略.*理解数据并行/);
      assert.ok(await goal.isEditable());
    }
    if (label === "设计点 1.4") await app.locator(".og-input-practice .is-pass:visible").waitFor();
    if (label === "设计点 1.5") await app.locator(".is-conversation-floating").waitFor();
    if (label === "设计点 1.6") assert.match(await app.locator(".tw-area-composer textarea").inputValue(), /Top 1.*Top 3/);
    if (label === "设计点 2.2") assert.match(await app.locator(".cm-code-editor:visible").inputValue(), /index >= total/);
    if (label === "设计点 2.3") await app.locator(".community-entry-button:visible").waitFor();
    if (label === "设计点 3.4") await app.locator('[data-time="19:00"].is-active').waitFor();
    console.log(label, "✓");
  }
  const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => /session|knowledge-pocket|ascstudio-mini/.test(k)));
  assert.deepEqual(keys, []);
  await page.close();
}

async function controls() {
  const page = await open("developer-learning.html#14", { viewport: { width: 1024, height: 680 } });
  const shell = page.frameLocator("#studio-layer iframe");
  const inner = shell.frameLocator("#demo-frame");
  const status = name => shell.locator("#showcase[data-playback=" + name + "]").waitFor();
  const play = shell.locator("#note-play");
  await shell.locator("#guide-cursor.pressed").waitFor();
  await play.click();
  await status("paused");
  await play.click();
  await page.keyboard.press("PageDown");
  await status("running");
  await page.waitForURL("**#15");
  await inner.locator(".tw-area-composer textarea").click();
  await status("manual");
  await page.keyboard.type("Top 1");
  await page.keyboard.press("ArrowLeft");
  assert.equal(new URL(page.url()).hash, "#15");
  await page.keyboard.press("PageUp");
  await page.waitForURL("**#14");
  await status("done");
  // The demonstration's synthetic drag must not reveal the presentation UI.
  assert.equal(await page.locator("#controls.show").count(), 0);
  await page.mouse.move(512, 670);
  await page.locator("#controls.show").waitFor();
  assert.equal(await page.locator("#counter").textContent(), "14 / 39");
  const bar = await page.locator("#controls").boundingBox();
  const composer = await inner.locator(".is-composer-only .composer").boundingBox();
  assert.ok(composer.y + composer.height < bar.y);
  await page.mouse.move(1020, 340);
  await page.locator("#navDots.show").waitFor();
  assert.equal(await page.locator("#controls.show").count(), 0);
  await page.mouse.move(512, 340);
  assert.equal(await page.locator("#navDots.show").count(), 0);
  await play.click();
  await status("running");
  await page.mouse.move(512, 670);
  await page.locator("#nextBtn").click();
  await page.waitForURL("**#15");
  await shell.locator("#note-next").click();
  await page.waitForURL("**#16");
  await page.locator("#studio-layer").waitFor({ state: "detached" });
  await page.close();
  const reduced = await open("ascstudio-pc/#chapter-1-point-and-say", { reducedMotion: "reduce" });
  await reduced.locator("#showcase[data-playback=ready]").waitFor();
  await reduced.locator("#note-play").click();
  await reduced.locator("#showcase[data-playback=done]").waitFor();
  await reduced.close();
  console.log("Playback controls, manual takeover, report boundary and reduced motion ✓");
}

async function handoffControls() {
  const page = await open("developer-learning.html#33", { viewport: { width: 960, height: 640 } });
  const shell = page.frameLocator("#studio-layer iframe");
  await shell.locator("#showcase[data-view=stage]").waitFor();
  const toolbar = shell.frameLocator("#demo-frame").locator("#review-toolbar");
  await toolbar.waitFor({ state: "attached" });
  await page.mouse.move(480, 620);
  await page.locator("#controls.show").waitFor();
  assert.equal(await toolbar.isVisible(), false);
  const note = await shell.locator("#design-note").boundingBox();
  const bar = await page.locator("#controls").boundingBox();
  assert.ok(note.y + note.height < bar.y);
  for (const [button, hash] of [["next", "33-handoff"], ["next", "34"], ["prev", "33-handoff"], ["prev", "33"]]) {
    await page.locator("#" + button + "Btn").click();
    await page.waitForURL("**#" + hash, { waitUntil: "commit" });
    assert.equal(await page.locator("#counter").textContent(), hash.slice(0, 2) + " / 39");
  }
  await page.locator("#ovBtn").click();
  await page.locator("body.overview .slide[data-point=edit]").click();
  await page.waitForURL("**#23");
  await shell.locator("#showcase[data-view=stage]").waitFor();
  await page.close();
  console.log("Report pager, phone handoff in both directions and overview jump ✓");
}

async function overviewScope() {
  const page = await open("developer-learning.html#33-handoff", { reducedMotion: "reduce" });
  const shell = page.frameLocator("#studio-layer iframe");
  const mini = shell.frameLocator("#demo-frame");
  const fullDeck = async () => {
    await page.locator("body.overview").waitFor();
    assert.equal(await page.locator("#deck .slide").count(), 39);
    assert.equal(await page.locator("#studio-layer").count(), 0);
  };
  for (const key of ["Shift+KeyO", "o"]) {
    await shell.locator("#showcase[data-view=stage]").waitFor();
    assert.equal(await shell.locator("#note-position").textContent(), "3.3 · 接续");
    assert.equal(await mini.locator(".review-overview-card").count(), 0);
    await mini.locator("#review-title").click();
    await page.keyboard.press(key);
    await fullDeck();
    await page.keyboard.press("Escape");
    await page.waitForURL("**#33-handoff");
  }
  await shell.locator("#showcase[data-view=stage]").waitFor();
  // Exercise the embedded overview request independently of the keyboard handler.
  await mini.locator("#review-overview-toggle").dispatchEvent("click");
  await fullDeck();
  await page.locator(".slide[data-point=discover]").click();
  await page.waitForURL("**#36");
  const search = mini.locator("#knowledge-search");
  await search.click();
  await page.keyboard.press("Shift+KeyO");
  assert.equal(await search.inputValue(), "O");
  assert.equal(await page.locator("body.overview").count(), 0);
  await page.close();

  const touch = await open("developer-learning.html#33", {
    hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 },
  });
  await touch.frameLocator("#studio-layer iframe").locator("#showcase[data-view=stage]").waitFor();
  await touch.touchscreen.tap(195, 834);
  await touch.locator("#controls.show #ovBtn").tap();
  await touch.locator("body.overview .slide[data-point=recommend]").tap();
  await touch.waitForURL("**#10");
  await touch.close();

  const demo = await open("ascstudio-pc/#chapter-3-mobile-short-read");
  await demo.locator("#showcase[data-view=stage]").waitFor();
  await demo.mouse.move(640, 700);
  await demo.frameLocator("#demo-frame").locator("#review-overview-toggle").click();
  await demo.locator("#chapter-menu").waitFor();
  assert.equal(await demo.locator("#chapter-menu [data-point]").count(), 17);
  await demo.locator('#chapter-menu [data-point="0:0"]').click();
  await demo.waitForURL("**#chapter-1-recommend");
  await demo.close();

  const standalone = await open("ascstudio-mini/#review-instant");
  await standalone.locator("#review-title").click();
  await standalone.keyboard.press("o");
  await standalone.locator("#review-overview").waitFor();
  assert.equal(await standalone.locator(".review-overview-card").count(), 7);
  await standalone.close();
  console.log("Full report, touch navigation, embedded shortcut and standalone overview scopes ✓");
}

try {
  const labels = (chapter, count) => Array.from({ length: count }, (_, i) => "设计点 " + chapter + "." + (i + 1));
  const mobile = labels(3, 6);
  mobile.splice(3, 0, "3.3 · 接续");
  const checks = [homeFolders, () => chapter(1, labels(1, 6)), () => chapter(2, labels(2, 5)), () => chapter(3, mobile), controls];
  // On Pages, parallel cold loads compete with the demo's loading deadline.
  if (new URL(base).protocol === "https:") {
    for (const check of checks) await check();
  } else await Promise.all(checks.map(check => check()));
  await handoffControls();
  await overviewScope();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
