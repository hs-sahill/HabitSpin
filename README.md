# SideQuest

> Too many interests. One adventure at a time.

[Open SideQuest](https://hs-sahill.github.io/SideQuest/)

SideQuest helps you choose what to focus on next. Pull the lever to pick one, two, or three distinct hobbies in a five-second spin. Lock your picks for 7, 14, or 21 days and their spin odds drop to 0% until the lock expires.

Use **My Hobbies** to add, edit, enable, or disable hobbies. **Settings** lets you change the theme, sound, haptics, and motion preferences. SideQuest stores hobbies, locks, and settings in your browser’s `localStorage`. There’s no login, backend, or syncing between devices.

## Install SideQuest

Open the published site once while online so your browser can cache the app. Once the first load finishes, you can use SideQuest offline in the browser or from its installed icon.

- **Desktop (Chrome or Edge)** — click the install icon in the address bar or use the browser menu. Choose **Install SideQuest** when prompted.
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

## Deploy to GitHub Pages

1. Upload the source, including the lockfile and [deployment workflow](.github/workflows/deploy.yml), to a public GitHub repository for free hosting.
2. In the repository, go to **Settings** → **Pages** and choose **GitHub Actions** as the source.
3. Push to `main` or run **Deploy SideQuest to GitHub Pages** from the **Actions** tab. The workflow runs `npm ci` and `npm run build`, then publishes `dist/`.

Find the deployment URL in **Settings** → **Pages**. A project site typically uses `https://<username>.github.io/<repo>/`. The workflow sets `GITHUB_PAGES_BASE` to the path reported by Pages. Local builds default to `/`.

## License

[MIT](LICENSE)
