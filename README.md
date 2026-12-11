<p align="center">
  <img src="assets/banner.png" alt="Ceaseless Studio - the show never stops">
</p>

# Ceaseless Studio

**Behind the painted grin.** Discord bots, automation and visual novel localization. The show never stops.

🌐 **Live site:** https://ceaseless-studio.github.io/

## What's here

The source of the Ceaseless Studio website: a static page set served by GitHub Pages, with no build step.

| Page | What it is |
|---|---|
| `index.html` | The foyer (the home page): the ON AIR lamp under the ticker, live hero (medallion, stage light, name), who's behind the mask, the main project, neon backstage signs, the backstage wall of Telegram posters, other acts, tools and languages, the club flyer, the fortune deck |
| `ceaseless-bot.html` | **Ceaseless Bot** - the backstage of a modeling agency: contracts, reaction roles, early builds, reports and publishing, framed by Russian and English backstage signs |
| `maria.html` | **Maria** - Cease's personal assistant, with her portrait above the demo: cards, greetings, proof approvals and publishing |
| `rumi.html` | **Rumi** - the voice of F60 Collection on its Discord server: lines, canon, live talk, pings instead of commands, gestures, studio cards and the bill |
| `driven-by-desire.html` | **Driven By Desire** - the visual novel: story, cast cards, art, an 18+ after-hours gallery, build stats and links, with a gold Main Stage plaque under the key art |
| `404.html` | The empty cage: a missing page, a note left between the bars and the way back to the stage |
| `collages.html` | **Collages** - every poster from the Telegram feed, hung on the backstage wall, each opening into a lightbox with the caption that went with it |
| `style.css` | Shared styles and the scene: grain, glow, spotlights, curtain folds, marquee bulbs |
| `trace-cards.css` | The playing-card trail: card face, rank, suit and the fade-out animation |
| `neon-sign.css` | The neon signs: smoked panels, metal mounts, engraved plates and crimson tube lines on the home page, plus Maria's violet on-call sign, the bot's paired Russian and English backstage signs and the gold Main Stage plaque, with texts drawn at random from a pool of twenty-six |
| `night.css` | Night mode: darker palette, deeper shadows, vignette and the toggle in the menu |
| `ticket.css` | The ADMIT ONE ticket that slides in once per visit and flies away when clicked |
| `applause.css` | The APPLAUSE sign in the footer: bulbs chase and a "bravo" shows up when you click it |
| `cage.css` | The 404 cage: arched bars, a torn note inside, a missing-door gap and a small NO SIGNAL plate |
| `gothic.css` | The blackletter wordmark used for the studio name in the menu and the hero |
| `curtain-transition.css` | Page transition: the curtain closes before a new page and opens on arrival |
| `brand-mark.css` | The small crimson smile next to the wordmark and before section headings, a thin neon rule under headings, the active-nav underline, and a short neon ignition flicker on load |
| `hunt.css` | Five neon OPEN signs hidden across the pages and a five-tube counter for the ones you lit |
| `surprises.css` | Konami-code glitch and the whisper on a long idle |
| `contract.css` | The performers agreement on the bot page: paper, terms, a canvas to sign in blood and a faint smile watermark |
| `maria-chat.css` | The demo chat with Maria on her page (purple panel, bubbles, quick asks, a typing indicator) and the violet light of the page itself |
| `rumi.css` | Rumi's page: her blue cassette-keeper sign, the studio still from F60 Collection and the cold blue light of the page |
| `fortune.css` | The fortune card: a face-down deck with a thin neon edge that flips on click and answers in English and Russian |
| `flyer.css` | The club flyer at the bottom of the home page: a smoked-acrylic neon lightbox, a metal bracket, a small smile stamp, the track lyric and the stuck chorus |
| `collages.css` | The backstage wall: poster frames on metal clips, a slight tilt, numbered captions and the lightbox |
| `collages.js` | The collages lightbox: the poster flies out of the wall into the lightbox (a cloned tile on `transform`), the caption waits and fades in as it lands, full poster, caption, prev/next, Escape and the animated antrakt loop |
| `on-air.css` | The ON AIR lamp hanging over the foyer, the bot page and Maria: smoked acrylic, two metal wires, a crimson tube frame, a live dot and a short ignition strike |
| `on-air.js` | Lights the ON AIR lamp once the opening curtain is gone (instantly where there is no curtain); skips the strike when motion is reduced and keeps the slow sway |
| `ticker.css` | The thin `TONIGHT · 18+ · NO SIGNAL` ribbon under the menu: one looping line, faded at both edges, paused on hover, on every page |
| `act-rail.css` | The act thread along the left edge: dots per section, a crimson fill that follows the scroll and the label of the act you are in |
| `act-rail.js` | Builds the act thread from the page's own sections (the foyer's four acts are hand-written), lights the act you are reading and snaps each dot with a Motion spring; every dot is a button that scrolls to its act; hidden below 1320px |
| `site.js` | Scene effects: reveal, read progress, medallion parallax and tilt, cursor light, card tilt, dust, opening curtain, EN/RU switch, playing-card cursor trail, neon sign ignition, night mode, first-visit ticket (a flick throws it off the screen), footer applause sign, the bilingual fortune card, the demo Maria chat, the blood-signature contract - and `window.siteMotion()`, the on-demand loader for Motion |
| `assets/vendor/motion.min.js` | Motion (motiondivision/motion, v14.14.0, MIT): `animate`, `scroll`, `inView`, `stagger`, `spring`, `motionValue`. Never loaded on page open; only fetched when a page calls `window.siteMotion()` |
| `assets/` | Banner, key art, tier icons, Driven By Desire art, Telegram posters |

