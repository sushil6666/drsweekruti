// Builds index.html (one self-contained file) from details.json and template.html.  Run: node build.mjs
import { readFileSync as read, writeFileSync, existsSync } from "node:fs";
import { PICS } from "./pictures.mjs";
const d = JSON.parse(read("details.json", "utf8"));
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
if (d.live && !(d.registration && d.whatsapp)) { console.error("Cannot go live: add registration and whatsapp in details.json first."); process.exit(1); }
// Used only when servicePictures is "photos" in details.json. Free stock photos from pexels.com. If one cannot load, the drawing under it shows instead
const px = (p, w) => `https://images.pexels.com/photos/${p.pexels}/pexels-photo-${p.pexels}.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=${w}`;
const shot = p => p && d.servicePictures === "photos" ? `<img src="${px(p, 480)}" srcset="${px(p, 480)} 480w, ${px(p, 800)} 800w" sizes="(max-width:460px) 92vw, (max-width:1000px) 46vw, 280px" loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="${esc(p.alt)}" style="object-position:${p.position};--z:${p.zoom};--o:${p.position}" onerror="this.remove()">` : "";
// Rod of Asclepius, the medical symbol
const LOGO = '<svg class="logo" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path class="rod" d="M24 8v32"/><path class="snake" d="M31.5 13.5c0-3.2-4.4-4.2-8-3-4.6 1.5-4.400 5.600 0 7.200 4.200 1.5 7.5 2.600 7 6-.5 3.200-4.800 2.900-7.5 4-3.200 1.3-2.700 4.300.5 5.200 2.600.7 4.5 1.200 4.200 3.300"/><circle class="eye" cx="31.5" cy="13.800" r="1.700"/></svg>';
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
  conditions: d.conditions.map(c => `\n    <li><div class="shot"><svg class="pic" viewBox="0 0 320 200" aria-hidden="true">${PICS[c.icon]}</svg>${shot(c.photo)}</div><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></li>`).join(""),
  education: d.education.map(row).join("\n      "),
  research: `<div><dt>Selected research</dt>${d.research.map(([a, b]) => `<dd>${esc(a)}. ${esc(b)}.</dd>`).join("")}</div>`,
  registrationText: d.registration ? esc(d.registration) : '<span class="todo">Number to be added by Dr. Jena</span>',
  whatsappJson: JSON.stringify(d.live ? d.whatsapp : ""), sittingsJson: JSON.stringify(d.sittings), closedJson: JSON.stringify(d.closedDays), sampleJson: JSON.stringify(!d.live), 
  logo: LOGO, icon: "data:image/svg+xml," + encodeURIComponent(LOGO.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ').replace("<circle ", '<circle fill="#0c7573" ').replace('class="rod"', 'stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"').replace('class="snake"', 'stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"').replace('class="eye"', 'fill="#fff"')),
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
