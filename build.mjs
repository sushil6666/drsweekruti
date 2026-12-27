// Builds index.html (one self-contained file) from details.json and template.html.  Run: node build.mjs
import { readFileSync as read, writeFileSync, existsSync } from "node:fs";
const d = JSON.parse(read("details.json", "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
if (d.live && !(d.registration && d.whatsapp)) { console.error("Cannot go live: add registration and whatsapp in details.json first."); process.exit(1); }
// Animated pictures for the condition cards (viewBox 0 0 160 100). Movement is in template.html under "Moving pictures"
const PICS = {
  drop: '<path class="f3" d="M40 18c12 16 21 26 21 38a21 21 0 0 1-42 0c0-12 9-22 21-38z"/><g class="beat"><path class="f1" d="M40 30c8 11 14 18 14 26a14 14 0 0 1-28 0c0-8 6-15 14-26z"/></g><path class="l2" d="M78 80h66M78 18v62"/><path class="l3" d="M78 52h66"/><path class="l1 draw" pathLength="100" d="M80 62c8 0 9-36 18-36s9 40 18 40 8-16 14-16h12"/>',
  thyroid: '<path class="l2" d="M68 8v84M92 8v84"/><g class="wingl"><path class="f1" d="M75 60C72 34 58 18 48 26s-6 50 8 54 21-8 19-20z"/></g><g class="wingr"><path class="f1" d="M85 60c3-26 17-42 27-34s6 50-8 54-21-8-19-20z"/></g><rect class="f1" x="70" y="55" width="20" height="11" rx="5"/><g class="f4"><circle class="out o1" cx="52" cy="50" r="4"/><circle class="out o2" cx="108" cy="50" r="4"/></g>',
  cycle: '<g class="ring">'+Array.from({length:12},(_,i)=>{const t=i*Math.PI/6-Math.PI/2;return `<circle class="day" style="--i:${i}" cx="${(80+34*Math.cos(t)).toFixed(1)}" cy="${(50+34*Math.sin(t)).toFixed(1)}" r="6"/>`}).join("")+'</g><path class="l1 spin" d="M80 38a12 12 0 1 1-11 7M69 36v9h9"/>',
  scale: '<rect class="f3" x="38" y="12" width="84" height="76" rx="14"/><path class="f0" d="M52 56a28 28 0 0 1 56 0z"/><path class="l2" d="M58 50l5 2M66 38l4 4M80 33v5M94 38l-4 4M102 50l-5 2"/><path class="l1 needle" d="M80 56V37"/><circle class="f1" cx="80" cy="56" r="4"/><path class="l2" d="M64 74h32"/>',
  growth: '<path class="l2" d="M46 8v84M46 12h14M46 28h8M46 44h14M46 60h8M46 76h14"/><path class="l2" d="M36 92h92"/><g class="grow"><circle class="f1" cx="96" cy="26" r="11"/><path class="f1" d="M80 62V52a16 16 0 0 1 32 0v10l-6 3v27H86V65z"/></g><path class="l4 level" d="M60 15h54"/>',
  gland: '<path class="l2" d="M80 26v14M80 40C80 54 48 48 46 62M80 40c0 14 32 8 34 22"/><circle class="f3" cx="80" cy="18" r="14"/><g class="beat"><circle class="f1" cx="80" cy="18" r="8"/></g><g class="f3"><path d="M34 92c-10-4-8-24 6-24s18 8 16 16-12 12-22 8z"/><path d="M126 92c10-4 8-24-6-24s-18 8-16 16 12 12 22 8z"/></g><g class="cap"><path class="f1" d="M32 70l12-12 13 10c-8-4-18-3-25 2z"/><path class="f1" d="M128 70l-12-12-13 10c8-4 18-3 25 2z"/></g><g class="f4"><circle class="sig sl" cx="80" cy="30" r="4"/><circle class="sig sr" cx="80" cy="30" r="4"/></g>',
  bone: '<path class="f1" transform="translate(80 54) rotate(-18)" d="M-34-7a11 11 0 1 0-14 7 11 11 0 1 0 14 7h68a11 11 0 1 0 14-7 11 11 0 1 0-14-7z"/><g class="f4"><circle class="fall" style="--i:0" cx="56" cy="50" r="4.5"/><circle class="fall" style="--i:1" cx="80" cy="42" r="4.5"/><circle class="fall" style="--i:2" cx="104" cy="35" r="4.5"/></g>' };
const row = ([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`;
const pic = ["jpg", "jpeg", "png", "webp"].map(x => `images/dr-jena.${x}`).find(existsSync);
const b64 = f => read(f).toString("base64");
const v = {
  ...Object.fromEntries(Object.entries(d).filter(([, x]) => typeof x === "string").map(([k, x]) => [k, esc(x)])),
  specialityLower: esc(d.speciality.toLowerCase()), tel: d.phone.replace(/\s/g, ""), mapQuery: encodeURIComponent(d.address),
  font: "data:font/woff2;base64," + b64("fonts/anek-latin.woff2"),
  robots: d.live ? "" : '<meta name="robots" content="noindex, nofollow">',
  strip: d.live ? "" : `<div class="demo"><div class="wrap">Sample for ${esc(d.name)} to review. This is not her live website, and it is not connected to the clinic.<a id="board" href="clinic/" hidden>See the clinic board</a></div></div>`,
  photo: pic ? `<img src="data:image/${pic.endsWith("png") ? "png" : pic.endsWith("webp") ? "webp" : "jpeg"};base64,${b64(pic)}" alt="${esc(d.name)}">` : d.live ? "" : '<div class="ph"><b>SJ</b>Your photo goes here</div>',
  conditions: d.conditions.map(c => `\n    <li><svg class="pic" viewBox="0 0 160 100" aria-hidden="true">${PICS[c.icon]}</svg><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join(""),
  education: d.education.map(row).join("\n      "),
  research: `<div><dt>Selected research</dt>${d.research.map(([a, b]) => `<dd>${esc(a)}. ${esc(b)}.</dd>`).join("")}</div>`,
  registrationText: d.registration ? esc(d.registration) : '<span class="todo">Number to be added by Dr. Jena</span>',
  whatsappJson: JSON.stringify(d.live ? d.whatsapp : ""), sittingsJson: JSON.stringify(d.sittings), closedJson: JSON.stringify(d.closedDays), sampleJson: JSON.stringify(!d.live), 
  how1: d.live ? "Pick a day and time below. WhatsApp opens with your message and a booking code, ready to send." : "Pick a time slot, then confirm your WhatsApp number with a 4-digit code.",
  how2: d.live ? "The clinic replies with the same code to fix your visit. Ask them if you need to come fasting." : "Pay online and your slot is confirmed at once. Or pay at the clinic, and the front desk accepts your request.",
  msgTitle: d.live ? "Your WhatsApp message to the clinic" : "The WhatsApp message you will get",
  bookNote: d.live ? "This is a request. Your visit is fixed once the clinic replies with your code. Please share medical details and reports with the doctor, not in this message." : "Please share medical details and reports with the doctor, not here. This sample does not send messages, and your number stays in this browser tab.",
  slotMinutes: String(d.slotMinutes), fee: String(d.sampleFee) };
const fill = f => read(f, "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in v)) throw new Error("Missing: " + k); return v[k]; });
writeFileSync("index.html", fill("template.html"));
// The clinic board is a sample with invented patients. It must never go live without a login and a secure database.
if (!d.live) writeFileSync("clinic.html", fill("board.html"));
console.log("built", d.live ? "(LIVE)" : "(sample)", pic ? "with photo" : "without photo");