## Notes for maintainers

`SITE-NOTES.md` is the site's memory: what has already shipped, what not to propose again, ideas kept for later, and a dated change log. Read it before editing and append an entry after every change.

## Main project: Driven By Desire

<p align="center">
  <img src="assets/driven-by-desire.webp" alt="Driven By Desire key art" width="600">
</p>

The heart of the studio. Ceaseless Studio keeps order on the visual novel's Discord server, where both bots work: Ceaseless Bot (contracts, supporter roles, reports) and Maria (Cease's personal assistant). Supporters rise through three paid tiers on Patreon and Boosty: New Face, Rising Star and Icon. The old Newcomer role is a tribute kept by early backers and is not sold.

Rumi works on the other side of the studio: she keeps the Discord of F60 Collection, the second project.

## Other acts

- **The Last Embrace** - Russian proofreading for the visual novel by NoX Productions.

## Tools of the trade

Python, discord.py, JavaScript, discord.js, Git.

## Style

Gothic clown: black and white with a crimson accent `#992D22`. Fonts: Pirata One and Cormorant Garamond.

## Motion

The page is a stage, not a screenshot. The home hero is built from live layers instead of one image: a portrait medallion with a ring of chasing bulbs, a spotlight cone from above, the studio name, the tagline and a diamond row, all sitting in the same light as the rest of the scene. Behind it: film grain, breathing crimson light, two sweeping spotlights, drifting haze, velvet folds at the edges, marquee bulbs running under the menu and above the footer, and dust in the beam. Section headings wipe in once as they appear, command rows catch a light sweep on hover, cards tilt, the read-progress line follows the scroll, the painted grin draws itself, and a curtain parts on the first visit per session. The headline glitch runs on the home page only.

Everything moves on `transform`/`opacity` only, without libraries. All of it turns off under `prefers-reduced-motion: reduce`, and the heavy layers (folds, beams, haze, cursor light, dust, curtain) are hidden on screens narrower than 720 px.

### Motion on demand

The scene still runs on hand-written CSS and JS, but the [Motion](https://github.com/motiondivision/motion) library is vendored at `assets/vendor/motion.min.js` (v14.14.0, MIT, see `motion.LICENSE.txt`) for the cases where hand-written keyframes stop paying off: springy hover, scroll-linked values, `inView` staggering, layout moves.

Nothing is downloaded when a page opens. A page asks for it and gets the ready library:

```js
window.siteMotion().then(({ animate, inView }) => {
  animate(".command-row", { y: [8, 0], opacity: [0, 1] }, { delay: 0.05, duration: 0.4 });
  inView(".poster", (el) => animate(el, { opacity: [0, 1] }, { duration: 0.3 }));
});
```

The script is injected once, the promise is cached, and under `prefers-reduced-motion: reduce` the call resolves to `null` without touching the network - so reduced-motion pages stay as still as they are today.

The library is never in the first paint, but it is not purely decorative theory: it already drives three real things - the poster frames on the collages wall lift into place with a stagger, the ADMIT ONE ticket can be thrown off the screen with a flick, and every act dot on the thread gives a spring snap when its act takes over.

The neon signs reshuffle on every load: fourteen texts come out of a pool of twenty-six and land in the side gutters, two beside the mask section and twelve scattered down the page. The scattered signs are laid out by their measured height, so two panels on the same side never overlap, and the layout is recalculated when images load, on resize and after every text swap. On wide screens (1560 px and up) one of the scattered signs swaps its text every few seconds, so the wall keeps buzzing; narrower screens keep only the two signs beside the mask.

At the very bottom of the home page there is a club flyer: a smoked-acrylic neon lightbox with a metal bracket and a crimson tube title, the first verse of the track and a chorus that scrolls like a stuck print. It flickers softly and sits still under reduced motion.

One more trick: the pointer leaves a trail of playing cards. A card drops under the cursor every few steps, each with a random rank and suit, drifts down, turns and fades. It is mouse-only, capped at fourteen live cards, and hidden under reduced motion.

And a quieter one: two neon signs hang beside the stage, mounted on metal brackets with engraved plates and a thin tube frame. Their lines ignite one after another when the page scrolls to them, and a rare voltage sag makes one panel dip for a split second. From 1560 px up they slide out of the text column into the empty gutters beside the cast, and fall back under it on narrower screens.

## Contact

GitHub: [Ceaseless-Studio](https://github.com/Ceaseless-Studio) · Discord: `ceaselessstudio`
















