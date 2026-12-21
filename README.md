# MyPlayer — web page

A static landing site for **MyPlayer**, the black-and-white liquid-glass desktop suite for Windows, and **MyCinema Mobile**, the Android version of its cinema app. The site is plain HTML, CSS and JavaScript — no build step, framework, package install or generated bundle.

It ships as two independent pages with a shared visual system and a `Windows · Mobile` switch in the top bar:

| Page | File | Covers |
| --- | --- | --- |
| Windows landing page | `windows.html` | MyPlayer for Windows — MyMusic, MyCinema and MyPhotos |
| MyCinema Mobile landing page | `mobile.html` | MyCinema for Android — local video library, glass player and live captions |

> **Naming note:** `index.html` was renamed to `windows.html`. `styles.css` was renamed to `windows.css`, and `app.js` was renamed to `windows.js`. The mobile files kept their names: `mobile.html`, `mobile.css` and `mobile.js`.

## Preview

Open `windows.html` directly in a browser, or open `mobile.html` for the Android page. To serve the folder locally:

```powershell
npx serve .
```

Then visit `/windows.html` or `/mobile.html`. Because there is no `index.html`, a static host that expects a default document at `/` needs its directory index configured to `windows.html` (or a redirect put in place).

## Page structure

### Windows page (`windows.html`)

The Windows page is the full suite landing page. Its main sections, in order:

