// Skyloop game results v1

// scripts/arcade-art.mjs
function drawScene(c, art, hero, accent) {
  const night = art !== "dunes";
  const sky = c.createLinearGradient(0, 0, 0, 136);
  sky.addColorStop(0, night ? "#392969" : "#9cddd6");
  sky.addColorStop(0.5, night ? "#231b54" : "#ffde96");
  sky.addColorStop(1, night ? "#100d2f" : "#ff9a50");
  c.fillStyle = sky;
  c.fillRect(0, -168, 320, 472);
  function polygon(color, points) {
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    c.fill();
  }
  function circle(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  if (night) {
    c.fillStyle = "#b69aff20";
    for (let i = 0; i < 320; i += 21) {
      c.fillRect(2 + i, -168, 1, 472);
    }
    for (let i = -168; i < 304; i += 21) {
      c.fillRect(0, 6 + i, 320, 1);
    }
  } else {
    circle(247, 23, 36, "#fff8c554");
    circle(247, 23, 28, "#fff6c7");
    for (const [x, y] of [
      [-12, 42],
      [46, 28],
      [172, 51],
      [244, 40]
    ]) {
      polygon("#e58050", [
        [x - 16, 115],
        [x + 12, y + 22],
        [x + 19, y],
        [x + 48, y],
        [x + 57, y + 25],
        [x + 85, 115]
      ]);
      polygon("#ffb97a", [
        [x + 19, y],
        [x + 48, y],
        [x + 49, y + 5],
        [x + 18, y + 5]
      ]);
      polygon("#bb4c44", [
        [x + 48, y + 5],
        [x + 57, y + 25],
        [x + 85, 115],
        [x + 24, 115],
        [x + 45, y + 25]
      ]);
    }
    for (const [i, color] of ["#ffdc75", "#ffa23d", "#ef672c", "#a3392b", "#762432"].entries()) {
      const y = 94 + i * 9;
      polygon(color, [
        [0, y],
        [320, y - 30],
        [320, 304],
        [0, 304]
      ]);
    }
  }
  if (hero && typeof hero.draw === "function") {
    c.save();
    c.translate(167, 60);
    c.rotate(-0.17);
    polygon(accent, [
      [-153, 5],
      [-47, 2],
      [-55, 18],
      [-128, 21],
      [-98, 13]
    ]);
    polygon("#fff8c7", [
      [-124, 10],
      [-50, 6],
      [-56, 15]
    ]);
    hero.draw(c, 0, 0, 166, 166, 0);
    c.restore();
  } else if (art === "snake") {
    c.save();
    c.translate(56, 51);
    c.rotate(-0.1);
    for (const [i, cell] of [18, 19, 20, 11, 2, 3, 4, 13, 22, 23, 24, 25].entries()) {
      const x = cell % 9 * 21, y = Math.floor(cell / 9) * 21;
      c.fillStyle = i < 4 ? "#1285ff" : i < 7 ? "#23c7ff" : i < 10 ? "#32ece0" : "#61ffd0";
      c.shadowColor = c.fillStyle;
      c.shadowBlur = 11;
      c.beginPath();
      if (c.roundRect) c.roundRect(x, y, 19, 19, 5);
      else c.rect(x, y, 19, 19);
      c.fill();
      if (i === 11) {
        c.fillStyle = "#090a25";
        c.fillRect(x + 11, y + 3, 4, 4);
        c.fillRect(x + 11, y + 12, 4, 4);
      }
    }
    c.shadowColor = "#ffad23";
    c.shadowBlur = 30;
    circle(184, 51, 10, "#ffb83c");
    circle(184, 51, 7, "#ffe985");
    c.restore();
  } else {
    polygon(accent, [
      [120, -4],
      [149, -4],
      [176, 44],
      [152, 48]
    ]);
    polygon("#ff826c", [
      [172, -4],
      [201, -4],
      [168, 48],
      [145, 40]
    ]);
    circle(160, 68, 41, "#190e4666");
    circle(160, 64, 41, "#b45e28");
    circle(160, 60, 40, "#fff0a4");
    circle(160, 60, 35, "#ffba30");
    circle(160, 60, 30, "#e0811d");
    polygon(
      "#fff1a0",
      Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI * i / 5, r = i % 2 ? 12 : 26;
        return [160 + Math.sin(a) * r, 61 - Math.cos(a) * r];
      })
    );
  }
  for (const [x, y, r] of [
    [37, 44, 8],
    [56, 34, 5],
    [274, 28, 8],
    [285, 77, 5]
  ]) {
    polygon("#fffae3", [
      [x - r, y],
      [x - 2, y - 2],
      [x, y - r],
      [x + 2, y - 2],
      [x + r, y],
      [x + 2, y + 2],
      [x, y + r],
      [x - 2, y + 2]
    ]);
  }
}
function arcadeArt({ art, hero }) {
  const canvas = document.createElement("canvas");
  canvas.className = "skyloop-art";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = 640;
  canvas.height = 944;
  try {
    const c = canvas.getContext("2d");
    if (!c) return null;
    c.scale(2, 2);
    c.translate(0, 168);
    drawScene(c, art, hero, "#54fada");
    return canvas;
  } catch {
    return null;
  }
}

