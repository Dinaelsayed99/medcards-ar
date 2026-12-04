// Checks every deck in decks/ and rebuilds decks/index.json.
// Messages are written for beginners (Arabic first, English second).
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const dir = new URL("../decks/", import.meta.url);
let problems = 0;
const index = [];

function fail(file, ar, en) {
  problems++;
  console.error(`::error file=decks/${file}::${ar} | ${en}`);
  console.error(`\n❌ decks/${file}\n   ${ar}\n   ${en}`);
}

const files = readdirSync(dir)
  .filter(f => f.endsWith(".json") && !f.startsWith("_") && f !== "index.json")
  .sort();

for (const f of files) {
  let d;
  try {
    d = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  } catch (e) {
    fail(f,
      `الملف فيه غلطة في الشكل. غالبا فاصلة "," ناقصة بين بطاقتين، أو علامة " ناقصة، أو قوس } أو ] ناقص. تفاصيل: ${e.message}`,
      `The file is not valid JSON. Usually a missing comma between cards, a missing quote, or a missing bracket. Details: ${e.message}`);
    continue;
  }
  if (typeof d.title !== "string" || !d.title.trim())
    fail(f, `ناقص "title" (اسم الدك) في أول الملف.`, `Missing "title" (the deck name) near the top.`);
  if (typeof d.source !== "string" || !d.source.trim())
    fail(f, `ناقص "source" (المصدر). اكتب "ملاحظاتي" لو الكلام من كتابتك.`, `Missing "source". Write "my own notes" if you wrote it yourself.`);
  if (!Array.isArray(d.cards) || d.cards.length < 1) {
    fail(f, `ناقص "cards" (قائمة البطاقات) أو هي فاضية. لازم بطاقة واحدة على الأقل.`, `Missing "cards" or it is empty. Add at least one card.`);
    continue;
  }
  d.cards.forEach((c, i) => {
    const n = i + 1;
    if (!c || typeof c !== "object") return fail(f, `البطاقة رقم ${n} شكلها غلط. لازم تبدأ بـ { وتنتهي بـ }.`, `Card ${n} is not an object. It must start with { and end with }.`);
    if (typeof c.front !== "string" || !c.front.trim())
      fail(f, `البطاقة رقم ${n}: ناقص "front" (السؤال) أو فاضي.`, `Card ${n}: "front" (the question) is missing or empty.`);
    if (typeof c.back !== "string" || !c.back.trim())
      fail(f, `البطاقة رقم ${n}: ناقص "back" (الإجابة) أو فاضي.`, `Card ${n}: "back" (the answer) is missing or empty.`);
  });
  if (d.cards.length > 300)
    fail(f, `الدك كبير قوي. قسمه لملفين.`, `Deck is very large. Split it into two files.`);
  index.push({ id: f.replace(/\.json$/, ""), title: d.title, subject: typeof d.subject === "string" ? d.subject : "", count: d.cards.length });
}

if (problems) {
  console.error(`\nفيه ${problems} مشكلة. صلحها وارفع التعديل تاني. | ${problems} problem(s). Fix them and commit again.`);
  process.exit(1);
}
writeFileSync(new URL("index.json", dir), JSON.stringify(index, null, 1) + "\n");
console.log(`OK: ${index.length} deck(s) | تمام: ${index.length} دك`);
