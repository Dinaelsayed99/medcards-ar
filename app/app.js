// Leitner-style spaced repetition. Progress is stored in localStorage only.
const $ = document.getElementById("app");
const BOXES = [0, 1, 3, 7, 14, 30]; // days until next review per box
const DAY = 86400000;
const load = () => JSON.parse(localStorage.getItem("medcards") || "{}");
const save = s => localStorage.setItem("medcards", JSON.stringify(s));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

async function home() {
  const idx = await (await fetch("../decks/index.json")).json();
  $.innerHTML = "<p>اختر دك للمراجعة:</p>" + idx.map(d =>
    `<button class="deck" data-id="${esc(d.id)}">${esc(d.title)} <small>(${d.count} بطاقة)</small></button>`).join("");
  $.querySelectorAll(".deck").forEach(b => b.onclick = () => study(b.dataset.id));
}

async function study(id) {
  const deck = await (await fetch(`../decks/${encodeURIComponent(id)}.json`)).json();
  const st = load();
  const now = Date.now();
  const due = deck.cards.map((c, i) => ({ c, key: `${id}:${i}` }))
    .filter(x => !st[x.key] || st[x.key].due <= now);
  next();
  function next() {
    if (!due.length) {
      $.innerHTML = `<div class="card">خلصت مراجعة اليوم ✅</div><button id="h">رجوع</button>`;
      document.getElementById("h").onclick = home; return;
    }
    const { c, key } = due[0];
    $.innerHTML = `<small>${esc(deck.title)} · متبقي ${due.length}</small><div class="card">${esc(c.front)}</div><button id="s">اظهر الإجابة</button>`;
    document.getElementById("s").onclick = () => {
      $.innerHTML = `<div class="card">${esc(c.front)}<hr>${esc(c.back)}</div><button id="ok">عرفتها</button><button class="bad" id="no">نسيتها</button>`;
      const grade = ok => {
        const box = ok ? Math.min((st[key]?.box ?? 0) + 1, BOXES.length - 1) : 0;
        st[key] = { box, due: Date.now() + BOXES[box] * DAY };
        save(st); due.shift(); if (!ok) due.push({ c, key }); next();
      };
      document.getElementById("ok").onclick = () => grade(true);
      document.getElementById("no").onclick = () => grade(false);
    };
  }
}
home();