// scripts/arcade-frame.mjs
var marks = {
  play: "M6 4l13 8-13 8z",
  done: "m5 12 5 5 9-10",
  restart: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
  settings: "M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M9 4v4m7 2v4m-8 2v4",
  trophy: "M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 8 6 7m10-7h4q0 8-6 7m-4 2v6m-5 1h10",
  post: "M4 14v6h16v-6M12 15V3m-5 5 5-5 5 5"
};
function mark(name) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("class", "skyloop-mark");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", marks[name]);
  svg.append(path);
  return svg;
}
function arcadeFrame(options, heading, ...children) {
  const body = document.createElement("div");
  body.className = "skyloop-body";
  body.append(heading, ...children);
  const art = options && arcadeArt(options);
  if (!art) return [body];
  const picture = document.createElement("div");
  picture.className = "skyloop-picture";
  picture.append(art);
  return [picture, body];
}
var frameStyles = `
  dialog.skyloop-arcade {
    --ui-surface:var(--skyloop-ui-background,#142941);
    --ui-text:var(--skyloop-ui-text,#fff8e4);
    --ui-button:var(--skyloop-ui-button,#55efd2);
    --ui-button-text:var(--skyloop-ui-button-text,#0b2234);
    --ui-accent:var(--skyloop-ui-accent,var(--ui-button));
    --ui-border:var(--skyloop-ui-border,#ffffff38);
    --ui-font:var(--skyloop-ui-font,system-ui,sans-serif);
    --inset-x:max(12px,env(safe-area-inset-left),env(safe-area-inset-right));
    --inset-y:max(14px,env(safe-area-inset-top),env(safe-area-inset-bottom));
    box-sizing:border-box;position:fixed;inset:0;margin:auto;z-index:2147483647;
    width:min(22rem,calc(100% - 2 * var(--inset-x)));height:fit-content;
    max-width:none;max-height:calc(100% - 2 * var(--inset-y));
    max-height:calc(100dvh - 2 * var(--inset-y));padding:0;
    background:var(--ui-surface);color:var(--ui-text);
    color-scheme:var(--skyloop-ui-color-scheme,dark);
    border:2px solid var(--skyloop-ui-border,var(--ui-text));
    border-radius:var(--skyloop-ui-radius,1.5rem);
    box-shadow:0 5px #081323,0 18px 40px #03091257;
    font:500 1rem/1.35 var(--ui-font);text-align:center;
    overflow:auto;overflow-wrap:anywhere;overscroll-behavior:contain;
  }
  dialog.skyloop-arcade::backdrop{background:linear-gradient(#05112670,#030a19ad);backdrop-filter:blur(2px);overflow:hidden;overscroll-behavior:contain}
  dialog.skyloop-arcade [hidden]{display:none!important}
  .skyloop-arcade .skyloop-picture{position:relative;isolation:isolate;overflow:hidden}
  .skyloop-arcade .skyloop-picture::after{content:"";position:absolute;inset:0;background:var(--ui-surface);clip-path:polygon(0 88%,50% 99%,100% 88%,100% 100%,0 100%)}
  .skyloop-arcade .skyloop-picture canvas.skyloop-art{
    position:static;transform:none;display:block;border:none;box-shadow:none;opacity:1;
    border-radius:0;width:100%;height:auto;aspect-ratio:320 / 136;max-width:none;max-height:24vh;
    background:none;margin:0;padding:0;pointer-events:none;object-fit:cover;
  }
  .skyloop-arcade .skyloop-body{box-sizing:border-box;min-width:0;padding:1.1rem;position:relative}
  .skyloop-arcade :is(h1,h2){margin:0 0 1rem;color:var(--ui-text);font:italic 950 1.65rem/1.1 var(--ui-font);text-align:center;text-transform:uppercase;letter-spacing:-.035em;text-shadow:0 2px #0002;overflow-wrap:anywhere}
  .skyloop-arcade .skyloop-mark{display:inline-block;position:static;flex:none;width:1.1em;height:1.1em;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:2.5;pointer-events:none}
  .skyloop-arcade .skyloop-mark path{fill:none;stroke:inherit}
  dialog.skyloop-arcade :is(button,select) {
    position:static;display:flex;flex-flow:row wrap;align-items:center;justify-content:center;gap:.4rem;
    box-sizing:border-box;min-width:0;width:100%;min-height:48px;height:auto;margin:0;
    padding:.6rem .5rem;border:1px solid var(--ui-border);border-radius:.85rem;
    font:750 .94rem/1.25 var(--ui-font);letter-spacing:normal;
    background:linear-gradient(#ffffff0f,#ffffff0f),var(--ui-surface);
    color:var(--ui-text);box-shadow:0 2px #070d1938;touch-action:manipulation;
    white-space:normal;overflow-wrap:anywhere;cursor:pointer;transform:none;
  }
  dialog.skyloop-arcade button[data-skyloop-action=primary]{
    min-height:54px;margin-bottom:4px;background:var(--ui-button);
    color:var(--ui-button-text);border:2px solid #ffffff4d;
    font:italic 900 1.1rem/1.2 var(--ui-font);text-transform:uppercase;
    box-shadow:0 4px var(--ui-button),0 6px #051729a6,inset 0 -3px #00192c2e;
    box-shadow:0 4px color-mix(in srgb,var(--ui-button) 55%,#07172c),0 7px #04112060;
  }
  dialog.skyloop-arcade :is(button,input,select):focus-visible{outline:3px solid var(--ui-accent);outline-offset:3px}
  dialog.skyloop-arcade button:active{translate:0 2px;box-shadow:none}
  @media (min-width: 560px) and (max-height: 510px) {
    dialog.skyloop-arcade[open]:has(.skyloop-picture){display:grid;align-items:stretch;grid-template-columns:36% minmax(0,1fr);width:min(40rem,calc(100% - 2 * var(--inset-x)))}
    .skyloop-arcade .skyloop-picture canvas.skyloop-art{position:absolute;inset:0;height:100%;max-height:none;aspect-ratio:auto;object-fit:cover}
    .skyloop-arcade .skyloop-picture::after{display:none}
    .skyloop-arcade .skyloop-body{align-self:center;padding:1rem}
  }
  @media (max-width:559px) and (max-height:570px),(max-height:300px){
    dialog.skyloop-arcade[open]{display:block}
    .skyloop-arcade .skyloop-picture{display:none}
  }
  @media (prefers-reduced-motion:no-preference){
    dialog.skyloop-arcade[open]{animation:skyloop-arrive .21s cubic-bezier(.22,.8,.37,1.17)}
    @keyframes skyloop-arrive {from{transform:translateY(6px) scale(.97)}to{transform:none}}
  }
`;

