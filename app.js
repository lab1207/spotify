(() => {
  "use strict";

  const tracks = [
    {
      title: "Glass Harbor",
      artist: "Soundwave Session",
      duration: 36,
      url: "assets/audio/glass-harbor.mp3",
      cover: "assets/covers/glass-harbor.svg",
      search: "glass harbor ambient focus calm green",
    },
    {
      title: "Night Transit",
      artist: "Soundwave Session",
      duration: 36,
      url: "assets/audio/night-transit.mp3",
      cover: "assets/covers/night-transit.svg",
      search: "night transit ambient night pulse city calm",
    },
    {
      title: "Paper Sun",
      artist: "Soundwave Session",
      duration: 36,
      url: "assets/audio/paper-sun.mp3",
      cover: "assets/covers/paper-sun.svg",
      search: "paper sun warm morning focus soft",
    },
  ];

  const PLAY_ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor"/></svg>';
  const PAUSE_ICON = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5h3v14H8zM13 5h3v14h-3z" fill="currentColor"/></svg>';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const playerMount = $("#player");
  const searchInput = $("#trackSearch");
  const emptyState = $("#emptyState");
  const sidebar = $("#sidebar");
  const backdrop = $("#sidebarBackdrop");
  const menuButton = $("#menuButton");
  const toast = $("#toast");
  const nowPlayingLabel = $("#nowPlayingLabel");
  const nowPlayingTitle = $("#nowPlayingTitle");
  const nowPlayingArtist = $("#nowPlayingArtist");

  let player = null;
  let toastTimer = 0;

  const formatDuration = (seconds) => {
    const value = Math.max(0, Math.round(Number(seconds) || 0));
    return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
  };

  const formatStars = (value) => {
    const number = Number(value) || 0;
    return number >= 1000
      ? new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(number)
      : String(number);
  };

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  const setStarCount = (count) => {
    const value = Number(count);
    if (!Number.isFinite(value)) return;
    $$(".star-count[data-star-count]").forEach((node) => {
      node.textContent = formatStars(value);
      node.setAttribute("aria-label", `${value.toLocaleString()} GitHub stars`);
    });
    $$(".star-button").forEach((button) => {
      const label = button.getAttribute("aria-label");
      if (label && /GitHub/.test(label)) {
        button.setAttribute("aria-label", `Star soundwave on GitHub — ${value.toLocaleString()} stars`);
      }
    });
  };

  const loadStars = async () => {
    const cacheKey = "soundwave:stars";
    try {
      const cached = window.localStorage.getItem(cacheKey);
      if (cached !== null && Number.isFinite(Number(cached))) setStarCount(Number(cached));
    } catch (_) { /* localStorage can be unavailable */ }

    try {
      const response = await fetch("https://api.github.com/repos/lab1207/soundwave", {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) throw new Error(`GitHub API ${response.status}`);
      const data = await response.json();
      if (typeof data.stargazers_count !== "number") throw new Error("Missing star count");
      setStarCount(data.stargazers_count);
      try { window.localStorage.setItem(cacheKey, String(data.stargazers_count)); } catch (_) { /* ignore */ }
    } catch (_) {
      // The em dash in the markup is the honest fallback when the API is unavailable.
    }
  };

  const setPlayingState = (playing) => {
    document.body.classList.toggle("is-playing", Boolean(playing));
  };

  const updateIcons = (index, playing) => {
    $$("[data-play-index]").forEach((node) => {
      const nodeIndex = Number(node.dataset.playIndex);
      const isCurrent = nodeIndex === index;
      const icon = $(".card-play, .row-play", node);
      if (icon) icon.innerHTML = isCurrent && playing ? PAUSE_ICON : PLAY_ICON;
      if (node.classList.contains("card-cover")) {
        node.setAttribute("aria-label", `${isCurrent && playing ? "Pause" : "Play"} ${tracks[nodeIndex].title}`);
      }
    });

    const coverPlay = $("#coverPlay");
    if (coverPlay) {
      coverPlay.innerHTML = index === 0 && playing ? PAUSE_ICON : PLAY_ICON;
      coverPlay.setAttribute("aria-label", `${index === 0 && playing ? "Pause" : "Play"} Glass Harbor`);
    }
  };

  const updateTrackUI = (index, playing) => {
    const track = tracks[index] || tracks[0];
    $$(".track-row").forEach((row) => {
      row.classList.toggle("is-active", Number(row.dataset.playIndex) === index);
    });
    $$(".track-card").forEach((card) => {
      const cover = $(".card-cover", card);
      card.classList.toggle("is-active", Boolean(cover && Number(cover.dataset.playIndex) === index));
    });
    $$(".side-track").forEach((row) => {
      row.classList.toggle("is-active", Number(row.dataset.playIndex) === index);
    });

    if (nowPlayingTitle) nowPlayingTitle.textContent = track.title;
    if (nowPlayingArtist) nowPlayingArtist.textContent = `${track.artist} · ${formatDuration(track.duration)}`;
    if (nowPlayingLabel) nowPlayingLabel.textContent = playing ? "Now playing" : "Paused";
    setPlayingState(playing);
    updateIcons(index, playing);
    document.title = playing ? `${track.title} — soundwave` : "soundwave — quiet signal, clear sound";
  };

  const playIndex = (index) => {
    if (!player) {
      showToast("The player is still loading. Try again in a moment.");
      return;
    }
    const safeIndex = Math.max(0, Math.min(tracks.length - 1, Number(index) || 0));
    if (player.list.index === safeIndex) {
      player.toggle();
      return;
    }
    player.list.switch(safeIndex);
    player.play();
  };

  const startPlayer = () => {
    if (typeof window.APlayer !== "function") {
      playerMount.innerHTML = '<p class="player-error">APlayer could not load. Check your connection, then reload the page.</p>';
      showToast("The audio player could not load.");
      return;
    }

    player = new window.APlayer({
      container: playerMount,
      fixed: false,
      mini: false,
      autoplay: false,
      theme: "#d8f064",
      loop: "all",
      order: "list",
      preload: "metadata",
      volume: 0.65,
      mutex: true,
      listFolded: true,
      listMaxHeight: "240px",
      storageName: "soundwave-player",
      audio: tracks.map((track) => ({
        name: track.title,
        artist: track.artist,
        url: track.url,
        cover: track.cover,
      })),
    });

    player.on("listswitch", () => {
      updateTrackUI(player.list.index, !player.paused);
    });
    player.on("play", () => {
      updateTrackUI(player.list.index, true);
    });
    player.on("pause", () => {
      updateTrackUI(player.list.index, false);
    });
    player.on("ended", () => {
      setPlayingState(false);
    });
    player.on("error", () => {
      setPlayingState(false);
      showToast("That track could not be loaded. Try another one.");
    });

    window.soundwavePlayer = player;
    updateTrackUI(0, false);
  };

  $$("[data-play-index]").forEach((button) => {
    button.addEventListener("click", (event) => {
      if (button.tagName === "A") event.preventDefault();
      playIndex(button.dataset.playIndex);
      if (button.closest(".sidebar")) closeSidebar();
    });
  });

  $("#playFeatured")?.addEventListener("click", () => {
    if (!player) {
      showToast("The player is still loading. Try again in a moment.");
      return;
    }
    if (player.list.index === 0 && !player.paused) {
      player.pause();
      return;
    }
    player.list.switch(0);
    player.play();
  });

  $("#coverPlay")?.addEventListener("click", () => playIndex(0));
  $("#playAllButton")?.addEventListener("click", () => {
    if (!player) return;
    player.list.switch(0);
    player.play();
  });

  $("#shuffleButton")?.addEventListener("click", () => {
    if (!player) {
      showToast("The player is still loading. Try again in a moment.");
      return;
    }
    const current = player.list.index;
    let next = Math.floor(Math.random() * tracks.length);
    if (tracks.length > 1 && next === current) next = (next + 1 + Math.floor(Math.random() * (tracks.length - 1))) % tracks.length;
    player.list.switch(next);
    player.play();
    showToast(`Shuffled to “${tracks[next].title}”`);
  });

  const filterTracks = () => {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;
    $$("[data-search-item]").forEach((item) => {
      const haystack = `${item.dataset.search || ""} ${item.textContent || ""}`.toLowerCase();
      const matches = !query || haystack.includes(query);
      item.hidden = !matches;
      if (matches) visible += 1;
    });
    if (emptyState) emptyState.hidden = visible > 0;
  };
  searchInput?.addEventListener("input", filterTracks);

  const openSidebar = () => {
    sidebar.classList.add("is-open");
    backdrop.hidden = false;
    menuButton.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    $("#sidebarClose")?.focus();
  };
  const closeSidebar = () => {
    sidebar.classList.remove("is-open");
    backdrop.hidden = true;
    menuButton?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  menuButton?.addEventListener("click", () => {
    if (sidebar.classList.contains("is-open")) closeSidebar();
    else openSidebar();
  });
  $("#sidebarClose")?.addEventListener("click", closeSidebar);
  backdrop?.addEventListener("click", closeSidebar);
  $$(".nav-link").forEach((link) => link.addEventListener("click", () => {
    if (window.matchMedia("(max-width: 980px)").matches) closeSidebar();
  }));

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const typing = target instanceof HTMLElement && (
      target.matches("input, textarea, select, [contenteditable='true']") || target.isContentEditable
    );
    const onControl = target instanceof HTMLElement && target.matches("button, a");

    if (event.key === "Escape") {
      if (sidebar.classList.contains("is-open")) closeSidebar();
      if (target === searchInput) searchInput.blur();
      return;
    }

    if (typing) return;

    if (event.key === "/") {
      event.preventDefault();
      searchInput?.focus();
      searchInput?.select();
      return;
    }

    if (!player) return;

    if (event.code === "Space" && !onControl) {
      event.preventDefault();
      player.toggle();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      player.seek(Math.min(player.duration, player.audio.currentTime + 5));
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      player.seek(Math.max(0, player.audio.currentTime - 5));
    } else if (event.key.toLowerCase() === "m") {
      player.audio.muted = !player.audio.muted;
      showToast(player.audio.muted ? "Muted" : "Sound on");
    } else if (event.key.toLowerCase() === "n") {
      const next = (player.list.index + 1) % tracks.length;
      player.list.switch(next);
      player.play();
    }
  });

  const sections = ["home", "tracks", "about"].map((id) => document.getElementById(id)).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      $$(".nav-link").forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`));
    }, { rootMargin: "-40% 0px -50% 0px", threshold: [0, 0.2, 0.5] });
    sections.forEach((section) => observer.observe(section));
  }

  startPlayer();
  loadStars();
})();
