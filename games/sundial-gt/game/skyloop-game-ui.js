// Skyloop game UI v1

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

// scripts/game-ui-content.mjs
function uiText(value, limit) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}
function normalizeFields(fields) {
  if (!Array.isArray(fields)) return [];
  const unique = /* @__PURE__ */ new Map();
  for (const field of fields.slice(0, 6)) {
    const normalized = normalizeField(field);
    if (normalized && !unique.has(normalized.id)) unique.set(normalized.id, normalized);
  }
  return [...unique.values()];
}
function normalizeField(field) {
  const id = uiText(field?.id, 40);
  const label = uiText(field?.label, 80);
  if (!id || !label) return void 0;
  const { kind, value } = field;
  if (kind === "toggle" && typeof value === "boolean") return { id, label, kind, value };
  if (kind === "range") {
    const { min, max, step = 1 } = field;
    if (![min, max, value, step].every(Number.isFinite) || min >= max || step <= 0) return;
    return { id, label, kind, min, max, step, value: Math.min(max, Math.max(min, value)) };
  }
  if (kind === "choice" && Array.isArray(field.options)) {
    const options = field.options.slice(0, 8).map((option) => ({ value: uiText(option?.value, 60), label: uiText(option?.label, 80) })).filter((option) => option.value && option.label);
    if (options.some((option) => option.value === value))
      return { id, label, kind, value, options };
  }
}
function renderField(field, id, change) {
  const row = document.createElement("div");
  row.className = `skyloop-ui-field skyloop-ui-${field.kind}`;
  const label = document.createElement("label");
  label.htmlFor = id;
  label.textContent = field.label;
  if (field.kind === "choice") {
    const select = document.createElement("select");
    select.id = id;
    for (const option of field.options) select.add(new Option(option.label, option.value));
    select.value = field.value;
    select.addEventListener("change", () => change(field.id, select.value));
    row.append(label, select);
    return row;
  }
  const input = document.createElement("input");
  input.id = id;
  if (field.kind === "toggle") {
    input.type = "checkbox";
    input.checked = field.value;
    input.addEventListener("change", () => change(field.id, input.checked));
    row.append(input, label);
    return row;
  }
  input.type = "range";
  input.min = String(field.min);
  input.max = String(field.max);
  input.step = String(field.step);
  input.value = String(field.value);
  const value = document.createElement("span");
  value.setAttribute("aria-hidden", "true");
  value.className = "skyloop-ui-range-value";
  const updateValue = () => {
    value.textContent = input.value;
    if (!CSS.supports("accent-color", "auto")) {
      const progress = 100 * (input.valueAsNumber - field.min) / (field.max - field.min);
      input.style.setProperty("--skyloop-ui-range-fill", `${progress}%`);
    }
  };
  updateValue();
  input.addEventListener("input", () => {
    updateValue();
    change(field.id, input.valueAsNumber);
  });
  row.append(label, value, input);
  return row;
}
function renderGameUiContent(panel, idPrefix, command, change) {
  const content = document.createElement("div");
  content.className = "skyloop-ui-content";
  if (panel.text) {
    const text = document.createElement("p");
    text.textContent = panel.text;
    content.append(text);
  }
  for (const [index, field] of panel.fields.entries()) {
    content.append(renderField(field, `${idPrefix}-${index}`, change));
  }
  const actions = document.createElement("div");
  actions.className = "skyloop-ui-actions";
  for (const action of ["primary", "settings", "restart"]) {
    const label = panel[`${action}Label`];
    if (!label) continue;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.skyloopAction = action;
    button.textContent = label;
    button.prepend(mark(action === "primary" ? panel.fields.length ? "done" : "play" : action));
    button.addEventListener("click", () => command(action));
    actions.append(button);
  }
  content.append(actions);
  return content;
}