// scripts/round-scores.mjs
function guardResultActivation(dialog) {
  if (!dialog.ownerDocument.defaultView?.PointerEvent) return;
  let pressedHere = false;
  dialog.addEventListener(
    "pointerdown",
    () => {
      pressedHere = true;
    },
    { capture: true, once: true }
  );
  dialog.addEventListener(
    "click",
    (event) => {
      if (pressedHere || !event.detail) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true }
  );
}
function createSessionScores() {
  const bests = /* @__PURE__ */ new Map();
  return (result) => {
    const { metric, value, step = 1 } = result ?? {};
    if (!["points", "metres"].includes(metric) || ![1, 10].includes(step) || !Number.isSafeInteger(value) || value < 0 || value > 1e7 || value % step !== 0)
      return;
    const key = metric + "/" + step;
    const previous = bests.get(key) ?? 0;
    const best = Math.max(value, previous);
    bests.set(key, best);
    return { metric, value, step, best, previous, record: value > previous };
  };
}
function attachBoard(container, score, labels, host = window) {
  if (!score || host.parent === host || host.location.search !== "?skyloop=game") return;
  const send = (action) => {
    try {
      host.parent.postMessage(
        {
          type: "skyloop-score-v1",
          action,
          metric: score.metric,
          step: score.step,
          value: score.value
        },
        "*"
      );
    } catch {
    }
  };
  const ready = (event) => {
    if (event.source !== host.parent || event.origin !== "null" || event.data?.type !== "skyloop-score-ready-v1" || event.data.metric !== score.metric || event.data.step !== score.step || !Number.isSafeInteger(event.data.max) || container.childElementCount)
      return;
    for (const [action, label] of [
      ["post", labels.post],
      ["board", labels.top]
    ]) {
      if (action === "post" && (score.value === 0 || score.value > event.data.max)) continue;
      const open = container.ownerDocument.createElement("button");
      open.type = "button";
      open.dataset.skyloopAction = action;
      open.append(labels.icon(action), label);
      open.addEventListener("click", () => send(action));
      container.append(open);
    }
    container.hidden = false;
  };
  host.addEventListener("message", ready);
  send("ready");
  return (replay) => {
    host.removeEventListener("message", ready);
    if (replay) send("replay");
  };
}

