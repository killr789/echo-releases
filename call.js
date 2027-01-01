{
  const app = document.querySelector(".app"), T = JSON.parse(app.querySelector("script").textContent), $ = (q) => app.querySelector(q);
  const ring = document.getElementById("ring"), log = $(".log"), typing = $(".typing"), lobby = $(".lobby p"), video = $(".screen video"), mic = $(".mic"), scr = $(".scr"), changer = $("select");
  const PITCH = { you: 262, panda: 330, turtle: 131, teapot: 415 }, PACE = { you: 0.085, panda: 0.07, turtle: 0.17, teapot: 0.078 };
  const name = (who) => (who === "you" ? T.you : T.names[who]);
  const pic = Object.fromEntries([...app.querySelectorAll(".face")].map((f) => [f.dataset.who, f.querySelector("img").src]));
  const does = (who, state, ms) => app.dispatchEvent(new CustomEvent("act", { detail: { who, state, ms } }));
  const awake = () => navigator.userActivation?.hasBeenActive !== false && document.getElementById("mute").getAttribute("aria-pressed") !== "true";
  let live = false, muted = false, round = 0, cut = null, seen = false, queue = [], busy = false, idle = 0, told = 0, wrote = 0;

  // Their language: syllables, not words. Each has a voice; the changer bends yours.
  function blab(who, text, effect) {
    const n = Math.min(26, Math.max(3, Math.round(text.length / 2.6)));
    let pace = PACE[who], pitch = PITCH[who], wave = "sawtooth", wob = 0;
    if (effect === "robot") wave = "square"; else if (effect === "giant") { pitch *= 0.42; pace *= 1.5; } else if (effect === "chipmunk") { pitch *= 2.1; pace *= 0.72; } else if (effect === "alien") wob = 1;
    if (awake()) {
      sound(); ac.resume();
      // Two openings of a mouth give a vowel: ah, eh, ee, oh, oo.
      const VOWELS = [[760, 1250], [560, 1800], [320, 2250], [520, 920], [340, 780]], small = effect === "chipmunk" ? 1.45 : effect === "giant" ? 0.7 : who === "teapot" ? 1.2 : who === "turtle" ? 0.82 : 1;
      const to = ac.createGain(), mouth = ac.createGain(), one = ac.createBiquadFilter(), two = ac.createBiquadFilter(), quieter = ac.createGain(), top = ac.createBiquadFilter(), at = ac.currentTime + 0.03;
      one.type = two.type = "bandpass"; one.Q.value = 3.2; two.Q.value = 5; quieter.gain.value = 0.5; top.type = "lowpass"; top.frequency.value = 3000; to.gain.value = 0.2;
      mouth.connect(one).connect(top); mouth.connect(two).connect(quieter).connect(top); top.connect(to).connect(ac.destination);
      for (let i = 0; i < n; i++) {
        if (i % 6 === 5) continue;
        const o = ac.createOscillator(), g = ac.createGain(), t = at + i * pace, f = effect === "robot" ? pitch * 0.62 : pitch * (0.9 + Math.random() * 0.28 + (i === n - 1 ? 0.14 : 0));
        o.type = wave; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (wob ? 1.7 : 0.94), t + pace * 0.9);
        const [lo, hi] = VOWELS[Math.floor(Math.random() * 5)];
        one.frequency.setTargetAtTime(lo * small, t, 0.018); two.frequency.setTargetAtTime(hi * small, t, 0.018);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.7 + Math.random() * 0.3, t + 0.018); g.gain.linearRampToValueAtTime(0, t + pace * 0.92);
        o.connect(g).connect(mouth); o.start(t); o.stop(t + pace);
      }
    }
    return Math.max(900, n * pace * 1000);
  }
  function speak(who, text, effect) {
    const all = app.querySelectorAll(`[data-who="${who}"]`), em = $(`.face[data-who="${who}"] em`), mine = round;
    all.forEach((x) => x.classList.add("on")); em.textContent = text; em.classList.add("up");
    const ms = blab(who, text, effect);
    setTimeout(() => all.forEach((x) => x.classList.remove("on")), ms);
    return new Promise((r) => {
      const end = () => { em.classList.remove("up"); all.forEach((x) => x.classList.remove("on")); r(mine === round); };
      const t = setTimeout(end, Math.max(ms + 500, 1100 + text.length * 42));
      if (who !== "you") cut = () => { clearTimeout(t); end(); };
    });
  }
  // One after the other; what you do goes before what they'd say anyway.
  async function next() {
    if (busy || !live) return;
    const line = queue.shift();
    if (!line) return;
    const mine = round; busy = true; await speak(...line); if (mine !== round) return; busy = false; next();
  }
  const say = (line, first) => { if (!line) return; if (first) { queue = [line]; cut?.(); } else queue.push(line); idle = 0; next(); };

  function post(who, text) {
    const m = document.createElement("div"), i = new Image(), b = document.createElement("b"), p = document.createElement("p");
    m.className = "msg"; i.src = pic[who]; i.alt = ""; b.textContent = name(who); p.textContent = text; p.dir = "auto"; m.append(i, b, p); log.append(m);
    while (log.children.length > 40) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
    if (who !== "you" && awake() && seen) tone(880, 0.03, 0.2);
  }
  function answer([who, text], wait = 700) {
    setTimeout(() => { typing.textContent = `${name(who)} ${T.types}`; }, wait);
    setTimeout(() => { typing.textContent = ""; post(who, text); }, wait + 700 + text.length * 22 + (who === "turtle" ? 1300 : 0));
  }

  function join() {
    if (live) return;
    hush(); live = true; round++; queue = []; busy = false; app.dataset.state = "in"; told = 0;
    if (awake()) { tone(523, 0.05, 0.3); setTimeout(() => tone(784, 0.05, 0.4), 130); }
    T.hello.forEach((l) => say(l)); does("all", "wave", 2200);
  }
  function leave() {
    live = false; round++; queue = []; busy = false; app.dataset.state = "out"; share(false); lobby.textContent = T.left;
    app.querySelectorAll(".on,.up").forEach((x) => x.classList.remove("on", "up"));
    if (awake()) { tone(523, 0.05, 0.3); setTimeout(() => tone(330, 0.05, 0.4), 130); }
  }
  function share(on) {
    app.classList.toggle("sharing", on); $(".screen").hidden = !on; scr.classList.toggle("live", on);
    scr.title = on ? T.stop : T.share; scr.setAttribute("aria-label", scr.title);
    if (on) video.play().catch(() => {}); else video.pause();
  }

  $(".lobby .gel").onclick = join;
  $(".hang").onclick = leave;
  mic.onclick = () => { muted = !muted; mic.classList.toggle("off", muted); mic.setAttribute("aria-pressed", muted); $('.face[data-who="you"]').classList.toggle("mute", muted); say(muted ? T.mutes : T.unmutes, true); };
  scr.onclick = () => { const on = !app.classList.contains("sharing"); share(on); if (on) { does("all", "cheer", 1500); queue = []; T.watch.forEach((l) => say(l)); } };
  // The changer shows, too: a giant fills the picture, a chipmunk hardly does.
  const wear = () => app.dispatchEvent(new CustomEvent("act", { detail: { effect: changer.value } }));
  const mine = () => { const l = $('.face[data-who="you"] em'); if (muted) { l.textContent = T.muted; l.classList.add("up"); setTimeout(() => l.classList.remove("up"), 1300); return; } speak("you", "♪ ♫ ♪", changer.value); say(T.changed[changer.value] && changer.value !== "normal" ? T.changed[changer.value] : T.other[(told++) % T.other.length], true); };
  $(".say").onclick = mine;
  changer.onchange = () => { if (muted) mic.click(); wear(); speak("you", "♪ ♫ ♪", changer.value); setTimeout(() => say(T.changed[changer.value], true), 700); };
  app.querySelectorAll(".face").forEach((f) => { f.onclick = () => { const who = f.dataset.who; does(who, "wave", 1400); if (who === "you") return mine(); const own = T.chatter.filter((l) => l[0] === who); say(own[Math.floor(Math.random() * own.length)], true); }; });
  const part = app.closest("#echo"), carry = part.querySelector(".carry");
  carry.onclick = () => {
    const out = part.classList.toggle("on-phone");
    carry.textContent = out ? T.back : T.go; carry.setAttribute("aria-pressed", out);
    setTimeout(() => { log.scrollTop = log.scrollHeight; }, 700);
    if (!live) join();
    queue = []; cut?.(); (out ? T.going : T.home).forEach((l) => say(l)); does("all", "wave", 1500);
    if (awake()) tone(out ? 659 : 523, 0.05, 0.3);
    setTimeout(() => part.scrollIntoView({ block: "start", behavior: document.documentElement.classList.contains("quiet") ? "auto" : "smooth" }), 60);
  };
  const clips = {};
  app.querySelectorAll("[data-sound]").forEach((b) => { b.onclick = () => {
    const s = b.dataset.sound, a = (clips[s] ??= new Audio(video.src.replace("clips/race.mp4", `sounds/${s}.wav`)));
    if (awake()) { a.volume = 0.35; a.currentTime = 0; a.play().catch(() => {}); }
    if (s === "tada") does("all", "cheer", 2000); else if (s === "boing") does("all", "jump", 700); else if (s === "drumroll") does("all", "dance", 1700);
    setTimeout(() => say(T.noise[s], true), 900);
  }; });
  $("form").onsubmit = (e) => {
    e.preventDefault(); const box = $("input"), text = box.value.trim(); if (!text) return;
    box.value = ""; post("you", text);
    const low = text.toLowerCase(), words = low.split(/[\s,.!?؟،]+/), hit = T.replies.find(([keys]) => keys.some((k) => (/^[a-z]+$/.test(k) ? words.some((w) => w === k || (k.length > 3 && w.startsWith(k))) : low.includes(k))));
    answer(hit ? hit[1] : T.other[wrote++ % T.other.length]);
  };

  // They go on by themselves as long as somebody is looking.
  setInterval(() => {
    if (!live || !seen || document.hidden || busy || queue.length) return;
    if (++idle < 4) return;
    idle = 0; say(T.chatter[told++ % T.chatter.length]);
    if (told % 3 === 1) answer(T.notes[(Math.floor(told / 3) + 2) % T.notes.length], 1500);
  }, 1000);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) hush(); if (app.classList.contains("sharing")) { if (seen) video.play().catch(() => {}); else video.pause(); } }, { threshold: 0.3 }).observe(app);

  // The hook: Panda rings.
  let bell = 0, tries = 0;
  const hush = () => { ring.hidden = true; clearInterval(bell); bell = 0; tries = 9; };
  const chime = () => { if (awake()) for (const [k, f] of [659, 784, 659, 784].entries()) setTimeout(() => ring.hidden || tone(f, 0.035, 0.35), k * 170); };
  function call() { if (live || seen || tries > 1 || document.hidden) return; tries++; ring.querySelector("span").textContent = ring.dataset.text; ring.hidden = false; chime(); clearInterval(bell); bell = setInterval(chime, 2600); setTimeout(() => { if (bell) { clearInterval(bell); bell = 0; ring.hidden = true; } }, 22000); }
  ring.dataset.text = ring.querySelector("span").textContent;
  ring.querySelector(".yes").onclick = () => { hush(); join(); app.scrollIntoView({ block: "center", behavior: document.documentElement.classList.contains("quiet") ? "auto" : "smooth" }); };
  ring.querySelector(".no").onclick = () => { clearInterval(bell); bell = 0; ring.querySelector("span").textContent = T.hurt; setTimeout(() => { if (tries < 9) ring.hidden = true; }, 1500); if (tries < 2) setTimeout(call, 25000); else tries = 9; };
  lobby.textContent = `${T.names.panda} ${ring.dataset.text}`;
  setTimeout(call, 7000);
  T.notes.slice(0, 2).forEach(([w, x]) => post(w, x));
}
