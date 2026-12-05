# Span

Span is a mobile web app that helps people feel at home at CHI 2027 (Pittsburgh, 10 to 14 May 2027). It is our entry to the CHI 2027 Digital Experience Competition.

- Live prototype: https://apoorv3224.github.io/span/
- Source: https://github.com/apoorv3224/span (branch `main`)
- Team: Apoorv Anurag, Megha Chowdhury, Harshita Hassani

Span plans a personal agenda with a 1st choice and 2 backups for every slot. It helps people meet each other by scanning badges or Span codes, and it supports attendees before, during and after the conference. Everything a person enters stays on their own phone.

> The CHI 2027 programme is not published yet. Every session, talk, speaker, attendee and story in this prototype is **invented demo data**. See [What is real and what is simulated](#what-is-real-and-what-is-simulated).

## Contents

- [Features](#features)
- [What is real and what is simulated](#what-is-real-and-what-is-simulated)
- [Technology stack](#technology-stack)
- [Run it locally](#run-it-locally)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Privacy, data and secrets](#privacy-data-and-secrets)
- [Accessibility](#accessibility)
- [Third-party dependencies and licences](#third-party-dependencies-and-licences)
- [Image and content credits](#image-and-content-credits)
- [Licence](#licence)

## Features

The app changes through the conference week. A demo clock (the clock pill at the top of Home) switches between five states: **Day 0** (the evening before), **Day 1**, **Day 2**, **Day 5** (the last day) and **Post CHI**.

### Start
- Logo screen with the Span mascot (a small bridge with a face), then three intro screens shown once.

### Before CHI (Day 0)
- Teaser video (plays only after a tap).
- "Unlock a surprise at CHI": four steps (fill your profile, plan your agenda, add your presentations, Day 1 checklist) with a progress ring and a success pop-up for each step.
- Shortcuts to the full agenda, community and venue, plus "Good to know" guides (about CHI, food, Pittsburgh 101).

### Profile (Me)
- Step-by-step profile setup: name, position, organisation, LinkedIn, an optional photo, field, first CHI, open to work, country and languages.
- Profile card and "About me" list, with a settings drawer (theme and language are placeholders).
- My presentations: finds your talks in the programme by your profile name, or lets you add them by hand.

### Agenda
- Planner questions (interests, newcomer sessions for first-timers, days at CHI, people and labs to meet), then a plan with a 1st, 2nd and 3rd choice for every slot, each with a reason.
- A timeline per day. Make a backup your 1st choice, remove or add choices, take a slot off, and undo.
- Slots with nothing that matches your topics become breaks. Breaks open a drawer with lunch or coffee information and directions on the site map.
- Share your day: an image you can save or share, an `.ics` calendar file, and per-session Google Calendar links.
- Full schedule with day and type filters, and session detail pages with talks, room size hints and the session chair.

### People
- Scan to network: scan a Span QR code or a CHI badge with the camera, or use a demo scan.
- My code: a QR code that carries only your small card. You can share or save it.
- Saved: saved people first (with notes), a "people scanned your badge" drawer with Save all, full profiles, and Summaries of the sessions in your plan.
- Attendees directory.

### During CHI (Day 1, Day 2, Day 5)
- Stories from the organisers, an Up next or On now card, today's highlights, Around CHI shortcuts (attendees, site map, venue, awards, full agenda, community) and yesterday's highlights.
- Site map with each room highlighted.
- Day 5: a goodbye from the mascot, and "Before you go" (reflect on each day, swap cards with one more person, thank one speaker with a ready-to-copy note).

### After CHI
- Your week as colourful recap cards (Play my recap).
- Tips for after CHI, Keep exploring, the road to CHI 2028 (Cape Town), more conferences this year, and "Bridge to 2028" (offer to welcome a first-timer next year).

## What is real and what is simulated

| Area | Works for real in the prototype | Simulated, mocked or placeholder |
|---|---|---|
| Programme, sessions, talks, speakers, rooms, chairs, emails | Planner logic, filters, timeline and session pages run on the data | All content is invented demo data in `data/programme.json`. Emails are placeholders |
| Clock | Uses the real time during CHI week (10 to 14 May 2027) | Before then, a demo clock picks one of five states |
| Agenda planner | Builds a plan from your answers in the browser, with reasons, backups, edits and undo | Session summaries are written ahead in the demo data, not generated |
| Profile, notes, saved people, plan, reflections | Saved in the browser's `localStorage` on the phone | No account and no server sync |
| Span QR code | QR code drawn on the phone (`qrcode`). Scanning another phone's Span code works with the camera (BarcodeDetector, or `jsQR` as a fallback) | |
| CHI badge scanning | The camera reads the code | The person shown is a demo attendee. Real badge data would need the CHI badge system |
| "People scanned your badge" | Save and dismiss work | The list of people is demo data |
| Share day image and calendar | The image is drawn on a canvas. The `.ics` file and Google Calendar links are built on the phone | Times use the demo programme |
| Stories, highlights, awards, attendee directory | Display and interactions work | All content is demo data |
| Site map | Room highlighting and floor switching work | Simplified map, not to scale |
| Venue, CHI 2027 and CHI 2028 sites, SIGCHI, DIS, UIST | Links to the real public pages | |
| CHI 2028 timeline | CHI 2028 place and dates (Cape Town, 8 to 12 May 2028) are from the official site | Later deadlines are estimates from past years, and the app says so |
| Discord community | Information drawer | Invite links are not real. The organisers would supply them |
| Surprise reward | Step tracking and the unlocked state work | The physical surprise at the reception desk is a concept |
| Settings (theme, language) | The drawer opens and the choices can be selected | Placeholders only: they do not change the app |
| Recap cards and post-CHI tips | Built from what is saved on the phone | |
| Installable icon (web manifest) | Can be added to a home screen | There is no service worker, so the app does not work offline |

## Technology stack

- [React 19](https://react.dev/) with TypeScript
- [Vite 8](https://vite.dev/) for the dev server and build
- Plain CSS in one stylesheet (`src/styles.css`), with no CSS framework
- [Lucide](https://lucide.dev/) icons (`lucide-react`)
- [Geist](https://vercel.com/font) variable font, self-hosted through `@fontsource-variable/geist`
- `qrcode` to draw QR codes and `jsqr` to read them where the browser has no BarcodeDetector
- A small hash router (`src/lib/router.ts`) and a `localStorage` store (`src/lib/store.ts`)
- GitHub Actions and GitHub Pages for deployment

There is no backend, no database, no login and no analytics.

## Run it locally

You need [Node.js](https://nodejs.org/) 20.19 or later (or 22.12 or later). The deployment uses Node 22.

```bash
git clone https://github.com/apoorv3224/span.git
cd span
npm ci
npm run dev
```

Open the address Vite prints (usually http://localhost:5173). The app is designed for a phone-width screen. On a computer, use your browser's device mode, or open the deployed link on a phone.

Other commands:

```bash
npm run build     # type-check (tsc -b) and build into dist/
npm run preview   # serve the built dist/ folder
```

The camera scanner needs HTTPS or `localhost`. To try it on a real phone, use the deployed link.

### Optional scripts

- `scripts/make-programme.mjs` generated the first version of `data/programme.json`. The file has been edited by hand since (for example, highlights now have a title and a body). **Do not re-run it** unless you want to replace the current demo data. The app expects the current format.
- `scripts/make-icon.mjs` draws an early placeholder icon. The current icons are in `public/`.

## Project structure

```
span/
├── .github/workflows/deploy.yml   Build and publish to GitHub Pages
├── data/programme.json            Demo programme: days, blocks, sessions, talks, highlights
├── public/                        Static files copied as they are
│   ├── favicon.svg
│   ├── apple-touch-icon.png
│   ├── icon-512.png
│   ├── manifest.webmanifest
│   └── img/                       venue.jpg, teaser.jpg (see credits)
├── scripts/                       One-off data and icon generators (see above)
├── src/
│   ├── main.tsx                   Entry point
│   ├── App.tsx                    Logo, intro, routing and bottom navigation
│   ├── styles.css                 All styles and design tokens
│   ├── components/                Mascot, sheets, share sheet, stories, recap, settings and more
│   ├── lib/                       Data, planner, store, router, time, QR card codes, venue map
│   └── screens/                   Home, Agenda, Schedule, Saved, Me, Scan, My code and more
├── index.html
├── package.json / package-lock.json
├── tsconfig.json
├── vite.config.ts                 base: './' so the app works from a sub-folder
├── LICENSE
└── README.md
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which runs `npm ci` and `npm run build` and publishes `dist/` to GitHub Pages.

The workflow also builds an experimental branch, `v2-visual`, at `/v2/`. If you fork this repository without that branch, delete the three `v2` steps from the workflow.

## Privacy, data and secrets

- **No API keys, tokens, secrets or environment variables** are used or needed. There is no `.env` file. `.gitignore` excludes `.env` files anyway.
- Everything a person enters (profile, photo, plan, notes, saved people) is kept only in the browser's `localStorage` under the keys `span.v3` and `span.resume`. Nothing is sent to a server.
- A Span QR code carries only the small card (name, position, organisation, country, field, languages, "ask me about", LinkedIn, open to work and first CHI). It never includes the photo.
- External content loads only when the user acts on it: the YouTube teaser loads after a tap, from the privacy-enhanced `youtube-nocookie.com` player, and external links open in a new tab.
- All names, emails and LinkedIn addresses in the demo data are invented. LinkedIn links end in `-demo`.
- Working files kept out of the repository by `.gitignore`: `BRIEF.md` (the internal brief) and `Visual reference example/` (reference screenshots that are not ours to publish).

## Accessibility

We aimed for WCAG 2.2 AA:

- Semantic HTML: headings, lists, landmarks, buttons and links. There is a skip link, and focus moves to the page heading on each route change.
- Tap targets of at least 44 by 44 px for main controls, and visible focus outlines.
- Colour is never the only signal. Tags, states and progress also have text or icons.
- `prefers-reduced-motion` is honoured: mascot, confetti and slide animations stop.
- Live regions announce saves, undo and scan results. Drawers move focus inside when they open, close with Escape, and return focus when they close.
- The recap cards move only when tapped, never on a timer.
- The mascot is decorative (`aria-hidden`).

## Third-party dependencies and licences

Runtime dependencies (bundled into the app):

| Package | Version | Licence |
|---|---|---|
| react, react-dom | 19.3.1 | MIT |
| lucide-react | 1.87.0 | ISC |
| qrcode | 1.5.4 | MIT |
| jsqr | 1.4.0 | Apache-2.0 |
| @fontsource-variable/geist (Geist font) | 5.3.0 | SIL Open Font License 1.1 |

Build-only tools (not shipped): vite 8.4.1 (MIT), @vitejs/plugin-react 6.3.1 (MIT), typescript 7.0.2 (Apache-2.0), @types/react, @types/react-dom and @types/qrcode (MIT).

Transitive packages in `package-lock.json` use MIT, ISC, Apache-2.0, BSD-3-Clause, MPL-2.0 and OFL-1.1 licences. All of these allow use in an open-source project. Keep their notices when you redistribute the built app.

## Image and content credits

- Venue photo (`public/img/venue.jpg`): from the official site of the [David L. Lawrence Convention Center](https://www.pittsburghcc.com/). All rights remain with the venue. This image is **not** covered by the MIT licence.
- Teaser thumbnail (`public/img/teaser.jpg`): a still from the official [CHI 2027 Teaser](https://www.youtube.com/watch?v=ZyKljdJ3CJ4) by ACM SIGCHI. All rights remain with ACM SIGCHI. This image is **not** covered by the MIT licence. The video plays from YouTube only after a tap.
- The Span mascot, icons and all other app artwork were drawn for this project and are covered by the MIT licence.
- CHI and SIGCHI are names of ACM SIGCHI. Span is a competition entry and is not an official CHI app.

## Licence

The code is MIT licensed. See [LICENSE](LICENSE). The two third-party images above are excluded.
