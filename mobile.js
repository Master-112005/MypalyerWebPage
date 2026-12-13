(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- sticky nav state ---------- */
  var nav = document.getElementById("siteNav");
  function updateNav() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  /* ---------- reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  revealEls.forEach(function (el) {
    var delay = parseInt(el.getAttribute("data-reveal-delay") || "0", 10);
    if (delay) el.style.setProperty("--reveal-delay", delay + "ms");
  });

  if (!("IntersectionObserver" in window) || reduceMotion.matches) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- phone preview tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-phone-tab]"));
  var screens = Array.prototype.slice.call(document.querySelectorAll("[data-phone-screen]"));
  var phoneTitle = document.getElementById("phoneTitle");
  var phoneBody = document.getElementById("phoneBody");
  var phoneList = document.getElementById("phoneList");
  var phoneFrame = document.querySelector(".mob-showcase-stage .mp-phone");

  var screenCopy = {
    library: {
      title: "A library that knows your folders",
      body: "Videos are grouped by the folder they live in, each shelf scrolling sideways with poster art, duration and resume progress.",
      points: ["MediaStore and SAF folder sources", "Search across every shelf", "Poster cache built on-device"]
    },
    player: {
      title: "A player that disappears",
      body: "Controls fade away while you watch and return with a tap. The glass chrome keeps the picture first, even in landscape.",
      points: ["Auto-hiding glass controls", "Hold right to play at 2×", "Speed, aspect fit and wake lock"]
    },
    settings: {
      title: "Settings that stay small",
      body: "Add folders, rescan, and choose how playback and updates behave. No accounts, no sync, no dashboard.",
      points: ["Tap to play or pause", "Continue where you left off", "Automatic update checks"]
    }
  };

  function showPhoneTab(name) {
    tabs.forEach(function (tab) {
      var active = tab.getAttribute("data-phone-tab") === name;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
    });

    screens.forEach(function (screen) {
      screen.hidden = screen.getAttribute("data-phone-screen") !== name;
    });

    // The player is shown in landscape, like the app in fullscreen playback;
    // library and settings keep the portrait frame.
    if (phoneFrame) phoneFrame.classList.toggle("is-landscape", name === "player");

    var copy = screenCopy[name];
    if (!copy) return;
    if (phoneTitle) phoneTitle.textContent = copy.title;
    if (phoneBody) phoneBody.textContent = copy.body;
    if (phoneList) {
      while (phoneList.firstChild) phoneList.removeChild(phoneList.firstChild);
      copy.points.forEach(function (point) {
        var li = document.createElement("li");
        li.textContent = point;
        phoneList.appendChild(li);
      });
    }
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      showPhoneTab(tab.getAttribute("data-phone-tab"));
    });

    tab.addEventListener("keydown", function (event) {
      var next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (event.key === "Home") next = tabs[0];
      if (event.key === "End") next = tabs[tabs.length - 1];
      if (!next) return;
      event.preventDefault();
      next.focus();
      showPhoneTab(next.getAttribute("data-phone-tab"));
    });
  });

  if (tabs.length) showPhoneTab("library");

  /* ---------- keep the displayed version in sync with the latest release ---------- */
  var versionCacheKey = "mycinema-latest-release";

  function parseVersion(value) {
    var match = /^(\d+)\.(\d+)\.(\d+)$/.exec(value || "");
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
  }

  function paintVersion(version) {
    if (!parseVersion(version)) return;
    var nodes = document.querySelectorAll("[data-mobile-version]");
    Array.prototype.forEach.call(nodes, function (node) {
      node.textContent = version;
    });
  }

  function readVersionCache() {
    try {
      var cached = JSON.parse(window.localStorage.getItem(versionCacheKey) || "null");
      return cached && typeof cached.version === "string" ? cached : null;
    } catch (error) {
      return null;
    }
  }

  function useApkAsset(release) {
    if (!release || !Array.isArray(release.assets)) return;
    var apk = null;
    release.assets.forEach(function (asset) {
      if (apk) return;
      if (asset && typeof asset.name === "string" && /\.apk$/i.test(asset.name) && asset.browser_download_url) {
        apk = asset;
      }
    });
    if (!apk) return;
    var links = document.querySelectorAll("[data-mobile-download]");
    Array.prototype.forEach.call(links, function (link) {
      link.href = apk.browser_download_url;
    });
  }

  function syncMobileVersion() {
    // The page never hardcodes a version. The cached value paints instantly and is
    // revalidated against the mobile repository's latest GitHub release.
    var cached = readVersionCache();
    if (cached) paintVersion(cached.version);
    if (typeof window.fetch !== "function") return;

    window.fetch("https://api.github.com/repos/Master-112005/MyPlayerMobile/releases/latest", {
      cache: "no-store",
      credentials: "omit",
      headers: { Accept: "application/vnd.github+json" }
    }).then(function (response) {
      if (!response.ok) throw new Error("GitHub API request failed: " + response.status);
      return response.json();
    }).then(function (release) {
      var version = release && typeof release.tag_name === "string" ? release.tag_name.replace(/^v/i, "") : "";
      if (!parseVersion(version)) throw new Error("Unreadable release version");
      paintVersion(version);
      useApkAsset(release);
      try {
        window.localStorage.setItem(versionCacheKey, JSON.stringify({ version: version, savedAt: Date.now() }));
      } catch (error) {}
    }).catch(function () {
      // The API is anonymous and rate-limited. raw.githubusercontent.com sends
      // CORS headers, so the version in the app's config is a dependable fallback.
      return window.fetch("https://raw.githubusercontent.com/Master-112005/MyPlayerMobile/master/www/js/core/config.js", {
        cache: "no-store",
        credentials: "omit"
      }).then(function (response) {
        if (!response.ok) throw new Error("Config request failed: " + response.status);
        return response.text();
      }).then(function (text) {
        var match = /APP_VERSION\s*=\s*['"]([0-9]+\.[0-9]+\.[0-9]+)['"]/.exec(text || "");
        var version = match ? match[1] : "";
        if (!parseVersion(version)) return;
        paintVersion(version);
        try {
          window.localStorage.setItem(versionCacheKey, JSON.stringify({ version: version, savedAt: Date.now() }));
        } catch (error) {}
      }).catch(function () {
        /* Offline: keep the cache and the placeholder. */
      });
    });
  }

  syncMobileVersion();
})();