// scripts/game-ui-styles.mjs
var gameUiStyles = frameStyles + `
  .skyloop-game-ui p{margin:0;line-height:1.5;}
  .skyloop-game-ui .skyloop-ui-content,.skyloop-game-ui .skyloop-ui-actions{display:grid;gap:.7rem;grid-template-columns:minmax(0,1fr)}
  .skyloop-game-ui .skyloop-ui-actions:has(:nth-child(3)){grid-template-columns:minmax(0,1.12fr) minmax(0,1fr)}
  .skyloop-game-ui .skyloop-ui-actions [data-skyloop-action=primary]{grid-column:1/-1}
  dialog.skyloop-game-ui select{display:block;font-size:1rem}
  .skyloop-game-ui input{accent-color:var(--ui-accent)}
  .skyloop-game-ui .skyloop-ui-field{border-top:1px solid var(--ui-border);padding-top:.5rem;display:grid;gap:.25rem;text-align:start;grid-template-columns:minmax(0,1fr)}
  .skyloop-game-ui .skyloop-ui-toggle{grid-template-columns:minmax(0,1fr) auto;gap:.7rem;align-items:center}
  .skyloop-game-ui .skyloop-ui-toggle label{grid-area:1/1;display:flex;align-items:center;min-height:48px;cursor:pointer}
  .skyloop-game-ui .skyloop-ui-toggle input{grid-area:1/2;cursor:pointer;margin:0;width:1.5rem;height:1.5rem}
  @media not (forced-colors:active){
    .skyloop-game-ui .skyloop-ui-toggle input{
      box-sizing:border-box;appearance:none;width:46px;height:28px;
      display:flex;align-items:center;padding:3px;border-radius:2rem;
      border:1px solid var(--ui-border);background:#657991;
    }
    .skyloop-game-ui .skyloop-ui-toggle input::before{content:"";background:#fff;width:20px;height:20px;border-radius:50%;box-shadow:0 2px 2px #0004}
    .skyloop-game-ui .skyloop-ui-toggle input:checked{justify-content:flex-end;background:var(--ui-button)}
    .skyloop-game-ui .skyloop-ui-toggle input:checked::before{background:var(--ui-button-text)}
  }
  .skyloop-game-ui .skyloop-ui-range{grid-template-columns:minmax(0,1fr) auto}
  .skyloop-game-ui .skyloop-ui-range-value{font-variant-numeric:tabular-nums;color:var(--ui-text)}
  .skyloop-game-ui input[type="range"]{grid-column:1/-1;box-sizing:border-box;width:100%;min-width:0;min-height:48px;margin:0}
  @supports not (accent-color: auto) {
    .skyloop-game-ui input[type="range"] { appearance: none; background: transparent; }
    .skyloop-game-ui input[type="range"]::-webkit-slider-runnable-track {
      height: .375rem;
      border-radius: 1rem;
      background: linear-gradient(to right, var(--ui-accent) var(--skyloop-ui-range-fill, 0%), var(--ui-border) 0);
    }
    .skyloop-game-ui input[type="range"]:dir(rtl)::-webkit-slider-runnable-track {
      background: linear-gradient(to left, var(--ui-accent) var(--skyloop-ui-range-fill, 0%), var(--ui-border) 0);
    }
    .skyloop-game-ui input[type="range"]::-webkit-slider-thumb {
      appearance: none;
      width: 1.25rem;
      height: 1.25rem;
      margin-top: -.4375rem;
      border-radius: 50%;
      background: var(--ui-accent);
    }
  }
`;

