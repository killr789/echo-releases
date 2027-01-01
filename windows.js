const wins = [...document.querySelectorAll(".win")], tasks = document.querySelector(".tasks"), speech = document.querySelector(".speech");
const roomy = () => getComputedStyle(wins[0]).position === "absolute";
const isShut = (w) => w.hasAttribute("data-shut") && roomy();
let z = 10;

function front(win) {
  for (const w of wins) w.classList.toggle("on", w === win);
  if (win) win.style.zIndex = ++z;
  list();
}
function list() {
  tasks.replaceChildren(...wins.filter((w) => !w.gone).map((w) => {
    const b = document.createElement("button");
    b.textContent = w.querySelector("h2").textContent;
    b.className = w.classList.contains("on") && !isShut(w) ? "on" : "";
    b.onclick = () => (isShut(w) ? show(w) : w.classList.contains("on") ? hide(w) : front(w));
    return b;
  }));
  speech.hidden = !roomy() || wins.some((w) => !w.gone);
}
function show(w) { w.gone = false; w.removeAttribute("data-shut"); front(w); }
function hide(w) {
  w.setAttribute("data-shut", "");
  w.dispatchEvent(new Event("shut"));
  front(wins.filter((o) => !isShut(o)).sort((a, b) => b.style.zIndex - a.style.zIndex)[0]);
}
for (const w of wins) {
  const bar = w.querySelector(".bar");
  let x = 0, y = 0, from = null;
  w.gone = w.hasAttribute("data-shut");
  w.addEventListener("pointerdown", () => w.classList.contains("on") || front(w));
  w.querySelector(".min").onclick = () => hide(w);
  w.querySelector(".max").onclick = () => { w.classList.toggle("big"); front(w); };
  w.querySelector(".x").onclick = () => { w.gone = true; w.classList.remove("big"); hide(w); };
  bar.addEventListener("dblclick", (e) => e.target.closest("button") || w.classList.toggle("big"));
  bar.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button") || !roomy() || w.classList.contains("big")) return;
    from = [e.clientX - x, e.clientY - y];
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener("pointermove", (e) => {
    if (!from) return;
    [x, y] = [e.clientX - from[0], e.clientY - from[1]];
    w.style.translate = `${x}px ${y}px`;
  });
  for (const end of ["pointerup", "pointercancel"]) bar.addEventListener(end, () => { from = null; });
}
for (const b of document.querySelectorAll("[data-open]")) b.onclick = () => show(document.getElementById(b.dataset.open));
document.querySelector(".orb").onclick = () => wins.forEach((w) => ["w-game", "w-player"].includes(w.id) || show(w));
const clock = () => { document.querySelector(".taskbar time").replaceChildren(new Date().toTimeString().slice(0, 5), document.createElement("br"), new Date().toLocaleDateString("en-GB")); };
clock(); setInterval(clock, 10_000);
addEventListener("resize", list);
front(document.getElementById("w-three"));

document.getElementById("lively").onclick = () => { try { localStorage.setItem("echo-motion", "on"); } catch {} location.hash = ""; location.reload(); };

let ac, out, ears;
const NOTES = [392, 440, 523.25, 587.33, 659.25, 783.99, 880];
function sound() {
  if (ac) return;
  ac = new AudioContext(); out = ac.createGain(); ears = ac.createAnalyser(); ears.fftSize = 2048;
  const wait = ac.createDelay(1), back = ac.createGain();
  wait.delayTime.value = 0.4; back.gain.value = 0.5;
  out.connect(ears); out.connect(wait); wait.connect(back).connect(wait); wait.connect(ears); ears.connect(ac.destination);
}
function tone(f, loud = 0.09, long = 0.7) {
  if (document.getElementById("mute")?.getAttribute("aria-pressed") === "true") return;
  sound();
  const at = ac.currentTime;
  for (const [k, g] of [[1, 1], [2, 0.3], [3, 0.08]]) {
    const o = ac.createOscillator(), v = ac.createGain();
    o.frequency.value = f * k;
    v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(loud * g, at + 0.01); v.gain.exponentialRampToValueAtTime(1e-4, at + long);
    o.connect(v).connect(out); o.start(at); o.stop(at + long + 0.05);
  }
}

