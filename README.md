# Dr. Sweekruti Jena: website sample

A sample website prepared for Dr. Jena to review. It is **not her official website** and is not approved by her yet. Do not host it publicly until she approves it.

## Files
| File | Purpose |
|---|---|
| `details.json` | All her details: timings, phone, address, conditions, education |
| `template.html` | Page design |
| `board.html` | Clinic board design (sample, invented patients) |
| `words.mjs` | Odia text, and the "Before your visit" lists in both languages |
| `pictures.mjs` | Moving pictures |
| `build.mjs` | Builds `index.html` and `clinic.html` from the files above |
| `index.html` | The finished page, one file, works offline |
| `images/` | Put her photo here as `dr-jena.jpg` |

## Change something
1. Edit `details.json`.
2. Run `node build.mjs`.
3. Open `index.html`.

## Odia text
- The English sentence is the key in `ODIA`. If you change an English sentence, change its key too, or the page shows English.
- Words in braces, such as `{code}` or `{when}`, are filled in by the page. Keep them as they are.
- Type the Odia full stop as usual. The build adds the space before it.
- Compare medical lines with the English word by word. An earlier line said only "do not stop" a medicine, and had lost "do not skip".
- The sample WhatsApp message, the sample notices and the names of medical societies stay in English.

## Message button
The round button at the bottom right shows timings and address at once. Other questions open WhatsApp. In the sample, WhatsApp asks which chat to use. When `whatsapp` is filled and `live` is `true`, it opens the clinic's chat.

## To confirm with Dr. Jena
- [ ] Timings, clinic address and phone number
- [ ] WhatsApp number for bookings
- [ ] Medical registration number
- [ ] Current position and memberships
- [ ] Condition descriptions and "What to bring" text
- [ ] Consultation fee, slot length and refund rule
- [ ] Odia text, spelling of her name in Odia, and the "Before your visit" lists
- [ ] Which videos to show, and her social media links
- [ ] Photo: a file she has given, with her permission to use it

## Private demo
Cloudflare publishes only the `private-demo` folder (see `wrangler.jsonc`). The page there is encrypted and opens only with a private link.

To update it, run both commands, then commit and push:

`node make-private-demo.mjs index.html private-demo YOUR-CODE`

`node make-private-demo.mjs clinic.html private-demo/clinic YOUR-CODE`

The clinic board, tracking, WhatsApp OTP, time slots and payment are samples. The sample OTP is made in the page and proves nothing. The real OTP must be made, sent and checked on a server through the WhatsApp Business API. The fee in `details.json` (`sampleFee`) must be confirmed by her before going live. When `live` is `true`, slots, payment and appointment tracking are switched off until the real booking system and payment account exist. Test bookings stay in one browser tab. The real versions need a staff login, a secure database and longer booking codes.

**Never commit the code or the link.**

## Test the website
Uses [Playwright](https://github.com/microsoft/playwright). It checks booking in English and Odia, payment choices, the clinic board, tracking, the message button, links, screen sizes and accessibility.

First time: `cd tests`, `npm install`, `npx playwright install`

Every time, after `node build.mjs`: `cd tests`, `npm test`

Set `ALL_BROWSERS=1` to add the Safari and Firefox engines. `npx playwright show-report` opens the results.

## Go live
After she approves, fill in `registration` and `whatsapp` (such as `91XXXXXXXXXX`), set `live` to `true` and build. This removes the sample strip and lets search engines find the page. The build stops if either value is missing.

## Rules for this repo
- No patient names, reports or messages, ever.
- No patient testimonials, "best doctor" claims, before and after photos, or discount offers.

Her videos play from YouTube only after a visitor taps them. Set `showResearch` to `true` in `details.json` to show her research papers.

The service cards use moving pictures drawn for this site (`pictures.mjs`). Set `servicePictures` to `photos` in `details.json` to use still photos instead. Those are free stock photos from [Pexels](https://www.pexels.com/license/), loaded from its servers. Their numbers and photographers are in `details.json`. Before going live, save copies in `images/` so the site does not depend on another company.

Details came from drsweekruti.in and the CARE Hospitals website in December 2026. The timings and fee were updated on 27 December 2026 and still need her confirmation. The fonts are Anek Latin and Anek Odia, under the licence in `fonts/`. The social media logos come from Simple Icons.
