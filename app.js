(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* ---------- sticky nav state ---------- */
  var nav = document.getElementById("siteNav");
  function updateNav() {
    if (!nav) return;
    nav.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  updateNav();
  window.addEventListener("scroll", updateNav, { passive: true });

  /* ---------- welcome overlay ---------- */
  var welcomeOverlay = document.getElementById("welcomeOverlay");
  var welcomeTimer = 0;

  function setWelcomeHint(text) {
    var hint = document.getElementById("welcomeHint");
    if (hint) hint.textContent = text;
  }

  function dismissWelcome() {
    if (!welcomeOverlay || welcomeOverlay.hidden) return;
    if (welcomeTimer) clearTimeout(welcomeTimer);
    welcomeOverlay.classList.add("is-hidden");
    setTimeout(function () { welcomeOverlay.hidden = true; }, 520);
  }

  if (welcomeOverlay) {
    welcomeTimer = setTimeout(dismissWelcome, 5000);
    var welcomeClose = document.getElementById("welcomeClose");
    if (welcomeClose) welcomeClose.addEventListener("click", dismissWelcome);
    welcomeOverlay.addEventListener("click", function (event) {
      if (event.target === welcomeOverlay) dismissWelcome();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !welcomeOverlay.hidden) dismissWelcome();
    });
  }

  /* ---------- keep the displayed version in sync with the latest release ---------- */
  var versionCacheKey = "myplayer-latest-release";

  function versionNodes() {
    return Array.prototype.slice.call(document.querySelectorAll("[data-app-version]"));
  }

  function parseVersion(value) {
    var match = /^(\d+)\.(\d+)\.(\d+)$/.exec(value || "");
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
  }

  function paintVersion(version) {
    if (!parseVersion(version)) return;
    versionNodes().forEach(function (node) {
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

  function syncAppVersion() {
    // No version is written into the page. The last known value is cached only so the
    // first paint is instant and offline viewers still see something; every load
    // revalidates against the latest GitHub release.
    var cached = readVersionCache();
    if (cached) paintVersion(cached.version);
    if (typeof window.fetch !== "function") return;

    window.fetch("https://api.github.com/repos/Master-112005/MyPlayer/releases/latest", {
      cache: "no-store",
      credentials: "omit",
      headers: { Accept: "application/vnd.github+json" }
    }).then(function (response) {
      if (!response.ok) throw new Error("GitHub API request failed: " + response.status);
      return response.json();
    }).then(function (release) {
      var version = release && typeof release.tag_name === "string" ? release.tag_name.replace(/^v/i, "") : "";
      if (!parseVersion(version)) return;
      paintVersion(version);
      try {
        window.localStorage.setItem(versionCacheKey, JSON.stringify({ version: version, savedAt: Date.now() }));
      } catch (error) {}
    }).catch(function () {
      // The API is anonymous and rate-limited. raw.githubusercontent.com sends
      // CORS headers, so package.json on the default branch is a dependable fallback.
      return window.fetch("https://raw.githubusercontent.com/Master-112005/MyPlayer/main/package.json", {
        cache: "no-store",
        credentials: "omit"
      }).then(function (response) {
        if (!response.ok) throw new Error("Package request failed: " + response.status);
        return response.json();
      }).then(function (pkg) {
        var version = pkg && typeof pkg.version === "string" ? pkg.version : "";
        if (!parseVersion(version)) return;
        paintVersion(version);
        try {
          window.localStorage.setItem(versionCacheKey, JSON.stringify({ version: version, savedAt: Date.now() }));
        } catch (error) {}
      }).catch(function () {
        /* Offline: keep the cached version or the placeholder. */
      });
    });
  }

  syncAppVersion();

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

  /* ---------- showcase tabs ---------- */
  var rail = document.querySelector(".tab-rail");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var glider = document.querySelector(".tab-glider");
  var panels = Array.prototype.slice.call(document.querySelectorAll(".tab-panel"));

  function activeTab() {
    return tabs.filter(function (tab) {
      return tab.getAttribute("aria-selected") === "true";
    })[0] || tabs[0];
  }

  function moveGlider(tab) {
    if (!rail || !glider || !tab) return;
    glider.style.width = tab.offsetWidth + "px";
    glider.style.transform = "translateX(" + tab.offsetLeft + "px)";
  }

  var sxFrames = Array.prototype.slice.call(document.querySelectorAll("[data-sx-frame]"));

  function sxFitFrames() {
    sxFrames.forEach(function (frame) {
      var nativeWidth = Number(frame.getAttribute("data-sx-w")) || 1;
      var width = frame.clientWidth;
      if (!width) return;
      frame.style.setProperty("--sx-scale", (width / nativeWidth).toFixed(4));
    });
  }

  function selectTab(tab, focus) {
    if (!tab) return;
    tabs.forEach(function (item) {
      var selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== tab.getAttribute("aria-controls");
    });
    requestAnimationFrame(sxFitFrames);
    moveGlider(tab);
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (event) {
      var index = tabs.indexOf(tab);
      var next = null;

      if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      else if (event.key === "Home") next = tabs[0];
      else if (event.key === "End") next = tabs[tabs.length - 1];

      if (!next) return;
      event.preventDefault();
      selectTab(next, true);
    });
  });

  if (tabs.length) {
    requestAnimationFrame(function () { moveGlider(activeTab()); });
    window.addEventListener("resize", function () { moveGlider(activeTab()); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { moveGlider(activeTab()); });
    }
  }

  /* ---------- showcase previews ---------- */
  var sxRecToggle = document.getElementById("sxRecToggle");
  if (sxRecToggle) {
    var sxRecCard = document.getElementById("sxRecCard");
    sxRecToggle.addEventListener("click", function () {
      var open = sxRecCard.hidden;
      sxRecCard.hidden = !open;
      sxRecToggle.setAttribute("aria-expanded", String(open));
    });
  }

  var sxMusicPlay = document.getElementById("sxMusicPlay");
  var sxNowTitle = document.getElementById("sxNowTitle");
  var sxNowArtist = document.getElementById("sxNowArtist");

  function sxNowPlaying(title, artist) {
    sxNowTitle.textContent = title;
    sxNowArtist.textContent = artist;
    sxMusicPlay.classList.add("is-playing");
    sxMusicPlay.setAttribute("aria-label", "Pause");
    sxMusicPlay.setAttribute("title", "Pause");
  }

  if (sxMusicPlay) {
    sxMusicPlay.addEventListener("click", function () {
      var playing = sxMusicPlay.classList.toggle("is-playing");
      sxMusicPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
      sxMusicPlay.setAttribute("title", playing ? "Pause" : "Play");
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll(".sx-playlist-card"), function (card) {
    card.addEventListener("click", function () {
      sxNowPlaying(card.querySelector("strong").textContent, "Playlist");
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll(".sx-rec-song"), function (song) {
    song.addEventListener("click", function () {
      sxNowPlaying(song.querySelector("strong").textContent, song.querySelector("small").textContent);
    });
  });

  var sxVideoGrid = document.getElementById("sxVideoGrid");
  if (sxVideoGrid) {
    var sxCinemaPlayer = document.getElementById("sxCinemaPlayer");
    var sxVideos = Array.prototype.slice.call(sxVideoGrid.querySelectorAll(".sx-video"));
    var sxVideoTitle = document.getElementById("sxVideoTitle");
    var sxVideoCurrent = document.getElementById("sxVideoCurrent");
    var sxVideoRemaining = document.getElementById("sxVideoRemaining");
    var sxVideoSeek = document.getElementById("sxVideoSeek");
    var sxVideoPlay = document.getElementById("sxVideoPlay");
    var sxVideoFrame = document.getElementById("sxVideoFrame");
    var sxCinemaClose = document.getElementById("sxCinemaClose");
    var sxVideoBack = document.getElementById("sxVideoBack");
    var sxVideoForward = document.getElementById("sxVideoForward");
    var sxVideoSettings = document.getElementById("sxVideoSettings");
    var sxVideoSettingsPanel = document.getElementById("sxVideoSettingsPanel");
    var sxVideoVolume = document.getElementById("sxVideoVolume");
    var sxVideoVolumeValue = document.getElementById("sxVideoVolumeValue");
    var sxVideoMute = document.getElementById("sxVideoMute");
    var sxVideoIndex = 0;
    var sxVideoDuration = 0;
    var sxVolumeBeforeMute = 75;
    var sxCinemaFrame = sxCinemaPlayer.closest("[data-sx-frame]");

    var sxSetCinemaMode = function (player) {
      if (!sxCinemaFrame) return;
      var nativeWidth = player ? 1100 : 700;
      if (player) {
        sxCinemaFrame.classList.add("is-player");
        sxCinemaFrame.setAttribute("data-sx-w", "1100");
        sxCinemaFrame.setAttribute("data-sx-h", "619");
      } else {
        sxCinemaFrame.classList.remove("is-player");
        sxCinemaFrame.setAttribute("data-sx-w", "700");
        sxCinemaFrame.setAttribute("data-sx-h", "600");
      }
      var width = sxCinemaFrame.clientWidth;
      if (width) sxCinemaFrame.style.setProperty("--sx-scale", (width / nativeWidth).toFixed(4));
      requestAnimationFrame(sxFitFrames);
    };

    var sxFormatTime = function (total) {
      total = Math.max(0, Math.round(total));
      var hours = Math.floor(total / 3600);
      var minutes = Math.floor((total % 3600) / 60);
      var seconds = total % 60;
      var mins = hours ? String(minutes).padStart(2, "0") : String(minutes);
      return (hours ? hours + ":" + mins : mins) + ":" + String(seconds).padStart(2, "0");
    };

    var sxParseDuration = function (meta) {
      var match = /(\d+):(\d{2}):(\d{2})/.exec(meta || "");
      if (match) return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
      match = /(\d+):(\d{2})/.exec(meta || "");
      return match ? Number(match[1]) * 60 + Number(match[2]) : 0;
    };

    var sxPaintVideoTime = function () {
      var percent = Number(sxVideoSeek.value) / 10;
      var current = (sxVideoDuration * percent) / 100;
      sxVideoCurrent.textContent = sxFormatTime(current);
      sxVideoRemaining.textContent = "-" + sxFormatTime(sxVideoDuration - current);
    };

    var sxSetVideoProgress = function (seconds) {
      if (!sxVideoDuration) return;
      var percent = Math.max(0, Math.min(100, (seconds / sxVideoDuration) * 100));
      sxVideoSeek.value = String(Math.round(percent * 10));
      sxPaintVideoTime();
    };

    var sxPaintVideo = function (video) {
      var index = sxVideos.indexOf(video);
      sxVideoIndex = index < 0 ? 0 : index;
      sxVideoTitle.textContent = video.getAttribute("data-title") || "Untitled";
      sxVideoFrame.className = "sx-cp-video tone-" + (video.getAttribute("data-tone") || "1");
      sxVideoDuration = sxParseDuration(video.getAttribute("data-meta") || "");
      sxVideoSeek.value = "412";
      sxPaintVideoTime();
      sxVideoPlay.classList.remove("is-playing");
      sxVideoPlay.setAttribute("aria-label", "Play");
      sxVideoPlay.setAttribute("title", "Play");
    };

    sxVideos.forEach(function (video) {
      video.addEventListener("click", function () {
        sxPaintVideo(video);
        sxSetCinemaMode(true);
        sxVideoGrid.hidden = true;
        sxCinemaPlayer.hidden = false;
      });
    });

    sxVideoSeek.addEventListener("input", sxPaintVideoTime);

    sxVideoBack.addEventListener("click", function () {
      sxSetVideoProgress((Number(sxVideoSeek.value) / 10) * sxVideoDuration / 100 - 10);
    });
    sxVideoForward.addEventListener("click", function () {
      sxSetVideoProgress((Number(sxVideoSeek.value) / 10) * sxVideoDuration / 100 + 10);
    });

    sxVideoPlay.addEventListener("click", function () {
      var playing = sxVideoPlay.classList.toggle("is-playing");
      sxVideoPlay.setAttribute("aria-label", playing ? "Pause" : "Play");
      sxVideoPlay.setAttribute("title", playing ? "Pause" : "Play");
    });

    if (sxVideoVolume) {
      sxVideoVolume.addEventListener("input", function () {
        sxVideoVolumeValue.textContent = sxVideoVolume.value + "%";
      });
    }
    if (sxVideoMute) {
      sxVideoMute.addEventListener("click", function () {
        if (Number(sxVideoVolume.value) > 0) {
          sxVolumeBeforeMute = Number(sxVideoVolume.value);
          sxVideoVolume.value = "0";
        } else {
          sxVideoVolume.value = String(sxVolumeBeforeMute || 75);
        }
        sxVideoVolumeValue.textContent = sxVideoVolume.value + "%";
      });
    }

    if (sxVideoSettings && sxVideoSettingsPanel) {
      sxVideoSettings.addEventListener("click", function () {
        var open = sxVideoSettingsPanel.hidden;
        sxVideoSettingsPanel.hidden = !open;
        sxVideoSettings.setAttribute("aria-expanded", String(open));
      });
      Array.prototype.forEach.call(sxVideoSettingsPanel.querySelectorAll(".sx-cp-setting"), function (button) {
        var positions = ["Subtitle bottom", "Subtitle top"];
        var sizes = ["Subtitle size medium", "Subtitle size small", "Subtitle size large", "Subtitle size extra large"];
        var state = 0;
        button.addEventListener("click", function () {
          var list = button.getAttribute("data-setting") === "position" ? positions : sizes;
          state = (state + 1) % list.length;
          button.querySelector("span").textContent = list[state];
        });
      });
    }

    var sxCloseCinema = function () {
      sxCinemaPlayer.hidden = true;
      sxVideoGrid.hidden = false;
      sxVideoSettingsPanel.hidden = true;
      sxVideoSettings.setAttribute("aria-expanded", "false");
      sxVideoPlay.classList.remove("is-playing");
      sxSetCinemaMode(false);
    };
    sxCinemaClose.addEventListener("click", sxCloseCinema);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !sxCinemaPlayer.hidden) sxCloseCinema();
    });

    sxPaintVideo(sxVideos[0]);
  }

  var sxPhotoGrid = document.getElementById("sxPhotoGrid");
  if (sxPhotoGrid) {
    var sxPhotos = Array.prototype.slice.call(sxPhotoGrid.querySelectorAll(".sx-photo"));
    var sxChips = Array.prototype.slice.call(document.querySelectorAll(".sx-chip"));
    var sxSummary = document.getElementById("sxPhotoSummary");
    var sxSort = document.querySelector(".sx-sort select");
    var sxPhotoSearch = document.querySelector(".sx-photos-search input");
    var sxViewer = document.getElementById("sxPhotoViewer");
    var sxViewerPhoto = document.getElementById("sxViewerPhoto");
    var sxViewerTitle = document.getElementById("sxViewerTitle");
    var sxViewerDate = document.getElementById("sxViewerDate");
    var sxViewerSub = document.getElementById("sxViewerSub");
    var sxViewerZoom = 1;
    var sxViewerZoomLabel = document.getElementById("sxViewerZoomLabel");
    var sxViewerFav = document.getElementById("sxViewerFav");
    var sxPhotoFilter = "all";
    var sxPhotoQuery = "";
    var sxBaseOrder = sxPhotos.slice();

    var sxVisiblePhotos = function () {
      return sxPhotos.filter(function (photo) { return !photo.hidden; });
    };

    var sxApplyPhotoFilter = function () {
      var shown = 0;
      sxPhotos.forEach(function (photo) {
        var groupOk = sxPhotoFilter === "all" || photo.getAttribute("data-group") === sxPhotoFilter;
        var title = (photo.getAttribute("data-title") || "").toLowerCase();
        var titleOk = !sxPhotoQuery || title.indexOf(sxPhotoQuery) !== -1;
        var visible = groupOk && titleOk;
        photo.hidden = !visible;
        if (visible) shown += 1;
      });
      if (sxSummary) {
        sxSummary.textContent = shown === 1 ? "1 photo" : shown + " photos";
      }
    };

    var sxShowPhoto = function (list, index) {
      var photo = list[index];
      if (!photo) return;
      var tone = /(?:^|\s)(p\d+)(?:\s|$)/.exec(photo.className);
      sxViewerPhoto.className = "sx-pv-photo " + (tone ? tone[1] : "p1");
      sxViewerTitle.textContent = (photo.getAttribute("data-title") || "Photo") + ".jpg";
      if (sxViewerDate) sxViewerDate.textContent = photo.getAttribute("data-date") || "";
      if (sxViewerSub) sxViewerSub.textContent = "4032 × 3024 · JPEG · 12.4 MB";
      sxViewer.setAttribute("data-index", String(index));
      sxViewerFav.setAttribute("aria-pressed", "false");
      sxSetViewerZoom(1);
    };

    var sxOpenPhoto = function (photo) {
      var list = sxVisiblePhotos();
      if (!list.length) list = sxPhotos;
      var index = list.indexOf(photo);
      sxShowPhoto(list, index < 0 ? 0 : index);
      sxViewer.hidden = false;
    };

    var sxStepPhoto = function (step) {
      var list = sxVisiblePhotos();
      if (!list.length) return;
      var index = (Number(sxViewer.getAttribute("data-index") || 0) + step + list.length) % list.length;
      sxShowPhoto(list, index);
    };

    sxPhotos.forEach(function (photo) {
      photo.addEventListener("click", function () { sxOpenPhoto(photo); });
    });

    sxChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        sxPhotoFilter = chip.getAttribute("data-filter");
        sxChips.forEach(function (item) {
          var on = item === chip;
          item.classList.toggle("is-on", on);
          item.setAttribute("aria-pressed", String(on));
        });
        sxApplyPhotoFilter();
      });
    });

    if (sxSort) {
      sxSort.addEventListener("change", function () {
        var order = sxBaseOrder.slice();
        if (sxSort.value === "Oldest") {
          order.reverse();
        } else if (sxSort.value === "Name") {
          order.sort(function (a, b) {
            return (a.getAttribute("data-title") || "").localeCompare(b.getAttribute("data-title") || "");
          });
        }
        order.forEach(function (photo) { sxPhotoGrid.appendChild(photo); });
        sxApplyPhotoFilter();
      });
    }

    if (sxPhotoSearch) {
      sxPhotoSearch.addEventListener("input", function () {
        sxPhotoQuery = sxPhotoSearch.value.trim().toLowerCase();
        sxApplyPhotoFilter();
      });
    }

    var sxSetViewerZoom = function (value) {
      sxViewerZoom = Math.min(3, Math.max(.5, value));
      sxViewerPhoto.style.setProperty("--pv-zoom", sxViewerZoom);
      if (sxViewerZoomLabel) sxViewerZoomLabel.textContent = Math.round(sxViewerZoom * 100) + "%";
    };

    Array.prototype.forEach.call(document.querySelectorAll(".sx-pv-zoom button"), function (button) {
      button.addEventListener("click", function () {
        var zoom = button.getAttribute("data-zoom");
        if (zoom === "fit") sxSetViewerZoom(1);
        else if (zoom === "in") sxSetViewerZoom(sxViewerZoom + .25);
        else sxSetViewerZoom(sxViewerZoom - .25);
      });
    });

    var sxCloseViewer = function () {
      sxViewer.hidden = true;
      sxSetViewerZoom(1);
    };
    document.getElementById("sxViewerClose").addEventListener("click", sxCloseViewer);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !sxViewer.hidden) sxCloseViewer();
    });
    document.getElementById("sxViewerPrev").addEventListener("click", function () { sxStepPhoto(-1); });
    document.getElementById("sxViewerNext").addEventListener("click", function () { sxStepPhoto(1); });
    sxViewerFav.addEventListener("click", function () {
      var on = sxViewerFav.getAttribute("aria-pressed") !== "true";
      sxViewerFav.setAttribute("aria-pressed", String(on));
    });
  }

  /* ---------- MyMusic hero player ---------- */
  var shell = document.querySelector(".mw-shell");
  if (shell) {
    var device = shell.closest(".device");
    var byId = function (id) { return document.getElementById(id); };

    var playBtn = byId("mwPlay");
    var prevBtn = byId("mwPrev");
    var nextBtn = byId("mwNext");
    var seek = byId("mwSeek");
    var title = byId("mwTitle");
    var artist = byId("mwArtist");
    var currentTime = byId("mwCurrent");
    var duration = byId("mwDuration");
    var favBtns = [byId("mwFav"), byId("mwFavMini")];
    var addBtn = byId("mwAdd");
    var muteBtn = byId("mwMute");
    var volumeBar = byId("mwVolume");
    var volumeValue = byId("mwVolumeValue");
    var optionsBtn = byId("mwOptionsBtn");
    var optionsMenu = byId("mwOptionsMenu");
    var optionBtns = Array.prototype.slice.call(document.querySelectorAll("[data-mw-mode]"));
    var queueBtn = byId("mwQueueBtn");
    var queuePanel = byId("mwQueue");
    var queueList = byId("mwQueueList");
    var queueClose = byId("mwQueueClose");
    var homePanel = byId("mwHomePanel");
    var homeList = byId("mwHomeList");
    var homeClose = byId("mwHomeClose");
    var homeSearchInput = byId("mwSearchInput");
    var allSongsCard = byId("mwAllSongs");
    var favoritesCard = byId("mwFavoritesCard");
    var allCount = byId("mwAllCount");
    var favCount = byId("mwFavCount");
    var trackCount = byId("mwTrackCount");
    var nowArt = byId("mwNowArt");
    var toastEl = byId("mwToast");
    var visualizer = byId("mwVisualizer");
    var artworkWrap = byId("mwArtworkWrap");
    var modeBtn = byId("mwMode");
    var coverArt = byId("mwCoverArt");
    if (coverArt) {
      coverArt.addEventListener("error", function () { coverArt.hidden = true; });
    }

    var tracks = [
      { title: "One More Time", artist: "Luka Kloser", album: "Moonfall", seconds: 177, file: "assets/MOONFALL Luka Kloser - One More Time.mp3", cover: "assets/cover-moonfall.jpg" },
      { title: "All The Stars", artist: "Kendrick Lamar, SZA", album: "Black Panther", seconds: 232, file: "assets/All The Stars (From \uFF02Black Panther\uFF1A The Album\uFF02).mp3", cover: "assets/cover-all-the-stars.jpg" },
      { title: "Empire State Of Mind", artist: "JAY-Z, Alicia Keys", album: "The Blueprint 3", seconds: 277, file: "assets/Empire State Of Mind.mp3", cover: "assets/cover-empire-state.jpg" },
      { title: "Leaving Home", artist: "Simon Franglen", album: "Avatar: The Way of Water", seconds: 208, file: "assets/Leaving Home.mp3", cover: "assets/cover-leaving-home.jpg" }
    ];
    var index = 0;
    var position = 0;
    var playing = false;
    var volume = 75;
    var muted = false;
    var autoMuted = false;
    var shuffle = false;
    var repeat = "off";
    var audioIndex = 0;
    var audio = byId("mwAudio");
    audio.preload = "auto";
    audio.volume = volume / 100;
    audio.src = encodeURI(tracks[0].file);
    audio.load();
    var favorites = {};
    try {
      var storedFavorites = window.localStorage.getItem("myplayer-demo-favorites");
      if (storedFavorites) {
        var parsedFavorites = JSON.parse(storedFavorites);
        if (parsedFavorites && typeof parsedFavorites === "object") favorites = parsedFavorites;
      }
    } catch (error) {}
    function saveFavorites() {
      try { window.localStorage.setItem("myplayer-demo-favorites", JSON.stringify(favorites)); } catch (error) {}
    }
    var toastTimer = 0;
    var seekPointer = false;
    var homeFilter = "all";
    var homeQuery = "";

    function formatTime(total) {
      total = Math.max(0, Math.round(total));
      return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
    }

    function toast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add("is-visible");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2200);
    }

    function updateProgress() {
      var track = tracks[index];
      var ratio = Math.min(1, position / track.seconds);
      var percent = (ratio * 100).toFixed(2) + "%";
      seek.style.setProperty("--progress", percent);
      seek.setAttribute("aria-valuenow", String(Math.round(ratio * 1000)));
      seek.setAttribute("aria-valuetext", formatTime(position) + " of " + formatTime(track.seconds));
      currentTime.textContent = formatTime(position);
      duration.textContent = formatTime(track.seconds);
    }

    function seekToPosition(value) {
      var total = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : tracks[index].seconds;
      position = Math.max(0, Math.min(total, value));
      try { audio.currentTime = position; } catch (error) {}
      updateProgress();
    }

    function updateTrack() {
      var track = tracks[index];
      title.textContent = track.title;
      artist.textContent = track.artist + " \u00b7 " + track.album;
      if (coverArt) {
        coverArt.hidden = false;
        coverArt.src = encodeURI(track.cover);
        coverArt.alt = track.title + " album artwork";
      }
      updateProgress();
      updateQueue();
      byId("mwNowTitle").textContent = track.title;
      byId("mwNowArtist").textContent = track.artist;
      byId("mwMiniTitle").textContent = track.title;
      byId("mwMiniState").textContent = (playing ? "Playing" : "Paused") + " \u00b7 " + track.artist;
      if (nowArt) {
        nowArt.src = encodeURI(track.cover);
        nowArt.alt = "";
      }
      if (trackCount) trackCount.textContent = tracks.length + " SONGS";
      var on = Boolean(favorites[index]);
      favBtns.forEach(function (btn) {
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-pressed", String(on));
        btn.title = on ? "Remove from favorites" : "Add to favorites";
        btn.setAttribute("aria-label", btn.title);
      });
      renderHomeList();
    }

    function paintPlaying() {
      shell.classList.toggle("is-playing", playing);
      playBtn.setAttribute("aria-pressed", String(playing));
      playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
      playBtn.title = playing ? "Pause" : "Play";
      byId("mwMiniState").textContent = (playing ? "Playing" : "Paused") + " \u00b7 " + tracks[index].artist;
      if (playing) startVisualizer(); else stopVisualizer();
    }

    function loadTrackSource() {
      audioIndex = index;
      audio.src = encodeURI(tracks[index].file);
      audio.load();
    }

    function setPlaying(next) {
      if (next) {
        if (audioIndex !== index) loadTrackSource();
        var attempt = audio.play();
        if (attempt && attempt.catch) {
          attempt.catch(function () {
            playing = false;
            paintPlaying();
          });
        }
      } else {
        audio.pause();
      }
    }

    function playIndex(nextIndex, keepPlaying) {
      index = (nextIndex + tracks.length) % tracks.length;
      position = 0;
      loadTrackSource();
      updateTrack();
      if (keepPlaying) setPlaying(true);
      else updateProgress();
    }

    var autoplayUnlockBound = false;
    function bindAutoplayUnlock() {
      if (autoplayUnlockBound) return;
      autoplayUnlockBound = true;
      var unlock = function () {
        document.removeEventListener("pointerdown", unlock, true);
        document.removeEventListener("keydown", unlock, true);
        autoplayUnlockBound = false;
        if (autoMuted) {
          autoMuted = false;
          paintVolume();
        }
        if (audio.paused) {
          var retry = audio.play();
          if (retry && retry.catch) retry.catch(function () {});
        }
      };
      document.addEventListener("pointerdown", unlock, true);
      document.addEventListener("keydown", unlock, true);
    }

    function startAutoplay() {
      bindAutoplayUnlock();
      var attempt = audio.play();
      if (!attempt || !attempt.catch) {
        if (audio.muted) bindAutoplayUnlock();
        return;
      }
      attempt.catch(function () {
        if (!audio.paused) return;
        /* Sound-on autoplay was blocked; start muted and unmute on first interaction. */
        autoMuted = true;
        paintVolume();
        setWelcomeHint("Autoplay started quietly. Click anywhere and the sound comes on.");
        var retry = audio.play();
        if (retry && retry.catch) {
          retry.catch(function () {
            playing = false;
            paintPlaying();
            toast("Click anywhere to start the music");
          });
        }
        bindAutoplayUnlock();
      });
    }

    function nextTrack(keepPlaying) {
      if (shuffle) {
        var pick = index;
        while (pick === index && tracks.length > 1) pick = Math.floor(Math.random() * tracks.length);
        playIndex(pick, keepPlaying);
      } else {
        playIndex(index + 1, keepPlaying);
      }
    }

    /* visualizer */
    var canvas = visualizer;
    var context = canvas ? canvas.getContext("2d") : null;
    var raf = 0;

    function sizeCanvas() {
      if (!canvas) return;
      var rect = canvas.getBoundingClientRect();
      var ratio = window.devicePixelRatio || 1;
      var width = Math.max(1, Math.round(rect.width));
      var height = Math.max(1, Math.round(rect.height));
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function paintVisualizer(time) {
      if (!context) return;
      var rect = canvas.getBoundingClientRect();
      var width = rect.width;
      var height = rect.height;
      if (width < 40 || height <= 0) return;
      context.clearRect(0, 0, width, height);
      var bars = 34;
      var gap = 2;
      var barWidth = Math.max(1, (width - gap * (bars - 1)) / bars);
      var seconds = time / 1000;
      context.fillStyle = "rgba(255, 255, 255, .92)";
      for (var i = 0; i < bars; i++) {
        var wave = (Math.sin(seconds * 3.1 + i * .55) * .5 + .5) * .55;
        var roll = (Math.sin(seconds * 5.3 + i * 1.37) * .5 + .5) * .45;
        var value = Math.max(.12, wave + roll);
        var barHeight = Math.max(3, value * height * .9);
        var x = i * (barWidth + gap);
        var y = (height - barHeight) / 2;
        var radius = Math.max(0, Math.min(barWidth / 2, barHeight / 2));
        if (context.roundRect) {
          context.beginPath();
          context.roundRect(x, y, barWidth, barHeight, radius);
          context.fill();
        } else {
          context.fillRect(x, y, barWidth, barHeight);
        }
      }
    }

    function drawFrame(time) {
      paintVisualizer(time);
      raf = requestAnimationFrame(drawFrame);
    }

    function startVisualizer() {
      if (!context || raf) return;
      sizeCanvas();
      raf = requestAnimationFrame(drawFrame);
    }

    function stopVisualizer() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (context) {
        var rect = canvas.getBoundingClientRect();
        context.clearRect(0, 0, rect.width, rect.height);
      }
    }

    /* real audio playback wiring */
    audio.addEventListener("play", function () {
      playing = true;
      paintPlaying();
    });
    audio.addEventListener("pause", function () {
      playing = false;
      paintPlaying();
    });
    audio.addEventListener("timeupdate", function () {
      if (audioIndex !== index) return;
      position = audio.currentTime;
      updateProgress();
    });
    audio.addEventListener("loadedmetadata", function () {
      if (audioIndex !== index) return;
      if (isFinite(audio.duration) && audio.duration > 0) {
        tracks[index].seconds = audio.duration;
        updateProgress();
      }
    });
    audio.addEventListener("ended", function () {
      if (index >= tracks.length - 1) {
        position = tracks[index].seconds;
        updateProgress();
        playing = false;
        paintPlaying();
        return;
      }
      playIndex(index + 1, true);
    });
    audio.addEventListener("error", function () {
      duration.textContent = "--:--";
    });

    /* transport */
    playBtn.addEventListener("click", function () { setPlaying(!playing); });
    prevBtn.addEventListener("click", function () {
      if (audio.currentTime > 3) {
        audio.currentTime = 0;
        position = 0;
        updateProgress();
        return;
      }
      playIndex(index - 1, playing);
    });
    nextBtn.addEventListener("click", function () { nextTrack(playing); });

    /* seek */
    function seekFromEvent(event) {
      var rect = seek.getBoundingClientRect();
      if (rect.width <= 0) return;
      var ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      var total = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : tracks[index].seconds;
      seekToPosition(ratio * total);
    }
    seek.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      seekPointer = true;
      try { seek.setPointerCapture(event.pointerId); } catch (error) {}
      seekFromEvent(event);
    });
    seek.addEventListener("pointermove", function (event) { if (seekPointer) seekFromEvent(event); });
    seek.addEventListener("pointerup", function (event) {
      if (!seekPointer) return;
      seekPointer = false;
      seekFromEvent(event);
      try { if (seek.hasPointerCapture(event.pointerId)) seek.releasePointerCapture(event.pointerId); } catch (error) {}
    });
    seek.addEventListener("keydown", function (event) {
      var step = event.shiftKey ? 30 : 5;
      var next = audio.currentTime || position;
      if (event.key === "ArrowRight" || event.key === "ArrowUp") { next += step; }
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") { next -= step; }
      else if (event.key === "Home") { next = 0; }
      else if (event.key === "End") { next = isFinite(audio.duration) && audio.duration > 0 ? audio.duration : tracks[index].seconds; }
      else { return; }
      event.preventDefault();
      seekToPosition(next);
    });

    /* favorites */
    function applyFavorite(trackIndex) {
      favorites[trackIndex] = !favorites[trackIndex];
      if (!favorites[trackIndex]) delete favorites[trackIndex];
      saveFavorites();
      updateTrack();
      toast(favorites[trackIndex] ? "Added \u201c" + tracks[trackIndex].title + "\u201d to favorites" : "Removed from favorites");
    }
    favBtns.forEach(function (btn) {
      btn.addEventListener("click", function () { applyFavorite(index); });
    });
    addBtn.addEventListener("click", function () {
      toast("Added \u201c" + tracks[index].title + "\u201d to your playlist");
    });

    /* volume */
    function paintVolume() {
      var value = muted ? 0 : volume;
      volumeBar.style.setProperty("--vol", value + "%");
      if (volumeValue) volumeValue.textContent = String(volume);
      audio.volume = volume / 100;
      audio.muted = muted || autoMuted;
      muteBtn.classList.toggle("is-muted", muted || autoMuted);
      muteBtn.title = (muted || autoMuted) ? "Unmute" : "Mute";
      muteBtn.setAttribute("aria-label", muteBtn.title);
    }
    volumeBar.addEventListener("input", function () {
      volume = Number(volumeBar.value);
      if (volume > 0) {
        muted = false;
        autoMuted = false;
      }
      paintVolume();
    });
    muteBtn.addEventListener("click", function () {
      if (autoMuted) {
        autoMuted = false;
        muted = false;
      } else {
        muted = !muted;
      }
      paintVolume();
      toast(muted ? "Muted" : "Volume " + volume + "%");
    });

    /* playback options */
    function syncOptions() {
      optionBtns.forEach(function (btn) {
        var mode = btn.getAttribute("data-mw-mode");
        var on = mode === "shuffle" ? shuffle : repeat === mode;
        btn.setAttribute("aria-pressed", String(on));
      });
      optionsBtn.setAttribute("data-state", shuffle ? "shuffle" : repeat === "all" ? "all" : repeat === "one" ? "one" : "menu");
      optionsBtn.title = shuffle ? "Shuffle on" : repeat === "all" ? "Repeat all" : repeat === "one" ? "Repeat one" : "Playback options";
      optionsBtn.setAttribute("aria-label", optionsBtn.title);
    }
    function toggleOptions(force) {
      var open = typeof force === "boolean" ? force : optionsMenu.hidden;
      optionsMenu.hidden = !open;
      optionsBtn.setAttribute("aria-expanded", String(open));
    }
    optionsBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      toggleOptions();
    });
    optionBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-mw-mode");
        if (mode === "shuffle") {
          shuffle = !shuffle;
          toast(shuffle ? "Shuffle on" : "Shuffle off");
        } else {
          repeat = repeat === mode ? "off" : mode;
          toast(repeat === "off" ? "Repeat off" : mode === "all" ? "Repeat all" : "Repeat one");
        }
        syncOptions();
      });
    });

    /* queue */
    function updateQueue() {
      if (!queueList) return;
      queueList.textContent = "";
      tracks.forEach(function (track, i) {
        var item = document.createElement("button");
        item.type = "button";
        item.className = "mw-queue-item" + (i === index ? " is-current" : "");
        item.setAttribute("aria-label", "Play " + track.title);

        var art = document.createElement("span");
        art.className = "mw-queue-art";
        art.textContent = "\u266b";

        var copy = document.createElement("span");
        copy.className = "mw-queue-copy";
        var strong = document.createElement("strong");
        strong.textContent = track.title;
        var small = document.createElement("small");
        small.textContent = track.artist + " \u00b7 " + track.album;
        copy.appendChild(strong);
        copy.appendChild(small);

        item.appendChild(art);
        item.appendChild(copy);

        if (i === index) {
          var bars = document.createElement("span");
          bars.className = "mw-queue-bars";
          bars.innerHTML = "<i></i><i></i><i></i>";
          item.appendChild(bars);
        } else {
          var time = document.createElement("span");
          time.className = "mw-queue-time";
          time.textContent = formatTime(track.seconds);
          item.appendChild(time);
        }

        item.addEventListener("click", function () {
          playIndex(i, playing);
          toggleQueue(false);
        });
        queueList.appendChild(item);
      });
    }
    function toggleQueue(force) {
      var open = typeof force === "boolean" ? force : queuePanel.hidden;
      queuePanel.hidden = !open;
      queueBtn.setAttribute("aria-expanded", String(open));
      if (open) toggleOptions(false);
    }
    queueBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      toggleQueue();
    });
    queueClose.addEventListener("click", function () { toggleQueue(false); });

    /* home library */
    function favoritesTotal() {
      var total = 0;
      Object.keys(favorites).forEach(function (key) { if (favorites[key]) total++; });
      return total;
    }

    function filteredHomeTracks() {
      var items = [];
      tracks.forEach(function (track, i) {
        if (homeFilter === "favorites" && !favorites[i]) return;
        if (homeQuery) {
          var haystack = (track.title + " " + track.artist + " " + track.album).toLowerCase();
          if (haystack.indexOf(homeQuery) === -1) return;
        }
        items.push({ track: track, index: i });
      });
      return items;
    }

    function renderHomeList() {
      if (!homeList) return;
      var scrollTop = homeList.scrollTop;
      var items = filteredHomeTracks();
      homeList.textContent = "";

      if (!items.length) {
        var empty = document.createElement("div");
        empty.className = "mw-home-empty";
        empty.textContent = homeFilter === "favorites"
          ? "No favorites yet. Tap the heart beside any song to keep it here."
          : "No songs match \u201c" + homeQuery + "\u201d.";
        homeList.appendChild(empty);
      } else {
        items.forEach(function (entry) {
          var track = entry.track;
          var i = entry.index;
          var item = document.createElement("div");
          item.className = "mw-home-item" + (i === index ? " is-current" : "");
          item.setAttribute("role", "listitem");

          var open = document.createElement("button");
          open.type = "button";
          open.className = "mw-home-open";
          open.setAttribute("aria-label", "Play " + track.title + " by " + track.artist);

          var art = document.createElement("img");
          art.className = "mw-home-art";
          art.src = encodeURI(track.cover);
          art.alt = "";
          art.draggable = false;
          art.addEventListener("error", function () { art.style.visibility = "hidden"; });

          var copy = document.createElement("span");
          copy.className = "mw-home-copy";
          var strong = document.createElement("strong");
          strong.textContent = track.title;
          var small = document.createElement("small");
          small.textContent = track.artist + " \u00b7 " + track.album;
          copy.appendChild(strong);
          copy.appendChild(small);

          var time = document.createElement("span");
          time.className = "mw-home-time";
          time.textContent = formatTime(track.seconds);

          open.appendChild(art);
          open.appendChild(copy);
          open.appendChild(time);
          open.addEventListener("click", function () {
            playIndex(i, true);
            hideHome();
          });

          var fav = document.createElement("button");
          fav.type = "button";
          fav.className = "mw-home-fav" + (favorites[i] ? " is-on" : "");
          fav.setAttribute("aria-pressed", String(Boolean(favorites[i])));
          fav.setAttribute("aria-label", favorites[i] ? "Remove " + track.title + " from favorites" : "Add " + track.title + " to favorites");
          fav.title = fav.getAttribute("aria-label");
          fav.innerHTML = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M20.8 8.8c0 4.2-8.8 10.2-8.8 10.2S3.2 13 3.2 8.8A4.4 4.4 0 0 1 12 7.4a4.4 4.4 0 0 1 8.8 1.4Z\"/></svg>";
          fav.addEventListener("click", function (event) {
            event.stopPropagation();
            applyFavorite(i);
          });

          item.appendChild(open);
          item.appendChild(fav);
          homeList.appendChild(item);
        });
      }

      var total = favoritesTotal();
      if (allCount) allCount.textContent = tracks.length + (tracks.length === 1 ? " song" : " songs");
      if (favCount) favCount.textContent = total + (total === 1 ? " song" : " songs");
      if (trackCount) trackCount.textContent = tracks.length + " SONGS";
      if (allSongsCard) {
        allSongsCard.classList.toggle("is-active", homeFilter === "all");
        allSongsCard.setAttribute("aria-pressed", String(homeFilter === "all"));
      }
      if (favoritesCard) {
        favoritesCard.classList.toggle("is-active", homeFilter === "favorites");
        favoritesCard.setAttribute("aria-pressed", String(homeFilter === "favorites"));
      }
      homeList.scrollTop = scrollTop;
    }

    function setHomeFilter(filter) {
      homeFilter = filter;
      renderHomeList();
    }

    /* home view */
    function showHome(focusSearch) {
      homePanel.hidden = false;
      renderHomeList();
      toggleQueue(false);
      toggleOptions(false);
      if (focusSearch) {
        setTimeout(function () { homeSearchInput.focus(); }, 30);
      }
    }
    function hideHome() { homePanel.hidden = true; }
    byId("mwBack").addEventListener("click", function () { showHome(false); });
    byId("mwHome").addEventListener("click", function () { showHome(false); });
    byId("mwSearch").addEventListener("click", function () { showHome(true); });
    homeClose.addEventListener("click", hideHome);
    byId("mwNowbar").addEventListener("click", hideHome);
    allSongsCard.addEventListener("click", function () { setHomeFilter("all"); });
    favoritesCard.addEventListener("click", function () { setHomeFilter("favorites"); });
    homeSearchInput.addEventListener("input", function () {
      homeQuery = homeSearchInput.value.trim().toLowerCase();
      renderHomeList();
    });

    /* top bar window controls */
    var refreshBtn = byId("mwRefresh");
    refreshBtn.addEventListener("click", function () {
      refreshBtn.classList.remove("mw-spin");
      void refreshBtn.offsetWidth;
      refreshBtn.classList.add("mw-spin");
      updateTrack();
      toast("Library refreshed \u00b7 " + tracks.length + " songs");
    });
    byId("mwMinimize").addEventListener("click", function () {
      shell.classList.remove("is-mini");
      shell.classList.add("is-minimized");
      toast("Minimized to taskbar");
    });
    byId("mwMinibar").addEventListener("click", function () {
      shell.classList.remove("is-minimized");
    });
    byId("mwClose").addEventListener("click", function () {
      device.classList.add("is-closed");
    });
    byId("mwReopen").addEventListener("click", function () {
      device.classList.remove("is-closed");
    });

    /* mini player */
    function setMini(mini, force) {
      if (mini && !force && window.innerWidth < 620) {
        toast("Mini player needs a wider window");
        return;
      }
      toggleOptions(false);
      toggleQueue(false);
      homePanel.hidden = true;
      shell.classList.remove("is-minimized");
      shell.classList.toggle("is-mini", mini);
      modeBtn.title = mini ? "Switch to full player" : "Switch to mini player";
      modeBtn.setAttribute("aria-label", modeBtn.title);
      modeBtn.classList.toggle("mw-is-mini", mini);
      setTimeout(function () { if (context) { sizeCanvas(); if (playing) paintVisualizer(performance.now()); } }, 430);
    }
    modeBtn.addEventListener("click", function () { setMini(!shell.classList.contains("is-mini")); });
    artworkWrap.addEventListener("click", function (event) {
      if (!shell.classList.contains("is-mini")) return;
      if (event.target.closest(".mw-mode")) return;
      setMini(false);
    });

    /* outside clicks + escape */
    document.addEventListener("click", function (event) {
      if (!optionsMenu.hidden && !event.target.closest(".mw-options")) toggleOptions(false);
      if (!queuePanel.hidden && !event.target.closest(".mw-queue") && !event.target.closest("#mwQueueBtn")) toggleQueue(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      if (!optionsMenu.hidden) return toggleOptions(false);
      if (!queuePanel.hidden) return toggleQueue(false);
      if (!homePanel.hidden) return hideHome();
      if (shell.classList.contains("is-mini")) return setMini(false);
    });

    window.addEventListener("resize", function () {
      if (shell.classList.contains("is-mini") && window.innerWidth < 620) setMini(false, true);
      if (!context) return;
      sizeCanvas();
      if (playing) paintVisualizer(performance.now());
    });

    /* only the working parts of the player are interactive on the landing page */
    function makeHeroControlsInert() {
      var keep = {
        mwPlay: true, mwPrev: true, mwNext: true, mwMute: true, mwVolume: true, mwSeek: true,
        mwFav: true, mwFavMini: true, mwMode: true, mwArtworkWrap: true,
        mwHome: true, mwBack: true, mwSearch: true, mwRefresh: true
      };
      var nodes = shell.querySelectorAll("button, input, [role='slider'], #mwArtworkWrap");
      Array.prototype.forEach.call(nodes, function (node) {
        if (keep[node.id]) return;
        if (node.closest(".mw-home")) return;
        node.classList.add("mw-inert");
        node.setAttribute("aria-disabled", "true");
        node.setAttribute("tabindex", "-1");
      });
    }

    /* initial state */
    paintVolume();
    syncOptions();
    updateTrack();
    paintPlaying();
    makeHeroControlsInert();
    startAutoplay();
  }

  /* ---------- gentle pointer tilt on the mock window ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    var tiltHosts = document.querySelectorAll("[data-tilt]");

    Array.prototype.forEach.call(tiltHosts, function (host) {
      var target = host.querySelector("[data-window]") || (host.classList.contains("app-window") ? host : host.querySelector(".app-window"));
      if (!target) return;

      host.addEventListener("pointermove", function (event) {
        var rect = host.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        target.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
        target.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      });

      host.addEventListener("pointerleave", function () {
        target.style.setProperty("--ry", "0deg");
        target.style.setProperty("--rx", "0deg");
      });
    });
  }
})();