{
  const w = document.getElementById("w-player"), c = w.querySelector("canvas"), g = c.getContext("2d"), pads = [...w.querySelectorAll(".pads button")];
  const rings = [];
  let live = false;
  function draw() {
    const { width: W, height: H } = c, bins = new Uint8Array(1024);
    ears?.getByteFrequencyData(bins);
    g.globalCompositeOperation = "source-over"; g.fillStyle = "#050b1430"; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 40; i++) {
      const h = (bins[Math.round(13 * 1.075 ** i)] / 255) ** 1.5 * H * 0.75, x = (i + 0.5) * (W / 40);
      const f = g.createLinearGradient(0, H, 0, H - h - 1); f.addColorStop(0, "#0a63b0"); f.addColorStop(1, "#7ff4ff");
      g.fillStyle = f; g.fillRect(x - 4, H - h, 8, h);
    }
    for (const r of rings) {
      r.age += 1 / 60;
      const k = r.age % 0.4, turn = Math.floor(r.age / 0.4), a = 0.5 ** turn * (1 - k / 0.4 * 0.7);
      g.strokeStyle = r.c; g.globalAlpha = a; g.lineWidth = 5 * (1 - k); g.beginPath(); g.ellipse(r.x, H * 0.55, 12 + (turn * 0.4 + k) * 130, (12 + (turn * 0.4 + k) * 130) * 0.55, 0, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
    while (rings[0]?.age > 2.4) rings.shift();
    live = rings.length > 0 || bins.some((b) => b > 8);
    if (live) requestAnimationFrame(draw);
  }
  const hit = (i) => {
    tone(NOTES[i]); pads[i].classList.add("hit"); setTimeout(() => pads[i].classList.remove("hit"), 150);
    rings.push({ x: (i + 0.5) * (c.width / 7), c: getComputedStyle(pads[i]).getPropertyValue("--c"), age: 0 });
    if (!live) { live = true; requestAnimationFrame(draw); }
  };
  pads.forEach((p, i) => { p.addEventListener("pointerdown", () => hit(i)); p.addEventListener("click", (e) => e.detail || hit(i)); });
  addEventListener("keydown", (e) => { const i = Number(e.key) - 1; if (!e.repeat && pads[i] && w.classList.contains("on") && !isShut(w)) hit(i); });
  g.fillStyle = "#050b14"; g.fillRect(0, 0, c.width, c.height);
}

{
  const w = document.getElementById("w-game"), box = w.querySelector(".dive"), c = box.querySelector("canvas"), g = c.getContext("2d"), cover = box.querySelector(".cover");
  const [TP, TB, TE, TA] = box.dataset.t.split("|"), W = c.width, H = c.height, base = document.querySelector(".helper img").src.replace("fig-panda.webp", "");
  const pic = (n) => Object.assign(new Image(), { src: base + n });
  const whale = pic("fig-whale.webp"), jelly = pic("fig-jelly.webp");
  let me, to, things, bits, n, left, hurt, look, before, on = false, best = 0;
  try { best = Number(localStorage.getItem("echo-pearls")) || 0; } catch {}
  const keys = new Set();
  const start = () => { me = { x: W / 2, y: H / 2 }; to = { ...me }; things = []; bits = []; n = 0; left = 40; hurt = 0; look = 1; cover.hidden = true; cover.style.display = "none"; before = performance.now(); if (!on) { on = true; requestAnimationFrame(tick); } c.focus({ preventScroll: true }); };
  const stop = (said) => { on = false; if (!said) { best = Math.max(best, n); try { localStorage.setItem("echo-pearls", best); } catch {} cover.querySelector("p").textContent = `${TE.replace("{n}", n)} ${TB}: ${best}`; cover.querySelector("button").textContent = TA; } cover.hidden = false; cover.style.display = ""; };
  const pearl = (x, y, r, gold) => { const f = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); f.addColorStop(0, "#fff"); f.addColorStop(0.5, gold ? "#ffd75a" : "#f3e6ee"); f.addColorStop(1, gold ? "#c47a00" : "#a99bc0"); g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  function tick(now) {
    if (!on) return;
    const dt = Math.min(0.05, (now - before) / 1000); before = now; left -= dt; hurt = Math.max(0, hurt - dt);
    for (const [k, dx, dy] of [["ArrowLeft", -1, 0], ["ArrowRight", 1, 0], ["ArrowUp", 0, -1], ["ArrowDown", 0, 1]]) if (keys.has(k)) { to.x = Math.min(W, Math.max(0, to.x + dx * 430 * dt)); to.y = Math.min(H, Math.max(0, to.y + dy * 430 * dt)); }
    const s = 1 - Math.exp(-(hurt ? 2 : 9) * dt), dx = (to.x - me.x) * s;
    me.x += dx; me.y += (to.y - me.y) * s; if (Math.abs(dx) > 0.4) look += (Math.sign(dx) - look) * Math.min(1, dt * 14);
    if (Math.random() < dt * 2.6) things.push({ x: 20 + Math.random() * (W - 40), y: H + 20, v: 45 + Math.random() * 60, r: 9, gold: Math.random() < 0.13, w: Math.random() * 7 });
    if (Math.random() < dt * (0.45 + (40 - left) * 0.022)) things.push({ x: 25 + Math.random() * (W - 50), y: -40, v: -40 - Math.random() * 45, r: 21, bad: true, w: Math.random() * 7 });
    const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, "#25b3c4"); sea.addColorStop(1, "#063a63"); g.fillStyle = sea; g.fillRect(0, 0, W, H);
    g.fillStyle = "#ffffff14"; for (let i = 0; i < 4; i++) { const x = 60 + i * 130 + Math.sin(now / 2600 + i) * 18; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 34, 0); g.lineTo(x - 50, H); g.lineTo(x - 130, H); g.fill(); }
    things = things.filter((o) => {
      o.y -= o.v * dt; o.w += dt * 2; const x = o.x + Math.sin(o.w) * 9;
      if (Math.hypot(x - me.x, o.y - me.y) < o.r + 25) {
        if (!o.bad) { n += o.gold ? 3 : 1; tone(NOTES[(n * 2) % 7] * (o.gold ? 2 : 1), 0.05, 0.35); for (let i = 0; i < 7; i++) bits.push({ x, y: o.y, a: Math.random() * 7, t: 0 }); return false; }
        if (!hurt) { hurt = 1.2; n = Math.max(0, n - 2); tone(150, 0.08, 0.4); }
      }
      if (o.bad) g.drawImage(jelly, x - 23, o.y - 27, 46, 54); else pearl(x, o.y, o.r + (o.gold ? 3 : 0), o.gold);
      return o.y > -60 && o.y < H + 60;
    });
    bits = bits.filter((b) => { b.t += dt; const d = b.t * 90; g.fillStyle = `rgba(255,255,255,${0.9 - b.t * 2})`; g.beginPath(); g.arc(b.x + Math.cos(b.a) * d, b.y + Math.sin(b.a) * d, 2.4, 0, 7); g.fill(); return b.t < 0.42; });
    g.save(); g.translate(me.x, me.y); g.rotate((to.y - me.y) * 0.004 * -Math.sign(look || 1)); g.scale(-look || 0.05, 1); if (hurt) g.globalAlpha = 0.5 + 0.4 * Math.sin(now / 45); g.drawImage(whale, -43, -40, 86, 79); g.restore();
    g.font = "700 20px 'Trebuchet MS', Tahoma, sans-serif"; g.fillStyle = "#fff"; g.shadowColor = "#002a40"; g.shadowBlur = 5; g.fillText(`${TP}: ${n}`, 14, 28); g.textAlign = "right"; g.fillText(Math.max(0, Math.ceil(left)), W - 14, 28); g.textAlign = "left"; g.shadowBlur = 0;
    if (left <= 0) stop(); else requestAnimationFrame(tick);
  }
  cover.querySelector("button").onclick = start;
  c.addEventListener("pointermove", (e) => { const b = c.getBoundingClientRect(); if (on) to = { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; });
  c.addEventListener("pointerdown", (e) => { const b = c.getBoundingClientRect(); if (on) to = { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; });
  c.addEventListener("keydown", (e) => { if (e.key.startsWith("Arrow")) { keys.add(e.key); e.preventDefault(); } });
  addEventListener("keyup", (e) => keys.delete(e.key));
  w.addEventListener("shut", () => on && stop(true));
  const sea = g.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, "#25b3c4"); sea.addColorStop(1, "#063a63"); g.fillStyle = sea; g.fillRect(0, 0, W, H);
}

