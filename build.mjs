// Builds index.html (one self-contained file) from details.json and template.html.  Run: node build.mjs
import { readFileSync as read, writeFileSync, existsSync } from "node:fs";
const d = JSON.parse(read("details.json", "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
if (d.live && !(d.registration && d.whatsapp)) { console.error("Cannot go live: add registration and whatsapp in details.json first."); process.exit(1); }
const ICONS = {
  drop: '<path d="M24 6c7 9 12 15 12 22a12 12 0 0 1-24 0c0-7 5-13 12-22z"/><path d="M18 29a6 6 0 0 0 6 6"/>',
  thyroid: '<path d="M21 26c-1-8-6-14-10-12s-3 19 3 22 8-4 7-10zM27 26c1-8 6-14 10-12s3 19-3 22-8-4-7-10zM21 27h6"/>',
  cycle: '<path d="M38 20a15 15 0 0 0-27-3M10 28a15 15 0 0 0 27 3M11 9v8h8M37 39v-8h-8"/>',
  scale: '<rect x="8" y="8" width="32" height="32" rx="6"/><path d="M16 21a11 11 0 0 1 16 0zM24 21l3-5"/>',
  growth: '<path d="M10 6v36M10 10h6M10 18h4M10 26h6M10 34h4"/><circle cx="30" cy="15" r="5"/><path d="M22 42V30a8 8 0 0 1 16 0v12"/>',
  gland: '<circle cx="24" cy="24" r="6"/><circle cx="24" cy="24" r="1"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l5 5M32 32l5 5M37 11l-5 5M16 32l-5 5"/>',
  bone: '<path d="M16 28 28 16a5 5 0 1 1 7-4 5 5 0 1 1-3 8L20 32a5 5 0 1 1-7 4 5 5 0 1 1 3-8z"/>' };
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
  conditions: d.conditions.map(c => `\n    <li><svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[c.icon]}</svg><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join(""),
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
