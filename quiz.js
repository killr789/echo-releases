for (const box of document.querySelectorAll(".quiz")) {
  const T = JSON.parse(box.querySelector("script").textContent), done = [];
  const el = (tag, cls, text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
  const button = (cls, text, go) => { const b = el("button", "gel " + cls, text); b.type = "button"; b.onclick = go; return b; };
  function show(at, focus) {
    box.classList.remove("burnt", "fine");
    const dots = el("div", "dots");
    T.ask.forEach((_, i) => dots.append(el("i", i in done ? (done[i] ? "ok" : "no") : "")));
    if (at === T.ask.length) {
      const end = el("p", "q", box.dataset.end.replace("{n}", done.filter(Boolean).length));
      const again = button("", T.again, () => { done.length = 0; show(0, true); });
      box.replaceChildren(dots, end, again); again.focus({ preventScroll: true });
      return;
    }
    const [cards, text, burns, why] = T.ask[at];
    const ask = el("div", "ask"), lay = el("div", "lay"), say = el("p", "say"), row = el("div", "row");
    say.setAttribute("aria-live", "polite");
    for (const c of cards === "BR" ? "B" : cards) { const i = el("img", ""); i.src = T.up + "img/card-" + c + ".svg"; i.alt = ""; lay.append(i); }
    ask.append(lay, el("p", "q", text));
    const answer = (said) => {
      done[at] = said === burns;
      dots.children[at].className = done[at] ? "ok" : "no";
      box.classList.add(burns ? "burnt" : "fine");
      say.textContent = (done[at] ? T.right : T.wrong) + " " + why;
      const next = button("", T.next, () => show(at + 1, true));
      row.replaceChildren(next); next.focus({ preventScroll: true });
    };
    row.append(button("red", T.burns, () => answer(true)), button("blue", T.safe, () => answer(false)));
    box.replaceChildren(dots, ask, say, row);
    if (focus) row.firstChild.focus({ preventScroll: true });
  }
  show(0);
}