// scripts/game-ui-shell.mjs
var nextDialogId = 0;
var renderer;
function loadRenderer() {
  renderer ??= import("./skyloop-results-a2ui-v1.js").catch((error) => {
    renderer = void 0;
    throw error;
  });
  return renderer;
}
function installStyles() {
  if (document.querySelector("style[data-skyloop-game-ui]")) return;
  const style = document.createElement("style");
  style.dataset.skyloopGameUi = "";
  style.textContent = gameUiStyles;
  document.head.append(style);
}
function createGameUi(options = {}) {
  const fields = normalizeFields(options.settings?.fields);
  const screens = {
    start: typeof options.start?.onPlay === "function" ? options.start : void 0,
    pause: typeof options.pause?.onResume === "function" ? options.pause : void 0,
    settings: fields.length && typeof options.settings?.onChange === "function" ? options.settings : void 0
  };
  let active;
  function dismiss() {
    const previous = active;
    if (!previous) return;
    active = void 0;
    previous.dialog.close();
    previous.dialog.remove();
  }
  function show(screen, returnTo) {
    const config = screens[screen];
    if (!config || window.__skyloopPreviewSession?.version === 1) return false;
    if (active?.screen === screen && active.returnTo === returnTo && active.dialog.open)
      return true;
    installStyles();
    const dialog = active?.dialog ?? document.createElement("dialog");
    dialog.className = "skyloop-game-ui skyloop-arcade";
    dialog.dataset.skyloopArt = uiText(options.art, 20);
    dialog.dataset.skyloopScreen = screen;
    dialog.setAttribute("closedby", screen === "start" ? "none" : "closerequest");
    const id = `skyloop-ui-${++nextDialogId}`;
    const heading = document.createElement("h1");
    heading.id = id;
    heading.textContent = uiText(config.title, 100) || {
      start: uiText(options.title, 100) || "Ready to play",
      pause: "Paused",
      settings: "Settings"
    }[screen];
    dialog.setAttribute("aria-labelledby", id);
    const panel = {
      text: screen === "start" ? uiText(config.text, 240) : "",
      fields: screen === "settings" ? fields : [],
      primaryLabel: {
        start: uiText(config.playLabel, 60) || "Play",
        pause: uiText(config.resumeLabel, 60) || "Resume",
        settings: uiText(config.doneLabel, 60) || "Done"
      }[screen],
      settingsLabel: screen !== "settings" && screens.settings ? uiText(screens.settings.label, 60) || "Settings" : "",
      restartLabel: screen === "pause" && typeof config.onRestart === "function" ? uiText(config.restartLabel, 60) || "Restart" : ""
    };
    const presentation = { dialog, screen, returnTo };
    active = presentation;
    const command = (action) => {
      if (active !== presentation) return;
      if (action === "settings" && panel.settingsLabel) {
        show("settings", screen);
        return;
      }
      if (action === "restart" && panel.restartLabel) {
        dismiss();
        config.onRestart();
        return;
      }
      if (action !== "primary") return;
      if (screen === "settings" && returnTo) {
        show(returnTo);
        return;
      }
      dismiss();
      if (screen === "start") config.onPlay();
      if (screen === "pause") config.onResume();
      if (screen === "settings") config.onClose?.();
    };
    let interacted = false;
    const change = (key, value) => {
      if (active !== presentation || screen !== "settings") return;
      const field = fields.find((entry) => entry.id === key);
      if (!field || field.value === value) return;
      interacted = true;
      field.value = value;
      config.onChange(key, value);
    };
    const fallback = renderGameUiContent(panel, `${id}-html`, command, change);
    for (const event of ["pointerdown", "keydown"]) {
      fallback.addEventListener(
        event,
        () => {
          interacted = true;
        },
        { capture: true, once: true }
      );
    }
    const enhancement = document.createElement("div");
    enhancement.hidden = true;
    dialog.replaceChildren(
      ...arcadeFrame(screen === "settings" ? null : options, heading, fallback, enhancement)
    );
    dialog.scrollTop = 0;
    dialog.oncancel = (event) => {
      event.preventDefault();
      if (screen !== "start") command("primary");
    };
    if (!dialog.open) {
      document.body.append(dialog);
      dialog.showModal();
    } else {
      fallback.querySelector(screen === "settings" ? "input,select" : '[data-skyloop-action="primary"]').focus({ preventScroll: true });
    }
    loadRenderer().then(async ({ mountGameUi }) => {
      if (active !== presentation || interacted) {
        enhancement.remove();
        return;
      }
      const surface = await mountGameUi(enhancement, panel, `${id}-a2ui`, command, change);
      const focus = document.activeElement;
      const focusedAction = focus?.dataset?.skyloopAction;
      const firstField = screen === "settings" && focus === fallback.querySelector("input,select");
      if (active !== presentation || interacted || fallback.contains(focus) && !focusedAction && !firstField) {
        enhancement.remove();
        return;
      }
      enhancement.hidden = false;
      fallback.remove();
      if (firstField) surface.querySelector("input,select")?.focus({ preventScroll: true });
      if (focusedAction)
        surface.querySelector(`[data-skyloop-action="${focusedAction}"]`)?.focus();
    }).catch(() => enhancement.remove());
    return true;
  }
  return {
    showStart: () => show("start"),
    showPause: () => show("pause"),
    showSettings: () => show("settings"),
    dismiss
  };
}
export {
  createGameUi
};
