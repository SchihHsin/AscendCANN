// One cancellable performance per design point. All actions use the live controls
// in an isolated preview. Only the presenter can change the page.
const cancelled = Symbol("cancelled");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const visible = node => node.getClientRects().length && !node.closest("[hidden]");
const center = rect => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

export function walkthrough({ frame, id, cursor, progress, onState }) {
  const doc = frame.contentDocument;
  const listeners = new AbortController();
  const { signal } = listeners;
  let status, activeDrag, elapsed = 0, last = null;

  function state(next) {
    status = next;
    cursor.hidden = !["running", "paused"].includes(next) || !last;
    onState(next);
  }
  function stop() {
    listeners.abort();
    if (activeDrag) pointer(activeDrag, "cancel", last);
    activeDrag = null;
    cursor.classList.remove("pressed");
    cursor.hidden = true;
  }
  function takeOver(event) {
    if (!event.isTrusted || signal.aborted || !["running", "paused", "ready"].includes(status)) return;
    stop();
    state("manual");
  }
  function listen(root) {
    for (const type of ["pointerdown", "wheel", "beforeinput", "touchstart"]) {
      root.addEventListener(type, takeOver, { capture: true, passive: true, signal });
    }
    root.addEventListener("keydown", e => {
      if (!e.defaultPrevented && !["PageUp", "PageDown", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) takeOver(e);
    }, { signal });
  }
  listen(doc);

  function assertActive() {
    if (signal.aborted || frame.contentDocument !== doc) throw cancelled;
  }
  async function wait(ms, paint) {
    let passed = 0, previous = performance.now();
    while (passed < ms) {
      const time = await new Promise(requestAnimationFrame);
      assertActive();
      if (status === "running" && !document.hidden) {
        const delta = Math.max(0, Math.min(65, time - previous));
        passed += delta;
        elapsed += delta;
        progress.style.transform = 'scaleX(' + Math.min(.97, elapsed / duration) + ')';
        paint?.(Math.min(1, passed / ms));
      }
      previous = time;
    }
  }
  const find = (selector, text = "", root = doc) =>
    [...root.querySelectorAll(selector)].find(el => visible(el) && (!text || el.textContent.includes(text)));
  async function get(selector, text, root) {
    for (let i = 0; i < 50; i++) {
      assertActive();
      const result = find(selector, text, root);
      if (result && !result.disabled) return result;
      await wait(65);
    }
    throw new Error("Missing walkthrough target: " + selector);
  }
  function pointer(el, type, position) {
    const win = el.ownerDocument.defaultView;
    el.dispatchEvent(new win.PointerEvent("pointer" + type, {
      view: win, bubbles: true, cancelable: true, pointerType: "mouse", button: 0, isPrimary: true,
      buttons: type === "down" || (type === "move" && activeDrag) ? 1 : 0, pointerId: 912,
      clientX: position.x, clientY: position.y,
    }));
  }
  function draw(p) {
    last = p;
    cursor.hidden = false;
    cursor.style.transform = 'translate3d(' + (p.x - 8) + 'px,' + (p.y - 8) + 'px,0)';
  }
  async function move(to, ms = 590) {
    const from = last || { x: to.x - 24, y: to.y + 32 };
    await wait(ms, t => {
      const v = reducedMotion.matches ? 1 : t * t * (3 - 2 * t);
      draw({ x: from.x + (to.x - from.x) * v, y: from.y + (to.y - from.y) * v });
      if (activeDrag) pointer(activeDrag, "move", last);
    });
  }
  // The phone chapter embeds the desktop app at a different scale.
  function targetPoint(el) {
    const pos = center(el.getBoundingClientRect());
    if (el.ownerDocument === doc) return pos;
    const nested = el.ownerDocument.defaultView.frameElement;
    const r = nested.getBoundingClientRect();
    return { x: r.left + pos.x * r.width / nested.offsetWidth, y: r.top + pos.y * r.height / nested.offsetHeight };
  }
  async function show(el, ms) {
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    await wait(100);
    await move(targetPoint(el), ms);
    await wait(240);
  }
  async function tap(el, ms) {
    await show(el, ms);
    cursor.classList.add("pressed");
    await wait(160);
    if (!el.isConnected) throw new Error("Walkthrough target changed");
    el.click();
    await wait(200);
    cursor.classList.remove("pressed");
    await wait(350);
  }
  async function click(selector, text, root) {
    await tap(await get(selector, text, root));
  }
  async function drag(el, destination, ms) {
    cursor.classList.add("pressed");
    activeDrag = el;
    pointer(el, "down", last);
    await wait(240);
    await move(destination, ms);
    await wait(320);
    pointer(el, "up", last);
    activeDrag = null;
    cursor.classList.remove("pressed");
  }
  async function type(field, text, suffix = "", prefix = "") {
    const win = field.ownerDocument.defaultView;
    const set = Object.getOwnPropertyDescriptor(win.HTMLTextAreaElement.prototype, "value").set;
    for (let i = 1; i <= text.length; i++) {
      await wait(48);
      set.call(field, prefix + text.slice(0, i) + suffix);
      field.dispatchEvent(new win.Event("input", { bubbles: true }));
    }
  }
  async function desktop() {
    const child = await get("#desktop-demo-frame");
    for (let i = 0; i < 95; i++) {
      if (child.contentDocument?.querySelector(".app-frame")) {
        listen(child.contentDocument);
        return child.contentDocument;
      }
      await wait(70);
    }
    throw new Error("Desktop preview did not load");
  }
  async function scrollPhone() {
    const pane = await get("#screen");
    const end = Math.max(0, pane.scrollHeight - pane.clientHeight);
    const start = pane.scrollTop;
    await wait(1750, t => { pane.scrollTop = start + (end - start) * t * (2 - t); });
  }

  const actions = {
    async recommend() {
      const folder = await get(".new-task-home__card-summary.is-error-learning");
      const card = folder.closest("article");
      if (folder.getAttribute("aria-expanded") !== "true") {
        await show(folder);
        pointer(folder, "move", last);
        await get('.folder-surface[aria-hidden="false"]', "", card);
        await wait(540);
      }
      await click('[aria-label="下一条"]', "", card);
      await click(".new-task-home__card-continue", "填入目标", card);
      await show(await get(".new-task-home__field textarea"));
    },
    async "related-exploration"() {
      await click('[data-field="training-topic"]');
      // Draw each link on the live star map. The map writes the prompt itself.
      for (const field of ["parallel-strategy", "data-parallel"]) {
        await wait(260);
        const source = await get(".sky-node.core");
        const target = await get(`[data-field="${field}"]`);
        await move(targetPoint(source.querySelector(".sky-sun")), 500);
        await drag(source, targetPoint(target.querySelector(".sky-sun")), 1150);
        await get(`[data-field="${field}"][aria-pressed="true"]`);
        await wait(520);
      }
      await move(targetPoint(await get(".sky-composer textarea")), 650);
    },
    async "co-create"() {
      const input = await get('.composer textarea[aria-label="继续提问"]');
      const prompt = input.value.trim();
      await show(input);
      await wait(1150);
      await tap(await get('button[type="submit"][aria-label="发送消息"]', "", input.form), 720);

      // Hand the pointer to the canvas while the agent explains the changes.
      cursor.hidden = true;
      last = null;
      await get(".user-message .user-bubble", prompt);
      await get(".assistant-message .extra-message");
      await wait(1000);
      const step = '[data-learning-step="model-signature"]';
      const node = await get(`body:not(:has(.lh-agent-flight)) ${step}.is-proposed-add`);
      const accept = await get(".lh-draft-node-actions button", "采纳", node.parentElement);
      await move(targetPoint(node), 400);
      await tap(accept, 640);
      await get(`${step}.is-proposal-accepted`);
    },
    async "resnet-path"() {
      // First focus the exercise in the same canvas, then run its local shape check.
      (await get('[aria-label="聚焦动手练习"]')).click();
      await wait(540);
      if (frame.clientHeight < 800) {
        (await get('[aria-label="缩小画布"]')).click();
        await wait(180);
      }
      for (const [index, axis] of [2, 0, 1].entries()) {
        const select = await get('.og-axis-selects select[aria-label^="输出轴 ' + index + '"]');
        await show(select, 330);
        select.value = axis;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await wait(160);
      }
      const batch = await get(".og-batch input");
      if (!batch.checked) await tap(batch, 360);
      await click(".og-practice-actions .lh-button", "运行形状检查");
      await show(await get(".og-input-practice .lh-inline-result"), 300);
    },
    async "composer-layout"() {
      const form = await get(".conversation-panel .composer");
      const r = form.getBoundingClientRect();
      draw({ x: r.x + r.width * .68, y: r.y + 3 });
      await wait(840);
      await drag(form, { x: frame.clientWidth * .53, y: frame.clientHeight - 98 }, 1540);
      await get(".workspace-grid.is-conversation-floating");
      await wait(550);
    },
    async "point-and-say"() {
      await click(".tw-point-mode");
      const layer = await get(".tw-area-select-layer");
      const box = (await get(".og-score-output")).getBoundingClientRect();
      await move({ x: box.left - 4, y: box.top - 4 });
      await drag(layer, { x: box.right + 4, y: box.bottom + 4 }, 1020);
      cursor.hidden = true;
      const field = await get(".tw-area-composer textarea");
      await wait(440);
      await type(field, "这里的 Top 1 和 Top 3 有什么区别？");
    },
    async diagram() {
      await click(".proactive-cue-secondary", "定位尾块图解");
      await click("button", "访问边界", await get(".task-canvas"));
    },
    async edit() {
      await click(".cm-mode-selector button", "隔离示例副本");
      const editor = await get(".cm-code-editor");
      await show(editor);
      const original = editor.value;
      const anchor = "const int index = baseIndex + offset;\n";
      if (!original.includes(anchor)) throw new Error("Missing sample loop");
      const line = original.indexOf(anchor) + anchor.length;
      const guard = "    if (index >= total) break;\n";
      await type(editor, guard, original.slice(line), original.slice(0, line));
      editor.setSelectionRange(line, line + guard.length);
      editor.scrollTop = editor.scrollHeight;
    },
    async return() {
      await click(".cm-completion-trigger", "标记为已解决");
      const invite = await get(".community-entry-button", "生成草稿");
      await show(invite);
      await wait(1250);
    },
    async community() {
      await click(".rv-env-top");
      const fields = await get(".rv-env-fields");
      await show(fields);
    },
    async channels() {
      await click('.rv-platform[aria-label="预览GitCode"]');
      await wait(470);
      await click('.rv-platform[aria-label="预览CSDN"]');
    },
    async "desktop-handoff"() {
      const root = await desktop();
      await click(".pocket-save-action", "", root);
      await click('[aria-label="知识口袋"]', "", root);
      const item = await get(".pocket-item-select", "输入布局", root);
      if (item.getAttribute("aria-expanded") !== "true") await tap(item);
      await show(await get(".pocket-send-button", "", root));
    },
    async "instant-delivery"() {
      const service = await get(".service-chat");
      if (!reducedMotion.matches) {
        try {
          await wait(580, t => {
            service.style.opacity = t;
            service.style.transform = "translateY(" + (-22 * (1 - t) ** 2) + "px)";
          });
        } finally {
          service.style.removeProperty("transform");
          service.style.removeProperty("opacity");
        }
      }
      await show(service);
      await wait(640);
      await move(targetPoint(service.querySelector("strong") || service));
      await wait(940);
    },
    async "mobile-short-read"() {
      await click('#screen [data-route^="pocket-message/"]');
      await wait(740);
      await show(await get("#screen .primary-button", "我看懂了"));
    },
    async "understanding-handoff"() {
      const root = await desktop();
      const item = await get(".pocket-item-select", "输入布局", root);
      if (item.getAttribute("aria-expanded") !== "true") await tap(item);
      await wait(750);
    },
    async "weekly-review"() {
      if (!find('[data-topic="训练调优"].is-active')) await click('[data-topic="训练调优"]');
      await click('[data-time="19:00"]');
    },
    async "weekly-briefing"() {
      await show(await get(".brief-source"));
      cursor.hidden = true;
      await scrollPhone();
      await show(await get(".brief-card"));
    },
    async discover() {
      await click('[data-category="模型推理"]');
      await show(await get("#screen .knowledge-row"));
    },
  };
  const duration = ({ recommend: 6800, "related-exploration": 9600, "co-create": 10800, "resnet-path": 7300, "point-and-say": 6600, "composer-layout": 5000, "desktop-handoff": 6100 })[id] || 4900;
  async function perform() {
    try {
      if (id !== "instant-delivery") await wait(740);
      await actions[id]();
      await wait(600);
      doc.activeElement?.blur?.();
      cursor.hidden = true;
      progress.style.transform = "scaleX(1)";
      state("done");
    } catch (error) {
      if (error === cancelled) return;
      console.warn("Design point", id, error);
      stop();
      state("retry");
    }
  }
  state(reducedMotion.matches ? "ready" : "running");
  perform();
  return {
    stop,
    toggle() { state(status === "running" ? "paused" : "running"); },
    pause() { if (status === "running") state("paused"); },
  };
}
