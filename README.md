# MINI PROJECT 01 (24INMCAR392) — Classroom Live Wallpaper

A production-ready, neo-brutalist web-based live wallpaper for the **INMCA 2024–2029 Semester 6** classroom at **Amal Jyothi College of Engineering**, designed for 16:9 SenseBoard displays (`1920×1080` and `3840×2160`) via **Lively Wallpaper**.

## Tech Stack
- **React 19** + **TypeScript (strict mode)** + **Vite**
- **Tailwind CSS v4** + **Lucide React**
- **Vitest** for unit testing
- **Vercel** static hosting

## Local Setup & Development
```bash
npm install
npm run dev
```

## Testing & Production Build
```bash
npx vitest run
npx tsc --noEmit
npm run build
```

## Remote Schedule & Version Updates
- **`public/schedule.json`**: Fetched on startup and every 60 seconds with `no-store` caching, runtime validation, `localStorage` last-known-good fallback, and bundled fallback.
- **`public/version.json`**: Polled every 120 seconds. Incrementing `version` triggers a safe automatic reload on classroom displays.

## Vercel Deployment
1. Push this repository to GitHub.
2. Import the repository in Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. `vercel.json` configures `Cache-Control: no-cache, no-store, must-revalidate` for `/schedule.json` and `/version.json`.

## Lively Wallpaper Installation
1. Open **Lively Wallpaper** on the classroom SenseBoard.
2. Click **Add Wallpaper (+)** → **Enter URL**.
3. Paste your production Vercel URL and save.
4. Set it as the active desktop wallpaper.