1. **Hero (`#top`)** — “Music, cinema and photos. One glass window.” with download and “Explore the apps” buttons, platform/offline/version meta, and an interactive MyMusic glass window on the right. The hero player includes a home library, recommendations, favourites, playlists, a playing queue, mini player, seek/volume controls and a visualizer.
2. **Apps (`#apps`)** — cards for **MyMusic**, **MyCinema** and **MyPhotos**, each with its own icon and short summary. MyCinema's card covers format support, resume positions, subtitle settings and optional 200% volume boost.
3. **Features (`#features`)** — bento grid of feature cards (library-first design, built to see every photo format, small-window Electron architecture, etc.) followed by a specifications strip: Windows 10 / 11 x64, libmpv + FFmpeg, HEIC / TIFF / DNG / RAW and Electron 45 with vanilla JS.
4. **Live Captions (`#live-captions`)** — its own standalone section placed **above** “Take a closer look.” See [Live captions](#live-captions-new) below.
5. **Showcase (`#inside`)** — “Take a closer look.” with an accessible tab rail for **MyMusic**, **MyCinema** and **MyPhotos** previews:
   - **MyMusic** — MyMusic home screen mock with recommendations, playlists and now-playing bar.
   - **MyCinema** — video library grid that opens into a mock glass player with seek, skip, volume, subtitle/size settings, close and return controls.
   - **MyPhotos** — photo gallery with folder filter chips, sorting, title search, summary count and a photo viewer.
6. **FAQ (`#faq`)** — expandable `<details>` questions covering supported video formats, local/offline use and desktop details.
7. **Download (`#download`)** — final download panel linking to the latest GitHub release and the GitHub repository.
8. **Footer** — creator feature card (portrait, name and links to GitHub, LinkedIn and portfolio), product/resource link columns and the current desktop version.

### Mobile page (`mobile.html`)

The mobile page promotes only **MyCinema Mobile** for Android:

1. **Hero (`#top`)** — “Your cinema. In your pocket.” with APK download / features buttons, Android 6.0+ meta and an animated phone mockup loaded with the MyCinema shelves. Floating gesture chips advertise **Rewind · 2×** and **Forward · 2×**.
2. **Features (`#features`)** — bento cards for folder-grouped shelves, hold-to-play at 2×, resume progress, SRT/VTT subtitles, speed/fit/rotation and in-app APK updates. The spec strip lists Android 6.0+, local files only, SRT/VTT subtitles and in-app APK updates.
3. **Live Captions (`#live-captions`)** — its own standalone section placed **above** “Take a closer look.” See below.
4. **Inside (`#inside`)** — “Take a closer look” with a three-tab interactive phone preview (**Library**, **Player**, **Settings**). Selecting a tab swaps the screen shown inside the phone frame, updates the surrounding heading, paragraph and bullet list, and rotates the phone into landscape for the Player tab. The preview includes phone-style library shelves, playback controls, the settings list and home bar.
5. **Gestures (`#gestures`)** — explains the signature hold-left-to-rewind / hold-right-to-forward 2× gesture with rewind/forward cards, tiny timeline demos and gesture notes. Below it, a **Swipe gestures** block adds six glass cards with direction arrows: **Swipe left** (right → left) and **Swipe right** (left → right) scrub the timeline and seek on release; **Swipe up / Swipe down** on the far-left edge brighten and dim the picture; **Swipe up / Swipe down** on the far-right edge raise and lower the volume. Shared notes state that the edge strips are the outer 16% of the video, horizontal drags are proportional to the timeline, and a vertical drag in the centre does nothing.
6. **Updates (`#updates`)** — update banner and “What's new” sheet mockup alongside copy explaining the GitHub release feed, launch/six-hour checks, release notes and quiet dismissal.
7. **FAQ (`#faq`)** — account/cloud, APK install, video formats, update delivery, iPhone availability and Windows relationship questions.
8. **Download (`#download`)** — APK download panel linking to the latest release and GitHub repository.
9. **Footer** — the same creator feature card, mobile section links and resources, including a link back to `windows.html`.

## The Windows / Mobile switch

Both pages share the same top bar. A segmented `Windows · Mobile` control sits in the nav actions:

- On `windows.html`, **Windows** has `aria-current="page"` and links to itself; **Mobile** links to `mobile.html`.
- On `mobile.html`, **Mobile** has `aria-current="page"` and links to itself; **Windows** links to `windows.html`.

Each page contains only its own content and loads its own script (`windows.js` for Windows, `mobile.js` for Mobile). Both pages load `windows.css`; `mobile.html` also loads `mobile.css` after it. The switch is plain links, so either page can be opened, bookmarked or served independently.

### Version labels and download links

Nothing in the site hardcodes an app version:

- **Windows (`windows.js`)** fetches the latest release from `Master-112005/MyPlayer` and paints every `[data-app-version]` element. If the GitHub API is unavailable or rate-limited, it falls back to `package.json` on the repository's default branch. A cached version is painted immediately, and the layout degrades gracefully offline.
- **Mobile (`mobile.js`)** fetches the latest release from `Master-112005/MyPlayerMobile`, paints every `[data-mobile-version]` element and points `[data-mobile-download]` buttons at the APK asset when the release includes one. It caches the result in `localStorage` under `mycinema-latest-release`, falls back to `APP_VERSION` in `www/js/core/config.js`, and then to the cached value.

## Live captions (new)

Both pages now present **Live captions** as its own section, directly above the “Take a closer look” showcase.

### Placement

- `windows.html`: between `#features` and `#inside`, with `<section class="section live-captions-section" id="live-captions" aria-labelledby="liveCaptionsTitle">`.
- `mobile.html`: between `#features` and `#inside`, using the same section ID and structure.

The section is self-contained: a `.section-head` introduces it, followed by `.live-captions`.

### Section heading and copy

- **Kicker:** `New feature`
- **Heading (`#liveCaptionsTitle`):** `Live Captions.`
- **Windows intro:** “No subtitle file? Let MyCinema listen and write the captions for you.”
- **Mobile intro:** “No subtitle file? MyCinema Mobile can write the captions for you.”
- **Windows detail copy:** explains that MyCinema listens to the video's audio and writes English captions inside the player, that the speech engine and model download once, and that everything then runs offline. The right-hand heading is “Captions, even when there's no subtitle file.”
- **Mobile detail copy:** explains that MyCinema Mobile transcribes speech on the phone and lays English captions over the video, with a one-time model download for offline use. The right-hand heading is “No SRT or VTT? No problem.”
- **Feature bullets on both pages:**
  - Language modes: English, Japanese → English, Korean → English and Auto-detect → English.
  - Models: Fast (~150 MB) and Accurate (~370 MB) Whisper models; Accurate is recommended for Japanese and Korean.
  - Where to enable it: on Windows, the player's Subtitles panel or MyCinema settings; on Mobile, Settings → Live captions or the Subtitles button in the player.

### Layout and styling

The feature uses an **open split layout with no outer box** — no card background, border, padding or shadow around the whole block:

- `.live-captions` is a two-column CSS grid (`minmax(0, 1.08fr) minmax(0, .92fr)`) with a 44px gap and `align-items: center`.
- The **video sits on the left** in `.live-captions-media`, a rounded 16:9 frame with a thin glass border and soft shadow.
- The **copy sits on the right** in `.live-captions-copy`: heading, paragraph and the shared `.panel-list` bullet style.
- At `max-width: 940px` the grid collapses to one column with a 26px gap; the video stacks above the copy.
- At `max-width: 560px` the gap tightens to 20px, the video corner radius drops to 16px and the copy heading uses a fluid mobile size.

The markup lives in both HTML files, and the styles live at the end of `windows.css` under the `live captions feature` comment.

### Video and poster assets

The demo shows Korean dialogue on screen with live English captions burned into the video:

- `assets/LiveCaptions.mp4` — source clip copied from the workspace root (`LiveCaptions.mp4`), 1920×1080, H.264 video + AAC audio, about 23.6 seconds, ~22.2 MB.
- `assets/live-captions-poster.jpg` — poster frame extracted at 14 seconds (where the caption is visible), scaled to 1280px wide and saved as a ~48 KB JPEG so the section has an immediate visual before playback.

Both pages use the same `<video>` setup:

```html
<video controls muted loop playsinline autoplay preload="metadata"
       poster="assets/live-captions-poster.jpg" width="1920" height="1080">
  <source src="assets/LiveCaptions.mp4" type="video/mp4">
  ...
</video>
```

It autoplays muted and loops, with native controls so visitors can unmute or scrub. The fallback text links directly to the MP4 for browsers without HTML video.

A credit overlay sits at the **top-left of the video frame** on both pages: `Clip from Take_Charge_of_My_Heart_2026_S01E01`. It is markup `<figcaption class="live-captions-credit">` inside `.live-captions-media`, styled in `windows.css` as a small translucent pill with backdrop blur, `pointer-events: none`, ellipsis truncation on very small screens and tighter sizing below 560px.

## Files

| File | Purpose |
| --- | --- |
| `windows.html` | Windows / MyPlayer landing page (formerly `index.html`). |
| `mobile.html` | MyCinema Mobile landing page. |
| `windows.css` | Shared liquid-glass design system used by both pages (formerly `styles.css`). |
| `mobile.css` | Mobile-only phone mockups, gesture and update layouts; loaded after `windows.css`. |
| `windows.js` | Interactivity for the Windows page (formerly `app.js`). |
| `mobile.js` | Interactivity for the Mobile page. |
| `README.md` | This guide. |
| `assets/` | Icons, demo audio and cover art, creator portrait, live captions video and poster. |

### `windows.css`

The shared stylesheet defines the whole visual language:

- Design tokens on `:root` — dark color scheme, font stack, ink/muted/faint colors, line colors, glass tint, radius and easing.
- Ambient background layers (`.page-glow`, glows, grain), base resets, focus-visible ring, skip link and custom scrollbar.
- Fixed glass top navigation, brand tile, version chip, nav links, buttons and the `Windows · Mobile` `suite-switch` pill.
- Section headings and kickers, hero layout, buttons and meta rows.
- App cards, bento feature grid, spec strip, showcase tabs/glider, panel copy and list styles.
- Replica mock windows: the MyMusic hero player, the MyCinema library and player, the MyPhotos gallery/viewer, and the phone preview base.
- The **Live Captions** section styles (`.live-captions`, `.live-captions-media`, `.live-captions-copy` and responsive rules).
- FAQ, download panel, creator footer, footer columns and bottom bar.
- Scroll-reveal transitions (`[data-reveal]`) and `prefers-reduced-motion` handling.
- Responsive breakpoints at 1060px, 940px, 760px, 640px, 560px, 400px and 345px, plus the shared mobile breakpoints.

### `mobile.css`

Adds only what the Android page needs, reusing the tokens from `windows.css`:

- Mobile hero layout and phone stage/halo.
- The full `.mp-phone` frame, status bar, top bar, update banner, folder shelves, cards, player screen, transport controls, timeline and home bar.
- Settings sheet/layout styles used inside the phone mock.
- Floating rewind/forward chips.
- Mobile feature card art (`mob-shelf-art`, update banner/sheet mockup).
- `mob-showcase`, gesture grid/cards/notes and updates section layouts.
- The **Swipe gestures** block: `.mob-swipe` divider/header, `.mob-swipe-grid` (3 columns on desktop, 2 columns below 1060px, 1 column below 760px), `.mob-swipe-card` glass tiles, arrow `.mob-swipe-icon`, `.mob-swipe-tag` direction/edge labels, and the shared `.mob-gesture-note` footnotes.
- Mobile-only responsive rules at 1060px, 900px, 760px and 560px, plus reduced-motion overrides.

### `windows.js`

Plain IIFE, no dependencies. Handles:

- **Sticky nav state** (`is-scrolled` class on scroll) and **scroll-reveal** observers with optional `data-reveal-delay`. Reduced-motion visitors see content immediately.
- **Desktop version sync** — latest GitHub release, `package.json` fallback, cached version and safe offline fallback.
- **Showcase tabs** — `aria-selected`, roving `tabindex`, panel `hidden` switching, keyboard arrow/Home/End support and glider positioning.
- **Showcase previews** — MyMusic recommendations toggle, MyCinema mock player (per-video title, duration, seek, skip ±10 seconds, play/pause, volume, mute, settings panel for subtitle position and size), and MyPhotos filtering, sorting, title search, viewer and summary updates.
- **MyMusic hero player** — real `<audio>` playback wired to the four demo tracks, cover art, favorites, playlist/queue management, seek bar, volume, playback options, recommendation cards, search, home view, window controls and mini player. If the browser blocks sound-on autoplay, it starts muted and unmutes on the first interaction.
- **Pointer tilt** on the hero mock window.

### `mobile.js`

Plain IIFE, no dependencies. Handles:

- Sticky nav state and scroll-reveal observers (with reduced-motion bypass).
- The phone preview tabs: switching `[data-phone-screen]` panels, updating `#phoneTitle`, `#phoneBody` and `#phoneList`, rotating the phone to landscape for the Player tab, and ARIA selected/tabindex state.
- Mobile release sync: latest `MyPlayerMobile` release, APK download links, `localStorage` cache and `config.js` fallback.

## Assets

All paths in `assets/`:

- **App icons:** `myplayer-64.png` (favicon / brand tiles), `mymusic-128.png`, `mycinema-128.png`, `myphotos-128.png`.
- **Live captions:** `LiveCaptions.mp4`, `live-captions-poster.jpg`.
- **Creator:** `creator-rakesh.jpg` (footer portrait, 640×863, lazy-loaded).
- **Hero demo music:** `All The Stars (From "Black Panther: The Album").mp3`, `Empire State Of Mind.mp3`, `Leaving Home.mp3`, `MOONFALL Luka Kloser - One More Time.mp3`.
- **Cover art:** `cover-all-the-stars.jpg`, `cover-empire-state.jpg`, `cover-leaving-home.jpg`, `cover-moonfall.jpg`.

Audio tracks and cover art are derived from `../MyPlayer/assets`. The live captions clip/poster are derived from `../LiveCaptions.mp4` at the workspace root.

## External links and data

- **Desktop app:** [github.com/Master-112005/MyPlayer](https://github.com/Master-112005/MyPlayer); download buttons target `/releases/latest`.
- **Mobile app:** [github.com/Master-112005/MyPlayerMobile](https://github.com/Master-112005/MyPlayerMobile); download buttons target `/releases/latest` and are upgraded to the APK asset when found.
- **Third-party notices:** linked from the Windows footer to `MyPlayer/blob/main/THIRD_PARTY_NOTICES.md`.
- **Creator links:** GitHub (`Master-112005`), LinkedIn (`112005-rakesh`) and `penugonda-rakesh.vercel.app` in both footers.
- The only network requests made by the pages are GitHub release/config fetches for version labels and download links, plus external links when clicked. Video and audio assets are served locally from `assets/`.

## Accessibility and motion

- Skip-to-content link at the top of both pages.
- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), labelled navs and buttons.
- ARIA tabs on the showcase and phone previews (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `tabindex`), plus hidden panels.
- Descriptive labels on icon-only buttons and the live captions video.
- `:focus-visible` outline for keyboard users.
- `prefers-reduced-motion: reduce` disables animations, transitions, smooth scrolling and reveal transforms; `windows.js` and `mobile.js` also show reveal content immediately when reduced motion is requested.
- Live caption videos are muted for autoplay compliance and include native controls so visitors can turn sound on themselves.

## Layout notes

- `html` and `body` clip horizontal overflow so the fixed top bar and mock devices cannot widen the viewport.
- Under 560px the nav links and version chip hide; under 400px the switch and buttons tighten; under 345px the brand wordmark gives way to the logo tile. The mobile CSS carries matching breakpoints for the phone frame and hero type.
- The Live Captions grid stays video-left / copy-right down to 940px; below that it stacks video-first.
- The Windows showcase and Mobile showcase collapse to one column earlier than the Live Captions section (around 1060px), matching their own preview layouts.
- Reveal elements start hidden only when JavaScript adds the `js` class to `<html>`, so content remains readable without JavaScript.
