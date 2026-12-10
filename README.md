# HabitSpin

> Too many interests. One adventure at a time.

[Open HabitSpin](https://hs-sahill.github.io/HabitSpin/)

[Download HabitSpin for Windows](https://github.com/hs-sahill/HabitSpin/releases/download/windows-v0.1.0/HabitSpin.exe)

HabitSpin helps you choose what to focus on next. Pull the lever to pick one, two, or three distinct hobbies in a five-second spin. Lock your picks for 7, 14, or 21 days and their spin odds drop to 0% until the lock expires.

Use **My Hobbies** to add, edit, enable, or disable hobbies. **Settings** lets you change the theme, sound, haptics, and motion preferences. HabitSpin stores hobbies, locks, and settings in your browser’s `localStorage`. There’s no login, backend, or syncing between devices.

## Install HabitSpin

Open the published site once while online so your browser can cache the app. Once the first load finishes, you can use HabitSpin offline in the browser or from its installed icon.

- **Desktop (Chrome or Edge)** — click the install icon in the address bar or use the browser menu. Choose **Install HabitSpin** when prompted.
- **Android (Chrome)** — open the browser menu, choose **Add to home screen**, then **Install**.
- **iPhone or iPad (Safari)** — use **Share** → **Add to Home Screen**. Turn on **Open as Web App** if shown, then tap **Add**.

## Run locally

Use Node.js 22.12 or newer. The deployment workflow uses Node.js 26.

```sh
npm install && npm run dev
```

To check offline behavior, build and preview the production app.

```sh
npm run build
npm run preview
```

Open the preview URL, let the service worker finish installing, then go offline and reload the page.

## Build the Windows app

On Windows, build the 64-bit installer from the project root.

```sh
npm ci
npm --prefix desktop ci
npm run build:windows
```

Run `release/HabitSpin.exe` to install it, then search for **HabitSpin** in Windows Start. The desktop app works offline from its first launch.

## Deploy to GitHub Pages

1. Upload the source, including the lockfile and [deployment workflow](.github/workflows/deploy.yml), to a public GitHub repository for free hosting.
2. In the repository, go to **Settings** → **Pages** and choose **GitHub Actions** as the source.
3. Push to `main` or run **Deploy HabitSpin to GitHub Pages** from the **Actions** tab. The workflow runs `npm ci` and `npm run build`, then publishes `dist/`.

Find the deployment URL in **Settings** → **Pages**. A project site typically uses `https://<username>.github.io/<repo>/`. The workflow sets `GITHUB_PAGES_BASE` to the path reported by Pages. Local builds default to `/`.
