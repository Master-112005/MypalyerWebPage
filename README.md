# MyPlayer — web page

A static landing page for **MyPlayer**, built to match the desktop suite's black-and-white liquid-glass theme. It ships two switched versions of the site: the Windows page (`index.html`) and the MyCinema Mobile page (`mobile.html`).

## Preview

Open `index.html` directly in a browser, or serve the folder:

```powershell
npx serve .
```

No build step, framework or dependencies — plain HTML, CSS and JavaScript.

## The Windows / Mobile switch

Both pages share the same top bar. A segmented `Windows · Mobile` switch sits in the nav actions on each page:

- `Windows` is selected on `index.html` and links to `mobile.html` for the other one.
- `Mobile` is selected on `mobile.html` and links back to `index.html`.

Each page only carries its own content: the Windows page covers MyMusic / MyCinema / MyPhotos for Windows, and the mobile page covers the Android MyCinema build only. The switch replaces links, so the pages load independently and share `styles.css`.

## Files

- `index.html` — Windows page: hero, apps, features, app previews, FAQ and download.
- `mobile.html` — MyCinema Mobile page: Android hero, feature cards, interactive phone preview (library / player / settings), gesture and update sections, FAQ and APK download.
- `styles.css` — the shared liquid-glass design system (tokens, mock windows, navigation, the Windows / Mobile switch, responsive rules, reduced-motion support).
- `mobile.css` — phone-frame mockups, gesture chips and page-specific layout for `mobile.html`; loaded after `styles.css`.
- `app.js` — sticky nav, scroll reveals, accessible tabs, the welcome overlay, the interactive hero player (autoplay, home library, favorites and mini player), the MyCinema player / MyPhotos viewer previews, and the desktop version label. The version comes from the latest GitHub release at runtime, with `package.json` on the default branch as a fallback when the anonymous API is rate-limited — nothing is hardcoded.
- `mobile.js` — sticky nav, scroll reveals, the phone preview tabs, and the MyCinema Mobile version label / APK link. The version comes from the `Master-112005/MyPlayerMobile` latest release, falling back to `APP_VERSION` in the app's `www/js/core/config.js`, then to the cached value.
- `assets/` — optimized app icons, the four hero demo tracks and their extracted cover art (derived from `../MyPlayer/assets`).

## Links

Desktop download and GitHub buttons point to `https://github.com/Master-112005/MyPlayer`.

The mobile page points to `https://github.com/Master-112005/MyPlayerMobile`; its download buttons use the latest release and switch to the APK asset when GitHub returns one.

## Layout notes

- `html` and `body` clip horizontal overflow so the fixed top bar cannot widen the phone layout viewport.
- Under 560 px the nav links and version chip hide; under 400 px the switch and buttons tighten, and under 345 px the brand wordmark gives way to the logo tile.
