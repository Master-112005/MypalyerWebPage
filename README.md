# MyPlayer — web page

A static landing page for **MyPlayer**, built to match the desktop suite's black-and-white liquid-glass theme.

## Preview

Open `index.html` directly in a browser, or serve the folder:

```powershell
npx serve .
```

No build step, framework or dependencies — plain HTML, CSS and JavaScript.

## Files

- `index.html` — page content: hero, apps, features, app previews, FAQ and download.
- `styles.css` — the liquid-glass design system (shared tokens, mock windows, responsive rules, reduced-motion support).
- `app.js` — sticky nav, scroll reveals, accessible tabs, the welcome overlay, the interactive hero player (autoplay, home library, favorites and mini player), the MyCinema player / MyPhotos viewer previews, and the version label, which is fetched from the latest GitHub release at runtime (no version is hardcoded).
- `assets/` — optimized app icons, the four hero demo tracks and their extracted cover art (derived from `../MyPlayer/assets`).

## Links

Download and GitHub buttons point to `https://github.com/Master-112005/MyPlayer`.
