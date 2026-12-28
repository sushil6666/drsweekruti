import { test as base, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const CODE = "test-code-only", MORNING = new Date("2026-12-28T10:00:00+05:30");
// Every test starts on the unlocked page, at a fixed time, and fails on any page error or unexpected outside request
const test = base.extend({
  site: async ({ page }, use) => {
    const errors = [], outside = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.route(u => !u.href.startsWith("http://localhost:8155"), r => { outside.push(r.request().url()); return r.abort(); });
    await page.clock.setFixedTime(MORNING);
    await page.goto("/#k=" + CODE); await expect(page.locator("#form")).toBeAttached();
    await use(Object.assign(page, { outside }));
    expect(errors).toEqual([]);
  },
});
const sent = async p => (await p.locator("#otpbox .otp").innerText()).match(/is (\d{6})\./)[1];
const fill = async (p, name = "Test Person") => { await p.locator("#name").fill(name); await p.locator("#tel").fill("9876543210"); };
const verify = async p => { await p.locator("#verify").click(); await p.locator("#otp").fill(await sent(p)); await expect(p.locator("#okmark")).toBeVisible(); };
const pick = (p, text) => p.locator("#payset label", { hasText: text }).click();

base("a visitor without the code sees nothing about the doctor", async ({ page }) => {
  await page.goto("/"); await expect(page.locator("input")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Jena");
  await page.goto("/#k=wrong-code"); await expect(page.locator("#form")).toHaveCount(0);
});

test("first screen shows name, next sitting, call and booking", async ({ site }) => {
  await expect(site).toHaveTitle(/Dr\. Sweekruti Jena/);
  await expect(site.locator("#status")).toHaveText(/today at 5:00.pm/);
  await expect(site.locator(".hero a[href^='tel:']")).toHaveAttribute("href", "tel:+918093910044");
  await expect(site.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
  expect(site.outside).toEqual([]);
});

test("all 12 services and 3 videos are there", async ({ site }) => {
  await expect(site.locator(".cards li")).toHaveCount(12);
  await expect(site.locator(".vids li")).toHaveCount(3);
});

test("three publications follow the education", async ({ site }) => {
  await expect(site.locator(".pubs dd")).toHaveCount(3); await expect(site.locator(".pubs dt")).toHaveText("Publications");
  await site.locator("#lang").click(); await expect(site.locator(".pubs dt")).toHaveText("ଗବେଷଣା ପ୍ରକାଶନ");
});

test("every link inside the page has a target", async ({ site }) => {
  const missing = await site.$$eval("a[href^='#']", a => a.map(x => x.getAttribute("href")).filter(h => !document.querySelector(h)));
  expect(missing).toEqual([]);
});

test("social and map links open her own pages in a new tab", async ({ site }) => {
  for (const [name, url] of [["YouTube", /youtube\.com\/@Dr\.SweekrutiJena/], ["Instagram", /instagram\.com\/drsweekrutijena/], ["Facebook", /facebook\.com\/share/]]) {
    const a = site.locator(".soc[aria-label=" + name + "]"); await expect(a).toHaveAttribute("href", url); await expect(a).toHaveAttribute("target", "_blank");
  }
  await expect(site.locator("footer a[target=_blank]")).toHaveAttribute("href", /google\.com\/maps/);
});

test("phone, landline and email can all be tapped", async ({ site }) => {
  const links = await site.$$eval("footer dl a", a => a.map(x => x.getAttribute("href")));
  expect(links).toEqual(["tel:+918093910044", "tel:+916742361347", "mailto:info@drsweekruti.in"]);
});

test("the first Tab offers a skip link that works", async ({ site }) => {
  await site.keyboard.press("Tab"); const skip = site.locator(".skip"); await expect(skip).toBeFocused(); await expect(skip).toBeInViewport();
  await site.keyboard.press("Enter"); await expect(site.locator("#main")).toBeFocused();
});

test("nothing is wider than the screen, in English and Odia", async ({ site }) => {
  const over = () => site.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await over()).toBeLessThanOrEqual(0);
  await site.locator("#lang").click(); expect(await over()).toBeLessThanOrEqual(0);
});

test("Odia switches on and back", async ({ site }) => {
  await site.locator("#lang").click();
  await expect(site.locator("html")).toHaveAttribute("lang", "or");
  await expect(site.locator("#how h2")).toHaveText("କିପରି ସାକ୍ଷାତ କରିବେ");
  await expect(site.locator("#go")).toHaveText(/ବୁକ୍/);
  await site.locator("#lang").click();
  await expect(site.locator("#how h2")).toHaveText("How an appointment works");
  expect(await site.locator("main").innerText()).not.toMatch(/[\u0b00-\u0b7f]/);
});

test("booking is refused without a name or a verified number", async ({ site }) => {
  await site.locator("#go").click(); await expect(site.locator("#err")).toContainText("name");
  await site.locator("#name").fill("Test Person"); await site.locator("#go").click(); await expect(site.locator("#telerr")).toContainText("10-digit");
  await site.locator("#tel").fill("9876543210"); await site.locator("#go").click(); await expect(site.locator("#telerr")).toContainText("Verify");
  await expect(site.locator("#done")).toBeEmpty();
});

test("three wrong codes make a new code", async ({ site }) => {
  await fill(site); await site.locator("#verify").click(); const first = await sent(site);
  for (let i = 0; i < 3; i++) { await site.locator("#otp").fill("000000"); await site.getByRole("button", { name: "Confirm" }).click(); }
  await expect(site.locator("#otpbox .bad")).toContainText("new code"); expect(await sent(site)).not.toBe(first);
});

test("changing the number asks for a new check", async ({ site }) => {
  await fill(site); await verify(site); await site.locator("#tel").fill("9876543211");
  await expect(site.locator("#verify")).toBeVisible(); await expect(site.locator("#okmark")).toBeHidden();
});

test("the message appears only after booking", async ({ site }) => {
  await expect(site.locator("#msgwrap")).toBeHidden(); await expect(site.locator("#sum")).toContainText("Enter the name");
  await fill(site); await verify(site); await expect(site.locator("#sum")).toContainText("verified");
  await site.locator("#go").click();
  await expect(site.locator("#msgwrap")).toBeVisible(); await expect(site.locator("#sumwrap")).toBeHidden();
  await expect(site.locator("#done")).toBeInViewport();
});

test("pay at the clinic: request, front desk accepts, patient tracks it", async ({ site }) => {
  await fill(site, "Clinic Payer"); await verify(site); await site.locator("#go").click();
  await expect(site.locator("#done")).toContainText("Request sent"); const code = await site.locator("#tcode").inputValue();
  await expect(site.locator("#msg")).toContainText("₹600 to pay at the clinic");
  await site.locator("#board").click(); const card = site.locator(".req", { hasText: "Clinic Payer" });
  await expect(card).toContainText(code); await card.locator("[data-a=conf]").click(); await expect(card).toHaveCount(0);
  await site.locator("nav button[data-v=today]").click(); await expect(site.locator("#main")).toContainText("Clinic Payer");
  await site.goBack(); await site.locator("#tcode").fill(code); await site.locator("#tform button").click();
  await expect(site.locator("#result [aria-current=step]")).toHaveText("Confirmed by the clinic");
});

test("pay online: confirmed at once and goes to the queue", async ({ site }) => {
  await fill(site, "Online Payer"); await verify(site); await pick(site, "Pay online"); await expect(site.locator("#go")).toHaveText("Continue to payment");
  await site.locator("#go").click(); await expect(site.locator("#done")).toBeEmpty();
  await site.getByRole("button", { name: /Pretend to pay/ }).click(); await expect(site.locator("#done")).toContainText("Booking confirmed");
  await site.locator("#board").click(); await site.locator("nav button[data-v=today]").click(); await expect(site.locator("#main")).toContainText("Online Payer");
});

test("a booked slot cannot be booked twice", async ({ site }) => {
  await fill(site); await verify(site); const slot = await site.locator("[name=slot]:checked").inputValue(); await site.locator("#go").click();
  await expect(site.locator("#done")).toContainText("Request sent"); await site.locator("#name").fill("Second Person");
  await expect(site.locator(`[name=slot][value="${slot}"]`)).toBeDisabled();
});

test("a wrong booking code gives a clear answer", async ({ site }) => {
  await site.locator("#tcode").fill("SJ-0000"); await site.locator("#tform button").click(); await expect(site.locator("#result")).toContainText("No booking found");
});

test("leave marked on the board closes that day on the website", async ({ site }) => {
  await site.locator("#board").click(); await site.locator("nav button[data-v=set]").click();
  await site.locator("#ld").fill("2026-12-29"); await site.getByRole("button", { name: "Add leave" }).click(); await expect(site.locator(".leave")).toContainText("29 December");
  await site.goBack(); await expect(site.locator("#leave")).toContainText("29 December"); await expect(site.locator("#days")).not.toContainText("29 Dec");
});

test("booking, payment and tracking stay in Odia, and switch back", async ({ site }) => {
  const english = async id => (await site.locator(id).innerText()).replace(/WhatsApp|SJ-\d+|UPI|HbA1c/g, "").match(/[A-Za-z]{2,}/g);
  await site.locator("#lang").click(); await expect(site.locator("#tel")).toHaveAttribute("placeholder", /[\u0b00-\u0b7f]/);
  await site.locator("#name").fill("ରମା"); await site.locator("#tel").fill("9876543210"); await site.locator("#verify").click();
  expect(await english("#otpbox")).toBeNull(); const code = (await site.locator("#otpbox .otp").innerText()).match(/\d{6}/)[0];
  await site.locator("#lang").click(); expect(await sent(site)).toBe(code); await site.locator("#lang").click();
  await site.locator("#otp").fill(code); await expect(site.locator("#okmark")).toBeVisible();
  await site.locator("#payset label").nth(1).click(); await site.locator("#go").click(); expect(await english("#paybox")).toBeNull();
  await site.locator("#paybox button").click(); expect(await english("#done")).toBeNull(); await expect(site.locator("#done")).toContainText("ସୋମବାର, 28 ଡିସେମ୍ବର");
  await site.locator("#tform button").click(); expect(await english("#result")).toBeNull();
  await site.locator("#lang").click(); await expect(site.locator("#done")).toContainText("Booking confirmed"); await expect(site.locator("#result")).toContainText("Confirmed by the clinic");
  await site.locator("#tcode").fill(""); await site.locator("#tform button").click(); await expect(site.locator("#result")).toHaveText("Enter your booking code.");
});

test("the visit list changes with the concern", async ({ site }) => {
  const first = await site.locator("#plist").innerText(); await site.locator("#ptopics label", { hasText: "Thyroid" }).click();
  await expect(site.locator("#plist")).toContainText("TSH"); expect(await site.locator("#plist").innerText()).not.toBe(first);
});

test("the message button answers, sends to WhatsApp and closes", async ({ site }) => {
  const btn = site.locator("#chatbtn"), box = site.locator("#chat");
  await expect(btn).toBeInViewport(); await expect(box).toBeHidden(); await btn.click(); await expect(box).toBeInViewport();
  await site.locator("#qtime").click(); await expect(site.locator("#cans")).toContainText(/today at 5:00.pm/); await expect(site.locator("#cans")).toContainText("5:00 to 7:00 pm");
  await site.locator("#qplace").click(); await expect(site.locator("#cans")).toContainText("Jayadev Vihar"); await expect(site.locator("#cans a")).toHaveAttribute("href", /google\.com\/maps/);
  await site.evaluate(() => { window.open = u => { window.opened = u; }; });
  await site.locator("#csend").click(); await expect(site.locator("#cerr")).toHaveText("Write your question first."); expect(await site.evaluate(() => window.opened)).toBeUndefined();
  await site.locator("#cmsg").fill("Is the doctor on leave tomorrow?"); await site.locator("#csend").click();
  expect(await site.evaluate(() => window.opened)).toBe("https://wa.me/?text=Is%20the%20doctor%20on%20leave%20tomorrow%3F");
  await site.keyboard.press("Escape"); await expect(box).toBeHidden(); await expect(btn).toBeFocused();
  await btn.click(); await site.locator("#qbook").click(); await expect(box).toBeHidden(); await expect(site.locator("#form")).toBeInViewport();
});

test("YouTube loads only after a tap, one video at a time", async ({ site }) => {
  expect(site.outside.filter(u => u.includes("youtube"))).toEqual([]);
  await site.locator(".play").nth(0).click(); await expect(site.locator(".vid iframe")).toHaveCount(1);
  await site.locator(".vid").nth(1).locator(".play").click(); await expect(site.locator(".vid iframe")).toHaveCount(1);
});

for (const [when, text] of [["2026-12-28T17:40:00+05:30", /Consulting now, until 7:00/], ["2026-12-28T19:30:00+05:30", /tomorrow at 5:00/], ["2027-01-02T20:00:00+05:30", /Monday at 5:00/]])
  test("the next sitting is right at " + when.slice(0, 16), async ({ site }) => { await site.clock.setFixedTime(new Date(when)); await site.reload(); await expect(site.locator("#status")).toHaveText(text); });

for (const lang of ["English", "Odia"])
  test("no serious accessibility problem in " + lang, async ({ site }) => {
    await site.emulateMedia({ reducedMotion: "reduce" }); if (lang === "Odia") await site.locator("#lang").click();
    await site.locator("#chatbtn").click(); await site.locator("#qplace").click();
    const r = await new AxeBuilder({ page: site }).analyze();
    expect(r.violations.filter(v => ["serious", "critical"].includes(v.impact)).map(v => v.id + ": " + v.nodes.map(n => n.target).join(", "))).toEqual([]);
  });