{
  const box = document.querySelector(".tube"), v = box.querySelector("video"), snow = box.querySelector("canvas"), g = snow.getContext("2d"), num = box.querySelector("b"), chans = [...document.querySelectorAll(".chan")];
  const still = document.documentElement.classList.contains("quiet"), pix = g.createImageData(snow.width, snow.height);
  let now = -1, off = false, seen = false, until = 0, hush, fizz = false;
  function noise(t) {
    for (let i = 0; i < pix.data.length; i += 4) { const k = Math.random() * 230; pix.data[i] = pix.data[i + 1] = pix.data[i + 2] = k; pix.data[i + 3] = 255; }
    g.putImageData(pix, 0, 0);
    fizz = !off && seen && (t < until || v.readyState < 2);
    if (fizz) requestAnimationFrame(noise); else box.classList.remove("zap");
  }
  // Browsers allow music only after a click or a key.
  const ask = box.querySelector(".unmute"), knob = document.querySelector(".vol"), whole = document.getElementById("mute");
  let loud = true, spin = null;
  const wants = () => loud && whole.getAttribute("aria-pressed") !== "true";
  function hear() {
    const may = navigator.userActivation?.hasBeenActive !== false, on = seen && !off && now >= 0 && wants();
    if (on && may && !spin) { sound(); spin = jukebox(ac, ac.destination); }
    if (may) ac?.resume();
    spin?.(on ? now : null);
    ask.hidden = !(wants() && !may);
    knob.setAttribute("aria-pressed", wants());
  }
  knob.onclick = () => { if (whole.getAttribute("aria-pressed") === "true") { whole.click(); loud = true; } else loud = !loud; hear(); };
  ask.onclick = hear;
  whole.addEventListener("click", () => setTimeout(hear));
  for (const n of ["pointerup", "keyup"]) addEventListener(n, () => setTimeout(() => ask.hidden || hear()));
  document.addEventListener("visibilitychange", () => { if (document.hidden) spin?.(null); else hear(); });
  const zap = (ms) => { until = performance.now() + ms; if (still) return; box.classList.add("zap"); if (!fizz) { fizz = true; requestAnimationFrame(noise); } };
  const play = () => { if (seen && !off && !still) { if (v.readyState < 2) zap(0); v.play().catch(() => {}); } else v.pause(); hear(); };
  function tune(i, by) {
    off = false; box.classList.remove("off");
    if (i !== now) {
      now = i; v.src = chans[i].dataset.clip; v.load();
      chans.forEach((c, k) => c.setAttribute("aria-pressed", k === i));
      num.textContent = i + 1; box.classList.add("say"); clearTimeout(hush); hush = setTimeout(() => box.classList.remove("say"), 1800);
      zap(340);
      if (by) tone(NOTES[i], 0.04, 0.3);
    }
    if (still && by) hear(), v.play().catch(() => {}); else play();
  }
  v.addEventListener("canplay", () => { if (v.paused) play(); });
  // The picture's light falls into the water around it.
  const glow = document.querySelector(".glow"), light = glow.getContext("2d");
  setInterval(() => {
    if (!seen || (v.paused && !fizz)) { glow.style.opacity = off ? 0 : glow.style.opacity; return; }
    light.globalAlpha = 0.35; light.drawImage(fizz ? snow : v, 0, 0, glow.width, glow.height); glow.style.opacity = 1;
  }, 90);
  chans.forEach((c, i) => { c.onclick = () => tune(i, true); });
  document.querySelector(".ch").onclick = () => tune((now + 1) % chans.length, true);
  document.querySelector(".pw").onclick = () => { if (now < 0) return tune(0, true); off = !off; box.classList.toggle("off", off); play(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && now < 0) tune(0); else play(); }, { threshold: 0.25 }).observe(box);
}