// scripts/game-results-shell.mjs
var dismissActive;
var rendererPromise;
var scoreRound = createSessionScores();
var styles = frameStyles + `
  dialog.skyloop-results{
    --ui-surface:var(--skyloop-results-background,var(--skyloop-ui-background,#142941));
    --ui-text:var(--skyloop-results-text,var(--skyloop-ui-text,#fff8e4));
    --ui-button:var(--skyloop-results-button,var(--skyloop-ui-button,#55efd2));
    --ui-button-text:var(--skyloop-results-button-text,var(--skyloop-ui-button-text,#0b2234));
  }
  .skyloop-results .skyloop-body h2{font-size:1.33rem;letter-spacing:-.01em;margin:0 0 .4rem}
  .skyloop-results skyloop-round-result{display:block}
  .skyloop-results p{color:var(--ui-text);text-align:center;font:850 1.25rem/1.3 var(--ui-font);margin:0 0 1rem;overflow-wrap:anywhere}
  .skyloop-results[data-short] p{font:italic 950 clamp(2.25rem,13vw,3.75rem)/1.04 var(--ui-font);letter-spacing:-.04em;font-variant-numeric:tabular-nums;text-shadow:0 3px #0002}
  .skyloop-results .skyloop-record{display:inline-flex;align-items:center;justify-content:center;gap:.35rem;max-width:100%;background:#ffd059;color:#352110;border:2px solid var(--ui-surface);border-radius:.6rem;padding:.32rem .85rem;transform:rotate(-4deg);font:900 italic .82rem/1.3 var(--ui-font);letter-spacing:.06em;text-transform:uppercase;margin:-.25rem 0 .8rem}
  .skyloop-results .skyloop-best{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:.5rem;margin:-.35rem 0 1.1rem;font:650 .88rem/1.3 var(--ui-font);color:var(--ui-text)}
  .skyloop-results .skyloop-best b{color:var(--ui-accent)}
  .skyloop-results .skyloop-board-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:.8rem}
  .skyloop-results .skyloop-board-actions button{width:auto;flex:1 1 6.75rem}
  @media (min-height:571px) {
    .skyloop-results .skyloop-picture+.skyloop-body .skyloop-record{margin-top:-2.3rem;vertical-align:top;position:relative;top:.35rem}
  }
`;
function text(value, limit) {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}
function loadRenderer() {
  rendererPromise ??= import("./skyloop-results-a2ui-v1.js").catch((error) => {
    rendererPromise = void 0;
    throw error;
  });
  return rendererPromise;
}
function decorate(button, result, labels) {
  button.dataset.skyloopAction = "primary";
  button.prepend(mark("restart"));
  if (!result?.previous) return;
  const line = document.createElement("div");
  line.className = "skyloop-best";
  const unit = result.metric === "metres" ? " m" : "";
  const best = result.record ? text(labels.previous, 40) || "Previous best" : text(labels.best, 40) || "Session best";
  line.textContent = best + " " + result.previous + unit;
  if (result.record) {
    const delta = document.createElement("b");
    delta.textContent = "+" + (result.value - result.previous) + unit;
    line.append(delta);
  }
  button.before(line);
}
function showGameResults(options) {
  const { title, score, replayLabel, onReplay, leaderboard, labels = {} } = options;
  if (typeof onReplay !== "function")
    throw new TypeError("Game results require a replay callback.");
  dismissActive?.();
  if (!document.querySelector("style[data-skyloop-results]")) {
    const style = document.createElement("style");
    style.dataset.skyloopResults = "";
    style.textContent = styles;
    document.head.append(style);
  }
  const preview = window.__skyloopPreviewSession?.version === 1;
  const result = preview ? void 0 : scoreRound(leaderboard);
  const roundScore = text(score, 120);
  const buttonLabel = text(replayLabel, 60) || "Play Again";
  const dialog = document.createElement("dialog");
  guardResultActivation(dialog);
  dialog.className = "skyloop-results skyloop-arcade";
  dialog.dataset.skyloopArt = text(options.art, 20);
  if (roundScore.length <= 8) dialog.dataset.short = "";
  dialog.setAttribute("aria-labelledby", "skyloop-results-title");
  dialog.setAttribute("closedby", "none");
  const heading = document.createElement("h2");
  heading.id = "skyloop-results-title";
  heading.textContent = text(title, 100) || "Round complete";
  const fallback = document.createElement("div");
  if (roundScore) {
    const summary = document.createElement("p");
    summary.textContent = roundScore;
    fallback.append(summary);
  }
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = buttonLabel;
  fallback.append(button);
  decorate(button, result, labels);
  const enhancement = document.createElement("div");
  const board = document.createElement("div");
  board.className = "skyloop-board-actions";
  board.hidden = enhancement.hidden = true;
  dialog.append(...arcadeFrame(options, heading, fallback, enhancement, board));
  if (result?.record) {
    const record = document.createElement("div");
    record.className = "skyloop-record";
    record.append(mark("trophy"), text(labels.record, 40) || "New best");
    heading.before(record);
  }
  const detach = attachBoard(board, result, {
    post: text(labels.post, 40) || "Post score",
    top: text(labels.top, 40) || "Top 10",
    icon: (action) => mark(action === "board" ? "trophy" : "post")
  });
  const dismiss = (replaying = false) => {
    if (dismissActive !== dismiss) return;
    dismissActive = void 0;
    detach?.(replaying);
    if (dialog.open && typeof dialog.close === "function") dialog.close();
    dialog.remove();
  };
  const replay = () => {
    if (dismissActive !== dismiss) return;
    dismiss(true);
    onReplay();
  };
  dismissActive = dismiss;
  dialog.addEventListener("cancel", (event) => event.preventDefault());
  button.addEventListener("click", replay);
  let interacted = false;
  for (const event of ["pointerdown", "keydown"])
    fallback.addEventListener(
      event,
      () => {
        interacted = true;
      },
      { capture: true, once: true }
    );
  document.body.append(dialog);
  if (typeof dialog.showModal === "function") dialog.showModal();
  else {
    dialog.setAttribute("open", "");
    button.focus({ preventScroll: true });
  }
  if (!preview) {
    loadRenderer().then(async ({ mountGameResults }) => {
      if (dismissActive !== dismiss || interacted) return;
      const replayButton = await mountGameResults(
        enhancement,
        { score: roundScore, replayLabel: buttonLabel },
        replay
      );
      if (dismissActive !== dismiss || interacted) {
        enhancement.remove();
        return;
      }
      decorate(replayButton, result, labels);
      const keepFocus = document.activeElement === button;
      enhancement.hidden = false;
      fallback.remove();
      if (keepFocus) replayButton.focus({ preventScroll: true });
    }).catch(() => enhancement.remove());
  }
  return () => dismiss();
}
export {
  showGameResults
};
