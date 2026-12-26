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

async function chapter(number, positions) {
  const page = await open("ascstudio-pc/?chapter=" + number);
  const app = page.frameLocator("#demo-frame");
  const position = page.locator("#note-position");
  for (const label of positions) {
    await page.locator(label === positions[0] ? "#cover-enter" : "#note-next").click();
    await page.locator("#showcase:is([data-playback=done],[data-playback=retry],[data-playback=manual])").waitFor();
    assert.equal(await page.locator("#showcase").getAttribute("data-playback"), "done", label);
    assert.equal(await position.textContent(), label);
    if (label === "设计点 1.1") assert.ok(await app.locator(".new-task-home__field textarea").inputValue());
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

try {
  const labels = (chapter, count) => Array.from({ length: count }, (_, i) => "设计点 " + chapter + "." + (i + 1));
  const mobile = labels(3, 6);
  mobile.splice(3, 0, "3.3 · 接续");
  await Promise.all([chapter(1, labels(1, 6)), chapter(2, labels(2, 5)), chapter(3, mobile), controls()]);
  await handoffControls();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
