// Leitner-style spaced repetition. Progress is stored in localStorage only.
const $ = document.getElementById("app");
const BOXES = [0, 1, 3, 7, 14, 30]; // days until next review per box
const MASTERED_BOX = 3;
const DAY = 86400000;
const load = () => { try { return JSON.parse(localStorage.getItem("medcards") || "{}"); } catch { return {}; } };
const save = s => localStorage.setItem("medcards", JSON.stringify(s));
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nf = n => new Intl.NumberFormat("ar-EG").format(n);

const ring = pct => {
  const r = 29, c = 2 * Math.PI * r;
  return `<div class="ring"><svg width="72" height="72" viewBox="0 0 72 72">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22D3EE"/><stop offset="1" stop-color="#8B5CF6"/></linearGradient></defs>
    <circle cx="36" cy="36" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="5"/>
    <circle cx="36" cy="36" r="${r}" fill="none" stroke="url(#g)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/>
  </svg><b>${nf(pct)}<small>٪</small></b></div>`;
};

async function getJSON(url) {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw new Error(url);
  return r.json();
}

async function home() {
  $.innerHTML = `<div class="fade"><header class="top"><div class="brand">بطاقات طب</div></header><p class="sub">اختار دك وابدأ المراجعة</p><div id="list"></div></div>`;
  try {
    const idx = await getJSON("../decks/index.json");
    const st = load();
    const decks = await Promise.all(idx.map(async d => {
      let mastered = 0;
      for (let i = 0; i < d.count; i++) if ((st[`${d.id}:${i}`]?.box ?? 0) >= MASTERED_BOX) mastered++;
      return { ...d, pct: d.count ? Math.round(mastered / d.count * 100) : 0 };
    }));
    document.getElementById("list").innerHTML = decks.map(d => `
      <button class="deck glass" data-id="${esc(d.id)}">
        <div class="info"><h2 dir="auto">${esc(d.title)}</h2>
          <div class="meta">${nf(d.count)} بطاقة</div>
          ${d.subject ? `<span class="pill">${esc(d.subject)}</span>` : ""}</div>
        ${ring(d.pct)}
      </button>`).join("") + `<p class="hint">عايز تضيف بطاقات؟ <a href="https://github.com/Dinaelsayed99/medcards-ar/blob/main/ADD_CARDS.md">اتعلم إزاي في 5 دقايق</a></p>`;
    document.querySelectorAll(".deck").forEach(b => b.onclick = () => study(b.dataset.id));
  } catch {
    document.getElementById("list").innerHTML = `<div class="glass err">مقدرتش أحمّل الدكات. جرب تحدّث الصفحة.</div>`;
  }
}

async function study(id, all = false, tag = null)  {
  let deck;
  try { deck = await getJSON(`../decks/${encodeURIComponent(id)}.json`); }
  catch { return home(); }
  const st = load();
  const now = Date.now();
  const all_ = deck.cards.map((c, i) => ({ c, key: `${id}:${i}` }));
  const pool = tag ? all_.filter(x => (x.c.tags || []).includes(tag)) : all_;
  const queue = all ? pool.slice() : pool.filter(x => !st[x.key] || st[x.key].due <= now);
  const total = queue.length;
  const tags = [...new Set(deck.cards.flatMap(c => c.tags || []))];
  let known = 0, firstTry = 0, flipped = false;
  const retried = new Set();
  if (!total) return finish(true);
  show();

  function show() {
    const { c } = queue[0];
    const done = known, pos = Math.min(known + 1, total);
    $.innerHTML = `<div class="fade" style="display:flex;flex-direction:column;flex:1">
      <div class="row"><button class="icon" id="back" aria-label="رجوع">→</button>
        <div class="bar"><i style="width:${total ? done / total * 100 : 0}%"></i></div>
        <div class="count">بطاقة ${nf(pos)} من ${nf(total)}</div></div>
         ${tags.length ? `<select id="tagsel" class="tagsel"><option value="">الكل</option>${tags.map(t => `<option value="${esc(t)}"${t === tag ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>` : ""}
      <div class="stage"><div class="card" id="card">
        <div class="face glass front"><span class="tag">السؤال</span><div class="txt" dir="auto">${esc(c.front)}</div><span class="tap">اضغط لقلب البطاقة</span></div>
        <div class="face glass back"><span class="tag">الإجابة</span><div class="txt" dir="auto">${esc(c.back)}</div></div>
      </div></div>
      <div class="actions off" id="act">
        <button class="btn bad" id="no">راجعها</button>
        <button class="btn good" id="ok">أعرفها</button>
      </div></div>`;
    flipped = false;
    const card = document.getElementById("card"), act = document.getElementById("act");
    card.onclick = () => { flipped = !flipped; card.classList.toggle("flip", flipped); act.classList.toggle("off", !flipped); };
    document.getElementById("back").onclick = home;
    document.getElementById("ok").onclick = () => grade(true);
    document.getElementById("no").onclick = () => grade(false);
    const sel = document.getElementById("tagsel");
    if (sel) sel.onchange = () => study(id, all, sel.value || null);
  }

  function grade(ok) {
    const item = queue.shift();
    const box = ok ? Math.min((st[item.key]?.box ?? 0) + 1, BOXES.length - 1) : 0;
    st[item.key] = { box, due: Date.now() + BOXES[box] * DAY };
    save(st);
    if (ok) { known++; if (!retried.has(item.key)) firstTry++; } else { retried.add(item.key); queue.push(item); }
    queue.length ? show() : finish(false);
  }

  function finish(empty) {
    $.innerHTML = `<div class="end glass fade">
      <div class="big">${empty ? "✨" : "🎉"}</div>
      <h2>${empty ? "خلصت مراجعة النهارده" : "عاش! خلصت الدك"}</h2>
      <p class="sub">${empty ? "مفيش بطاقات مستحقة دلوقتي. ارجع بكرة." : "كل بطاقة هترجعلك في الميعاد المناسب."}</p>
      ${empty ? "" : `<div class="stats"><div class="stat"><b>${nf(total)}</b><span>راجعت</span></div><div class="stat"><b>${nf(firstTry)}</b><span>عرفتها من أول مرة</span></div><div class="stat"><b>${nf(retried.size)}</b><span>احتاجت إعادة</span></div></div>`}
      <button class="btn main" id="again">راجع الدك كله تاني</button>
      <button class="btn ghost" id="home">الرجوع للدكات</button></div>`;
    document.getElementById("again").onclick = () => study(id, true, tag);
    document.getElementById("home").onclick = home;
  }
}

home();
