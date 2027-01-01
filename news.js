{
  const box = document.querySelector(".paper"), T = JSON.parse(box.querySelector("script").textContent);
  const later = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
  const el = (tag, cls = "") => { const e = document.createElement(tag); e.className = cls; return e; };
  const PAGE = "https://github.com/killr789/echo-releases/releases/tag/v";
  let list = T.list, at = 0, pick = 0, timer = 0, touched = false, seen = false;

  const vers = el("div", "vers"), snap = el("div", "snap"), feats = el("div", "feats");
  function picture(img) {
    const src = (n) => `${T.up}img/${n}`;
    if (img === "cards") return ["As", "Kh", "B", "Ah", "R"].map((c, i) => { const m = el("img", "c"); m.src = src(`card-${c}.svg`); m.alt = ""; m.style.setProperty("--i", i - 2); return m; });
    const m = el("img", img.startsWith("fig-") ? "fit" : ""); m.src = src(img); m.alt = ""; return [m];
  }
  function choose(i) {
    pick = i; snap.replaceChildren(...picture(list[at].items[i].img));
    [...feats.querySelectorAll("button")].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  }
  function open(i) {
    at = i; const n = list[i];
    [...vers.children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
    feats.replaceChildren(...n.items.map((f, k) => {
      const b = el("button"), h = el("b"); b.type = "button"; h.textContent = f.h; h.dir = "auto";
      const p = el("span"); p.textContent = f.p; p.dir = "auto"; b.append(h, p); b.onclick = () => { touched = true; choose(k); }; return b;
    }));
    if (n.date) { const a = el("a"); a.href = PAGE + n.v; a.textContent = T.all; feats.append(a); }
    choose(0);
  }
  function build() {
    const out = list.findIndex((n) => n.date);
    vers.replaceChildren(...list.slice(0, 6).map((n, i) => {
      const b = el("button"), s = el("i"); const num = el("bdi"); b.type = "button"; num.textContent = n.v; s.textContent = !n.date ? T.soon : i === out ? `${T.now}, ${n.day}` : n.day; b.append(num, s);
      b.onclick = () => { touched = true; open(i); }; return b;
    }));
    open(0);
  }
  box.replaceChildren(vers, snap, feats); build();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(box);
  setInterval(() => { if (seen && !touched && !document.hidden && !document.documentElement.classList.contains("quiet")) choose((pick + 1) % list[at].items.length); }, 5000);

  // Whatever is out by now, GitHub knows: a newer Echo than this page was made
  // for appears here by itself, told by its release notes.
  const LOOKS = [[/phone|iphone|android/i, "phone-place.webp"], [/kout|joker|card/i, "cards"], [/voice changer|robot/i, "news-changer.webp"], [/shar(e|ing)|screen|picture/i, "news-share.webp"], [/melody|song|music|sound/i, "fig-accordion.webp"], [/film|youtube|video|theatre|cinema/i, "theatre.webp"], [/race|skat|orbit/i, "orbit.webp"], [/city/i, "city.webp"], [/garden/i, "garden.webp"], [/harbour|boat|water/i, "harbour.webp"], [/majlis|pearl|quality/i, "pearl.webp"], [/world|place|3d/i, "metro.webp"]];
  const SPARE = ["fig-panda.webp", "fig-teapot.webp", "fig-kite.webp", "fig-turtle.webp", "fig-whale.webp"];
  const clean = (s) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*`]/g, "").trim();
  function told(body) {
    const all = [...body.matchAll(/^- \*\*(.+?)\*\*\s*(.*)$/gm)].slice(0, 5).map(([, h, p], i) => {
      const first = (clean(p).match(/^.{20,}?[.!?](?=\s|$)/) || [clean(p).slice(0, 180)])[0], look = LOOKS.find(([r]) => r.test(h)) || LOOKS.find(([r]) => r.test(first));
      return { h: clean(h).replace(/[.:]$/, ""), p: first, img: look ? look[1] : SPARE[i % SPARE.length] };
    });
    return all.length ? all : [{ h: "Echo", p: clean(body.split("\n")[0]), img: SPARE[0] }];
  }
  function know(releases) {
    const date = (iso) => new Date(iso).toLocaleDateString(T.lang === "ar" ? "ar-AE-u-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
    let changed = false;
    for (const r of releases) {
      const v = (r.tag_name || "").replace(/^v/, "");
      if (r.draft || r.prerelease || !/^\d+\.\d+\.\d+$/.test(v)) continue;
      const mine = list.find((n) => n.v === v);
      if (mine) { if (!mine.date) { mine.date = r.published_at; mine.day = date(r.published_at); changed = true; } }
      else if (later(v, T.list[0].v) > 0 || later(v, list.find((n) => n.date).v) > 0) { list.push({ v, date: r.published_at, day: date(r.published_at), items: told(r.body || "") }); changed = true; }
    }
    if (changed) { list.sort((a, b) => later(b.v, a.v)); if (!touched) build(); }
    const now = list.filter((n) => n.date)[0];
    for (const e of document.querySelectorAll("[data-version]")) e.textContent = `${now.v}${T.lang === "ar" ? "،" : ","} ${now.day}`;
    for (const e of document.querySelectorAll("[data-since]")) if (later(now.v, e.dataset.since) >= 0) e.textContent = e.dataset.out;
  }
  if (location.protocol.startsWith("http")) fetch("https://api.github.com/repos/killr789/echo-releases/releases?per_page=6").then((r) => (r.ok ? r.json() : Promise.reject())).then(know).catch(() => {});
  window.echoNews = know;
}
