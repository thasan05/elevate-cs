# Elevate CS

A marketing/landing website for a computer science community initiative, built with Next.js, TypeScript, and Tailwind CSS.

## Overview

Elevate CS is a single-page site presenting a CS community organization: who it is, what it runs, and how to get involved — hero section, about, initiatives, events, news, team, impact metrics, testimonials, and a call to action.

## Sections

| Component | Purpose |
|---|---|
| `Hero` | Landing banner |
| `About` | Organization overview |
| `Initiatives` | Programs/initiatives run by the community |
| `Events` | Upcoming or past events |
| `News` | Announcements/updates |
| `Team` | Team/leadership listing |
| `Impact` | Impact metrics (via `AnimatedCounter`) |
| `Testimonials` | Member/participant testimonials |
| `CTA` | Call-to-action section |
| `Footer` | Site footer |

Shared UI touches include a command menu (`CommandMenu`), cursor glow effect, magnetic buttons, scroll progress indicator, and section reveal animations (`components/shared/`).

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router) + React 19 + TypeScript
- Tailwind CSS + `tailwindcss-animate`
- Radix UI primitives (dialog, dropdown menu, tabs)
- Framer Motion for animation
- `cmdk` for the command menu

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run start
npm run lint
```

## Known Limitations

- Content (team members, events, testimonials) is defined in the section components rather than pulled from a CMS or database — updating content means editing code directly.
- No automated tests included.

## Author

Tanvir Hasan
