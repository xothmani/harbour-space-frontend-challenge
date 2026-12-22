# Apprenticeship Programme page

An adapted version of Harbour.Space's scholarship page template, built for the Frontend Tech Challenge.
It loads the apprenticeship from the challenge API, keeps the page state in a store, and includes the
three micro-interactions from the brief: a **testimonial slider**, a **button**, and an **FAQ**.

**Stack:** React 19, TypeScript, Vite, Zustand, CSS Modules, Vitest, Testing Library, MSW.

## Run it

```bash
npm install
npm run dev          # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server. A Vite plugin serves the API fixture at `/api/frontend-master.json` (with a 600 ms delay so the loading state is visible). |
| `npm test` | Runs the whole unit/integration suite once. `npm run test:watch` re-runs on change. |
| `npm run typecheck` | `tsc` over the whole project. |
| `npm run lint` | Oxlint. |
| `npm run build` | Typecheck and production build. |

### Using the live API

The real endpoint (`https://harbour.space/challenges/frontend-master.json`) sends no CORS headers, so a
browser cannot call it directly. The dev server proxies it:

```bash
VITE_API_BASE_URL=/live npm run dev
```

`src/mock/scholarship.json` is a copy of that response and is also the fixture the tests use.

## Architecture

Each layer only knows about the one below it, so any layer can be tested or replaced on its own.

```
api         HTTP client: timeouts, abort, typed errors. Raw response shapes (DTOs).
services    The only code that talks to the API. Returns domain objects.
domain      Types, mappers (DTO -> domain, with validation), pure helpers (countdown, formatting).
store       Zustand store created by a factory that takes the service as an argument.
hooks       useTimeLeft (live countdown), useReveal (scroll-in animation).
components  Presentational UI. They receive data and callbacks as props.
pages       ScholarshipPage wires the store to the components.
```

Decisions worth knowing about:

- **The store is a factory** (`createScholarshipStore(service)`), so tests inject a fake or an MSW-backed
  service instead of mocking modules. `useScholarshipStore` is the app's bound instance.
- **The API is never trusted.** `toScholarship` validates the response and throws `InvalidResponseError`
  with a clear message; the page shows an error state with a retry button.
- **Dates:** the API sends `YYYY-MM-DD HH:mm:ss` with no zone; it is treated as UTC. The countdown is a
  pure function of `(target, now)`, and only the countdown components re-render each second.
- **Components stay dumb.** `Slider` is generic (`items`, `renderItem`, `index`, `onChange`) and has no
  idea it shows testimonials.
- **Animations live next to the CSS module that uses them.** CSS Modules rename keyframes per file, so a
  global `@keyframes` would silently never match. `keyframes.test.ts` fails if that happens again.
- **Accessibility:** native buttons with `aria-expanded`/`aria-controls`, a keyboard-operable slider
  (arrows, Home, End) and listbox, visible focus rings, and `prefers-reduced-motion` support.

## Micro-interactions

- **Slider:** drag or swipe (60 px threshold), arrow buttons, keyboard. A "Drag" cursor follows the mouse
  on devices with a fine pointer. A drag never triggers a click on the card underneath.
- **Button:** hover lift, press ripple, and loading -> success states (spinner, then a drawn checkmark).
  Used for Apply, in both the hero and the header badge.
- **FAQ:** one question open at a time, smooth height animation, a "+" toggle that turns into a cross, and
  a custom "Filter by" dropdown that closes an open answer if it gets filtered out.

## Responsive

Designed for 768 / 834 (iPad, iPad Pro portrait), 1024 / 1194 (landscape) and 1440 (desktop), with a
mobile layout below 768. The Figma only had mobile and desktop frames, so the tablet layouts are derived
from them.

## What the API does not provide (and what I did about it)

- **Testimonials:** the API returns `testimonials: []`, but the design's slider is built from testimonial
  cards. Until real ones exist, `src/domain/testimonials.ts` supplies the card copy from the Figma frame.
  It is a stand-in, marked as such in the code.
- **Applying:** there is no application endpoint. `scholarshipService.apply()` is a documented placeholder
  that resolves after a short delay, so the loading/success flow, store and UI are all real and only the
  network call needs swapping.
- **Deadline:** the API's application deadline is in 2020, so the countdown correctly shows
  "Applications closed" instead of inventing a date.

## Tests

Unit tests sit beside the code they cover; the page test exercises the whole flow.

- **API client:** success, HTTP errors, network errors, timeouts, caller aborts.
- **Domain:** mappers (valid and invalid payloads), countdown, formatting.
- **Service:** against MSW, so real `fetch` calls are made against a mocked network.
- **Store:** loading, error and retry, slider bounds, FAQ toggling and filtering, apply.
- **Components:** button states, slider drag and keyboard, FAQ and dropdown, testimonial card.
- **Page:** loads from the API, opens FAQs, filters, applies, and a regression test that every
  scroll-reveal section is actually observed after the data loads.

## Project layout

```
src/
  api/         httpClient, dto
  services/    scholarshipService
  domain/      types, mappers, countdown, format, testimonials
  store/       scholarshipStore, useScholarshipStore
  hooks/       useTimeLeft, useReveal
  components/  Button, Slider, TestimonialCard, Testimonials, Faq, Dropdown, Hero, About, InfoBar, SiteHeader
  pages/       ScholarshipPage
  styles/      tokens, global animation helpers
  mock/        API fixture
  test/        MSW server and test setup
```
