# MyPlayer — web page

A static landing page for **MyPlayer**, built to match the desktop suite's black-and-white liquid-glass theme. It includes a dedicated page for **MyCinema Mobile**, the Android build of the cinema app.

## Preview

Open `index.html` directly in a browser, or serve the folder:

```powershell
npx serve .
```

No build step, framework or dependencies — plain HTML, CSS and JavaScript.

## Files

- `index.html` — desktop page: hero, apps, the mobile teaser, features, app previews, FAQ and download.
- `mobile.html` — MyCinema Mobile page: Android hero, feature cards, interactive phone preview (library / player / settings), gesture and update sections, FAQ and APK download.
- `styles.css` — the shared liquid-glass design system (tokens, mock windows, responsive rules, reduced-motion support) plus the mobile teaser on the desktop page.
- `mobile.css` — phone-frame mockups, gesture chips and page-specific layout for `mobile.html`; loaded after `styles.css`.
- `app.js` — sticky nav, scroll reveals, accessible tabs, the welcome overlay, the interactive hero player (autoplay, home library, favorites and mini player), the MyCinema player / MyPhotos viewer previews, and the desktop version label, which is fetched from the latest GitHub release at runtime (no version is hardcoded).
- `mobile.js` — sticky nav, scroll reveals, the phone preview tabs, and the MyCinema Mobile version label / APK link, fetched from `Master-112005/MyPlayerMobile` releases at runtime.
- `assets/` — optimized app icons, the four hero demo tracks and their extracted cover art (derived from `../MyPlayer/assets`).

## Links

Desktop download and GitHub buttons point to `https://github.com/Master-112005/MyPlayer`.

The mobile page points to `https://github.com/Master-112005/MyPlayerMobile`; its download buttons use the latest release and switch to the APK asset when GitHub returns one.
