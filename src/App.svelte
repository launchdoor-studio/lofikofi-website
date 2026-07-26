<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import { fade, fly } from "svelte/transition";
  import Activity from "@lucide/svelte/icons/activity";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import AudioLines from "@lucide/svelte/icons/audio-lines";
  import AppleLogo from "./AppleLogo.svelte";
  import Roadmap from "./Roadmap.svelte";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import ChevronLeft from "@lucide/svelte/icons/chevron-left";
  import ChevronRight from "@lucide/svelte/icons/chevron-right";
  import ClipboardList from "@lucide/svelte/icons/clipboard-list";
  import CloudRain from "@lucide/svelte/icons/cloud-rain";
  import Code from "@lucide/svelte/icons/code";
  import Download from "@lucide/svelte/icons/download";
  import FolderOpen from "@lucide/svelte/icons/folder-open";
  import GraduationCap from "@lucide/svelte/icons/graduation-cap";
  import HardDrive from "@lucide/svelte/icons/hard-drive";
  import Headphones from "@lucide/svelte/icons/headphones";
  import Heart from "@lucide/svelte/icons/heart";
  import KanbanSquare from "@lucide/svelte/icons/kanban-square";
  import LayoutGrid from "@lucide/svelte/icons/layout-grid";
  import ListOrdered from "@lucide/svelte/icons/list-ordered";
  import Moon from "@lucide/svelte/icons/moon";
  import Music from "@lucide/svelte/icons/music";
  import Palette from "@lucide/svelte/icons/palette";
  import Pause from "@lucide/svelte/icons/pause";
  import PenLine from "@lucide/svelte/icons/pen-line";
  import Play from "@lucide/svelte/icons/play";
  import Plus from "@lucide/svelte/icons/plus";
  import RotateCcw from "@lucide/svelte/icons/rotate-ccw";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import SquareCheck from "@lucide/svelte/icons/square-check";
  import StickyNote from "@lucide/svelte/icons/sticky-note";
  import Sun from "@lucide/svelte/icons/sun";
  import Timer from "@lucide/svelte/icons/timer";
  import Users from "@lucide/svelte/icons/users";
  import WifiOff from "@lucide/svelte/icons/wifi-off";
  import X from "@lucide/svelte/icons/x";

  const STORAGE_KEY = "lofikofi:marketing-theme";
  const RELEASE_BANNER_KEY = "lofikofi:dismiss-launch-price-2026-07-31";
  const SITE_URL = "https://lofikofi.space";
  const APP_STORE_URL = "https://apps.apple.com/in/app/lofikofi-focus-timer/id6778009453?mt=12";
  const HOME_TITLE = "Lofikofi — One Mac app for local music, ambient sound, timer & tasks";
  const ROADMAP_TITLE = "Roadmap — Lofikofi";

  const iconProps = { size: 20, strokeWidth: 1.65, "aria-hidden": true as const };

  // Lightweight SPA routing: same shell (header/footer/theme) for home + roadmap.
  // Browser back/forward works; deep links use /roadmap with a Vercel rewrite.
  type Route = "home" | "roadmap";
  let route: Route = "home";

  // Launch-price announcement — dismissible, remembered in localStorage.
  function isReleaseBannerDismissed(): boolean {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(RELEASE_BANNER_KEY) === "1";
    } catch {
      return false;
    }
  }

  let showReleaseBanner = !isReleaseBannerDismissed();

  function dismissReleaseBanner() {
    showReleaseBanner = false;
    try {
      window.localStorage.setItem(RELEASE_BANNER_KEY, "1");
    } catch {
      // no-op
    }
  }

  function pathToRoute(pathname: string): Route {
    const clean = pathname.replace(/\/+$/, "") || "/";
    return clean === "/roadmap" ? "roadmap" : "home";
  }

  function routePath(next: Route): string {
    return next === "roadmap" ? "/roadmap" : "/";
  }

  function setDocumentTitle(next: Route) {
    if (typeof document === "undefined") return;
    document.title = next === "roadmap" ? ROADMAP_TITLE : HOME_TITLE;
  }

  function navigate(next: Route, opts: { replace?: boolean; scroll?: boolean } = {}) {
    const { replace = false, scroll = true } = opts;
    const path = routePath(next);
    if (route !== next) {
      route = next;
      setDocumentTitle(next);
      if (typeof history !== "undefined") {
        if (replace) history.replaceState({ route: next }, "", path);
        else history.pushState({ route: next }, "", path);
      }
    } else if (typeof history !== "undefined" && replace) {
      history.replaceState({ route: next }, "", path);
    }
    if (scroll && typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }

  function onNavClick(event: MouseEvent, next: Route) {
    // Allow modified clicks (new tab / window) to behave like normal links.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(next);
  }

  // Pricing: launch price anchored against the regular price and its end date.
  const PRICE = {
    regular: "$4.99",
    now: "$2.99",
    launchEnds: "July 31, 2026"
  } as const;
  const LAUNCH_OFFER_END_AT = Date.parse("2026-08-01T00:00:00+05:30");
  let launchOfferActive = Date.now() < LAUNCH_OFFER_END_AT;

  // Site-wide themes mirror the app's palettes, so the website itself is a live
  // demo of the theming. The light/dark toggle flips within a family; the
  // dropdown picks the family.
  type ThemeOption = { id: string; label: string; dark: boolean; counterpart: string };
  const themeOptions: ThemeOption[] = [
    { id: "gruvbox-light", label: "Gruvbox Light", dark: false, counterpart: "gruvbox-dark" },
    { id: "gruvbox-dark", label: "Gruvbox Dark", dark: true, counterpart: "gruvbox-light" },
    { id: "nord-light", label: "Nord Light", dark: false, counterpart: "nord" },
    { id: "nord", label: "Nord", dark: true, counterpart: "nord-light" },
    { id: "catppuccin-latte", label: "Catppuccin Latte", dark: false, counterpart: "catppuccin-mocha" },
    { id: "catppuccin-mocha", label: "Catppuccin Mocha", dark: true, counterpart: "catppuccin-latte" },
    { id: "rose-pine-dawn", label: "Rosé Pine Dawn", dark: false, counterpart: "rose-pine" },
    { id: "rose-pine", label: "Rosé Pine", dark: true, counterpart: "rose-pine-dawn" }
  ];
  const themeById: Record<string, ThemeOption> = Object.fromEntries(themeOptions.map((t) => [t.id, t]));

  let themeId = "gruvbox-light";
  let activePreview = 0;

  function selectTab(index: number) {
    activePreview = index;
  }

  // The setup tools Lofikofi collapses into one room.
  const replaces = [
    { name: "A music app", Icon: Music },
    { name: "A standalone timer", Icon: Timer },
    { name: "A notes app", Icon: StickyNote },
    { name: "A task manager", Icon: SquareCheck }
  ] as const;

  const featureCards: {
    title: string;
    body: string;
    Icon: any;
    accent: "warm" | "cool" | "neutral" | "muted";
    wide?: boolean;
    chips?: string[];
  }[] = [
    {
      title: "14 ambient soundscapes",
      body: "Layer rain, café, forest, fireplace, thunder, mechanical keyboard, and more. Mix each layer's volume until the room sounds right. Your mix is remembered between sessions.",
      Icon: Headphones,
      accent: "warm"
    },
    {
      title: "Local music files",
      body: "Add audio files from your Mac and play them from a dedicated Music tab. When a track ends, Lofikofi moves to the next saved file or stops cleanly.",
      Icon: Music,
      accent: "cool"
    },
    {
      title: "Pomodoro & deep-work timer",
      body: "Run a 25/5 Pomodoro or a long, interruption-free deep-work block. Minimal, glanceable controls - no second timer app.",
      Icon: Timer,
      accent: "cool"
    },
    {
      title: "Boards & micro-todos",
      body: "A drag-free kanban board and a daily micro-todo list that resets each morning. Capture what matters without a heavy task manager.",
      Icon: KanbanSquare,
      accent: "neutral"
    },
    {
      title: "Local-first & offline",
      body: "Everything runs on your Mac. No login, no cloud, no setup ritual - open one window and you're already working.",
      Icon: WifiOff,
      accent: "muted"
    },
    {
      title: "Make it yours",
      body: "Eight built-in themes in light and dark, selectable fonts, and tabs you can reorder or hide. Tune the room until it looks and feels like yours.",
      Icon: Palette,
      accent: "cool",
      wide: true,
      chips: ["Gruvbox", "Nord", "Catppuccin", "Rosé Pine", "Custom fonts", "Reorderable tabs"]
    }
  ];

  const steps = [
    {
      n: "01",
      title: "Open one app",
      body: "No more launching a music app, a timer, notes, and a task manager. Open Lofikofi and the whole room is already there.",
      Icon: LayoutGrid
    },
    {
      n: "02",
      title: "Start a scene and a timer",
      body: "Blend ambient layers and start a Pomodoro or deep-work block. Minimal controls, clear status, zero noise.",
      Icon: Timer
    },
    {
      n: "03",
      title: "Capture and stay in flow",
      body: "Drop a card on the board or a micro-todo, then drop straight back into the timer - without leaving the window.",
      Icon: ClipboardList
    }
  ] as const;

  const useCases = [
    { title: "Developers", body: "Background noise and a deep-work timer to stay in the zone through long coding sessions.", Icon: Code },
    { title: "Writers", body: "A calm, distraction-free room to draft - ambient sound in, notifications out.", Icon: PenLine },
    { title: "Students", body: "Pomodoro study blocks with café or rain ambience and a quick daily to-do list.", Icon: GraduationCap },
    { title: "Remote workers", body: "One focused window that replaces the tabs you open to start the workday.", Icon: Users }
  ] as const;

  const previewTabs = [
    { label: "Ambient", caption: "Blend from 14 layered soundscapes until the room feels right." },
    { label: "Music", caption: "Play saved audio files from your Mac without leaving the focus room." },
    { label: "Focus", caption: "Start a Pomodoro or deep-work block and stay interruption-free." },
    { label: "Boards", caption: "A drag-free kanban board for calm, lightweight planning." },
    { label: "To-dos", caption: "Micro-todos with a daily reset to keep the day fresh." }
  ] as const;

  $: activeTab = previewTabs[activePreview];

  // ── Interactive mock: Ambient mixer ─────────────────────────
  type SoundLayer = { id: string; name: string; sub: string; file: string };
  const ambientLayers: SoundLayer[] = [
    { id: "rain", name: "Rain", sub: "Steady rainfall", file: "rain_loop.mp3" },
    { id: "rain_calm", name: "Calm rain", sub: "Gentle drizzle", file: "rain_calm_loop.mp3" },
    { id: "rain_birds", name: "Rain + birds", sub: "Tropical shower", file: "rain_birds_loop.mp3" },
    { id: "forest", name: "Forest", sub: "Woodland ambience", file: "forest_loop.mp3" },
    { id: "stream", name: "Stream", sub: "Babbling brook", file: "stream_loop.mp3" }
  ];

  let activeLayers: Record<string, boolean> = {};
  let layerVolumes: Record<string, number> = {};
  let ambientPlaying = true;
  const audioEls: Record<string, HTMLAudioElement> = {};

  $: activeCount = ambientLayers.filter((l) => activeLayers[l.id]).length;
  $: ambientSounding = ambientPlaying && activeCount > 0;

  function ensureAudio(layer: SoundLayer): HTMLAudioElement | null {
    if (typeof Audio === "undefined") return null;
    let el = audioEls[layer.id];
    if (!el) {
      el = new Audio(`/sounds/${layer.file}`);
      el.loop = true;
      audioEls[layer.id] = el;
    }
    return el;
  }

  function syncLayerAudio(layer: SoundLayer) {
    const el = ensureAudio(layer);
    if (!el) return;
    el.volume = layerVolumes[layer.id] ?? 0.55;
    if (activeLayers[layer.id] && ambientPlaying) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
  }

  function toggleLayer(layer: SoundLayer) {
    const nowActive = !activeLayers[layer.id];
    activeLayers = { ...activeLayers, [layer.id]: nowActive };
    if (nowActive && layerVolumes[layer.id] == null) {
      layerVolumes = { ...layerVolumes, [layer.id]: 0.55 };
    }
    if (nowActive) ambientPlaying = true;
    syncLayerAudio(layer);
  }

  function setLayerVolume(layer: SoundLayer, value: number) {
    layerVolumes = { ...layerVolumes, [layer.id]: value };
    const el = audioEls[layer.id];
    if (el) el.volume = value;
  }

  function toggleAmbientPlay() {
    ambientPlaying = !ambientPlaying;
    ambientLayers.forEach((l) => {
      if (activeLayers[l.id]) syncLayerAudio(l);
    });
  }

  // ── Interactive mock: Local music ───────────────────────────
  type MusicFile = { id: string; name: string; detail: string };
  const musicFiles: MusicFile[] = [
    { id: "lofi-loop", name: "night-desk-loop.mp3", detail: "Local file · ~/Music/Focus" },
    { id: "piano", name: "soft-piano-sketch.m4a", detail: "Local file · ~/Desktop" },
    { id: "rain", name: "low-rain-master.wav", detail: "Local file · ~/Music/Ambience" }
  ];
  let activeMusicId: string | null = musicFiles[0].id;
  let musicPlaying = false;

  function toggleMusic(file: MusicFile) {
    if (activeMusicId === file.id) {
      musicPlaying = !musicPlaying;
      return;
    }
    activeMusicId = file.id;
    musicPlaying = true;
  }

  function removeMusic(file: MusicFile) {
    if (activeMusicId === file.id) {
      activeMusicId = null;
      musicPlaying = false;
    }
  }

  // ── Interactive mock: Focus timer ───────────────────────────
  type FocusMode = "pomodoro" | "deep";
  const focusPresets: Record<FocusMode, { work: number; brk: number; hint: string }> = {
    pomodoro: { work: 25 * 60, brk: 5 * 60, hint: "25 minute focus, 5 minute break." },
    deep: { work: 50 * 60, brk: 0, hint: "Long, interruption-free focus block." }
  };
  let focusMode: FocusMode = "pomodoro";
  let focusPhase: "focus" | "break" = "focus";
  let focusRunning = false;
  let secondsLeft = focusPresets.pomodoro.work;
  let focusInterval: ReturnType<typeof setInterval> | null = null;

  $: focusBadge = focusRunning ? (focusPhase === "break" ? "BREAK" : "IN SESSION") : "IDLE";
  $: focusClock = `${String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:${String(secondsLeft % 60).padStart(2, "0")}`;

  function clearFocusInterval() {
    if (focusInterval) {
      clearInterval(focusInterval);
      focusInterval = null;
    }
  }

  function focusTick() {
    if (secondsLeft > 0) {
      secondsLeft -= 1;
      return;
    }
    // phase boundary reached
    const preset = focusPresets[focusMode];
    if (focusPhase === "focus" && preset.brk > 0) {
      focusPhase = "break";
      secondsLeft = preset.brk;
    } else {
      // session (or break) complete -> back to idle focus
      focusPhase = "focus";
      secondsLeft = preset.work;
      focusRunning = false;
      clearFocusInterval();
    }
  }

  function toggleFocus() {
    focusRunning = !focusRunning;
    if (focusRunning) {
      clearFocusInterval();
      focusInterval = setInterval(focusTick, 1000);
    } else {
      clearFocusInterval();
    }
  }

  function resetFocus() {
    clearFocusInterval();
    focusRunning = false;
    focusPhase = "focus";
    secondsLeft = focusPresets[focusMode].work;
  }

  function setFocusMode(mode: FocusMode) {
    if (focusMode === mode) return;
    focusMode = mode;
    resetFocus();
  }

  // ── Interactive mock: Boards ────────────────────────────────
  type Card = { id: number; text: string };
  type Column = { id: string; label: string; cards: Card[] };
  let cardSeq = 100;
  let boardColumns: Column[] = [
    {
      id: "today",
      label: "Today",
      cards: [
        { id: 1, text: "Sketch App Store screenshots" },
        { id: 2, text: "Test ambient mix on speakers" },
        { id: 3, text: "Polish release notes" }
      ]
    },
    {
      id: "week",
      label: "This week",
      cards: [
        { id: 4, text: "Submit first macOS build" },
        { id: 5, text: "Record short product preview" }
      ]
    },
    {
      id: "later",
      label: "Later",
      cards: [
        { id: 6, text: "Add saved sound presets" },
        { id: 7, text: "Explore menu bar controls" }
      ]
    }
  ];
  let newCardText: Record<string, string> = { today: "", week: "", later: "" };

  function addCard(colId: string) {
    const text = (newCardText[colId] ?? "").trim();
    if (!text) return;
    boardColumns = boardColumns.map((c) =>
      c.id === colId ? { ...c, cards: [...c.cards, { id: ++cardSeq, text }] } : c
    );
    newCardText = { ...newCardText, [colId]: "" };
  }

  function moveCard(colIdx: number, cardIdx: number, dir: -1 | 1) {
    const target = colIdx + dir;
    if (target < 0 || target >= boardColumns.length) return;
    const cols = boardColumns.map((c) => ({ ...c, cards: [...c.cards] }));
    const [card] = cols[colIdx].cards.splice(cardIdx, 1);
    cols[target].cards.push(card);
    boardColumns = cols;
  }

  function deleteCard(colIdx: number, cardId: number) {
    const cols = boardColumns.map((c) => ({ ...c, cards: c.cards.filter((card) => card.id !== cardId) }));
    boardColumns = cols;
  }

  // ── Interactive mock: Micro-todos ───────────────────────────
  type Todo = { id: number; text: string; done: boolean };
  let todoSeq = 100;
  let todos: Todo[] = [
    { id: 1, text: "Blend rain with café ambience", done: false },
    { id: 2, text: "Run a 25 minute focus block", done: false },
    { id: 3, text: "Capture App Store metadata", done: false },
    { id: 4, text: "Take screenshots for review", done: false }
  ];
  let newTodoText = "";

  $: openTodoCount = todos.filter((t) => !t.done).length;
  $: hasDoneTodos = todos.some((t) => t.done);

  function addTodo() {
    const text = newTodoText.trim();
    if (!text) return;
    todos = [...todos, { id: ++todoSeq, text, done: false }];
    newTodoText = "";
  }

  function toggleTodo(id: number) {
    todos = todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  }

  function clearDoneTodos() {
    todos = todos.filter((t) => !t.done);
  }

  onDestroy(() => {
    clearFocusInterval();
    Object.values(audioEls).forEach((el) => el.pause());
  });

  const faqs = [
    {
      q: "What is Lofikofi?",
      a: "Lofikofi is a native macOS focus app that combines ambient soundscapes, local music playback, a Pomodoro and deep-work timer, a lightweight kanban board, and micro-todos in a single window. Instead of opening several apps to start working, you open one calm room and you're already in flow."
    },
    {
      q: "Is Lofikofi a Pomodoro timer?",
      a: "Yes. Lofikofi includes a focus timer with a 25-minute / 5-minute Pomodoro mode and a longer, interruption-free deep-work mode, with minimal glanceable controls."
    },
    {
      q: "What ambient sounds are included?",
      a: "Lofikofi ships with 14 ambient soundscapes - rain, calm rain, rain and birds, forest, stream, wind, windchimes, thunder, café, city, mechanical keyboard, train, fireplace, and crickets - and you can layer and mix them to taste."
    },
    {
      q: "Can I play my own music?",
      a: "Yes. The Music tab lets you add audio files from your Mac and play them locally. Lofikofi does not require online music accounts or internet access for music playback."
    },
    {
      q: "How much does Lofikofi cost?",
      a: `The ${PRICE.now} launch price runs through ${PRICE.launchEnds}. From August 1, Lofikofi is a ${PRICE.regular} one-time purchase on the Mac App Store. There is no subscription, and updates are included.`
    },
    {
      q: "Can I customize how Lofikofi looks?",
      a: "Yes. Lofikofi includes eight built-in themes - Gruvbox, Nord, Catppuccin, and Rosé Pine, each in light and dark - plus selectable fonts and a tab bar you can reorder or hide, so the app matches your setup."
    },
    {
      q: "Does Lofikofi work offline?",
      a: "Yes. Lofikofi is local-first and runs entirely on your Mac. Your ambient sounds, local music files, sessions, boards, and todos work without an internet connection, and no login or account is required."
    },
    {
      q: "What platforms does Lofikofi support?",
      a: "Lofikofi is a native desktop app launching first on macOS via the Mac App Store. Windows and Linux support are on the roadmap."
    },
    {
      q: "Why use one app instead of separate focus tools?",
      a: "Opening a music app, a timer, a notes app, and a task manager every time you sit down turns the setup itself into a distraction. Lofikofi keeps sound, focus, and light planning in one place so starting work always feels the same: quiet, familiar, and ready."
    }
  ] as const;

  function applyTheme(id: string) {
    const opt = themeById[id] ?? themeById["gruvbox-light"];
    themeId = opt.id;
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = opt.id;
    document.documentElement.dataset.mode = opt.dark ? "dark" : "light";
    try {
      window.localStorage.setItem(STORAGE_KEY, opt.id);
    } catch {
      // no-op
    }
  }

  // The moon/sun button flips to the opposite-brightness sibling of the family.
  function toggleTheme() {
    const opt = themeById[themeId] ?? themeById["gruvbox-light"];
    applyTheme(opt.counterpart);
  }

  onMount(() => {
    let initial = "gruvbox-light";
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "light") initial = "gruvbox-light"; // migrate legacy values
      else if (stored === "dark") initial = "gruvbox-dark";
      else if (stored && themeById[stored]) initial = stored;
      else if (window.matchMedia("(prefers-color-scheme: dark)").matches) initial = "gruvbox-dark";
    } catch {
      // no-op
    }

    applyTheme(initial);

    // Re-check in case storage changed between module load and mount.
    if (isReleaseBannerDismissed()) showReleaseBanner = false;
    launchOfferActive = Date.now() < LAUNCH_OFFER_END_AT;
    const pricingTimer = window.setInterval(() => {
      launchOfferActive = Date.now() < LAUNCH_OFFER_END_AT;
    }, 60_000);

    // Resolve route from the URL (and migrate old #roadmap anchors).
    if (window.location.hash === "#roadmap") {
      navigate("roadmap", { replace: true, scroll: false });
    } else {
      route = pathToRoute(window.location.pathname);
      setDocumentTitle(route);
    }

    const onPopState = () => {
      route = pathToRoute(window.location.pathname);
      setDocumentTitle(route);
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    };
    window.addEventListener("popstate", onPopState);
    return () => {
      window.clearInterval(pricingTimer);
      window.removeEventListener("popstate", onPopState);
    };
  });
</script>

<div class="page-bg" aria-hidden="true"></div>

<div class="page">
  {#if showReleaseBanner && launchOfferActive}
    <div class="release-banner" role="region" aria-label="Launch price announcement" transition:fade={{ duration: 180 }}>
      <div class="release-banner-content">
        <span class="release-banner-dot" aria-hidden="true"></span>
        <span class="release-banner-version">{PRICE.now}</span>
        <span class="release-banner-text">
          <span class="release-banner-lead">Launch price ends July 31</span>
          <span class="release-banner-sep" aria-hidden="true">·</span>
          <span class="release-banner-detail">{PRICE.regular} from August 1.</span>
        </span>
        <a
          class="release-banner-cta"
          href={APP_STORE_URL}
          target="_blank"
          rel="noopener"
        >
          Get it for {PRICE.now}
          <ArrowRight {...iconProps} size={14} class="release-banner-cta-icon" />
        </a>
      </div>
      <button
        type="button"
        class="release-banner-dismiss"
        on:click={dismissReleaseBanner}
        aria-label="Dismiss launch price announcement"
      >
        <X {...iconProps} size={15} />
      </button>
    </div>
  {/if}

  <header class="site-header">
    <div class="header-left">
      <a
        class="brand"
        href="/"
        aria-label="Lofikofi home"
        on:click={(e) => onNavClick(e, "home")}
      >
        <span class="brand-mark">
          <img class="brand-logo" src="/logo-halftone-transparent.png" alt="" width="44" height="44" />
        </span>
        <span class="brand-text">lofikofi</span>
      </a>

      <nav class="site-nav" aria-label="Primary">
        <a
          class="site-nav-link"
          class:is-active={route === "home"}
          href="/"
          aria-current={route === "home" ? "page" : undefined}
          on:click={(e) => onNavClick(e, "home")}
        >
          Overview
        </a>
        <a
          class="site-nav-link"
          class:is-active={route === "roadmap"}
          href="/roadmap"
          aria-current={route === "roadmap" ? "page" : undefined}
          on:click={(e) => onNavClick(e, "roadmap")}
        >
          Roadmap
        </a>
      </nav>
    </div>

    <div class="header-actions">
      <label class="theme-select" title="Theme — applied across the site">
        <Palette {...iconProps} size={15} />
        <span class="theme-select-label">{themeById[themeId]?.label ?? "Theme"}</span>
        <ChevronDown {...iconProps} size={14} class="theme-select-chevron" />
        <select
          class="theme-select-native"
          aria-label="Site theme"
          value={themeId}
          on:change={(e) => applyTheme(e.currentTarget.value)}
        >
          {#each themeOptions as opt}
            <option value={opt.id}>{opt.label}</option>
          {/each}
        </select>
      </label>
      <button
        class="theme-toggle"
        type="button"
        on:click={toggleTheme}
        aria-label="Toggle theme"
      >
        <span class="icon-for-light"><Moon {...iconProps} size={18} /></span>
        <span class="icon-for-dark"><Sun {...iconProps} size={18} /></span>
      </button>
      <a class="btn btn-primary btn-header-cta" href={APP_STORE_URL} target="_blank" rel="noopener">
        <Download {...iconProps} size={18} />
        Get app
      </a>
    </div>
  </header>

  {#if route === "home"}
  <main id="top">
    <section class="hero">
      <div class="hero-copy" in:fly={{ x: -24, duration: 450 }}>
        <p class="eyebrow">
          <Sparkles {...iconProps} size={14} class="eyebrow-icon" />
          Native macOS focus app
        </p>
        <h1>Stop opening five things just to start working.</h1>
        <p class="lead">
          Music, ambient sound, a timer, your notes, your task list - the setup itself becomes the distraction before
          you even begin. Lofikofi puts local audio, ambient sound, a focus timer, boards, and micro-todos in one calm
          room, so you open one thing and you're already in flow.
        </p>

        <ul class="hero-pills" aria-label="Product highlights">
          <li><LayoutGrid {...iconProps} size={15} /> One window, five tools</li>
          <li><WifiOff {...iconProps} size={15} /> Offline-ready</li>
        </ul>

        <div class="hero-cta">
          <a class="btn btn-primary" href={APP_STORE_URL} target="_blank" rel="noopener">
            <AppleLogo size={16} />
            Download for Mac
          </a>
          <a class="btn btn-ghost" href="#features">
            <LayoutGrid {...iconProps} size={18} />
            Explore features
          </a>
        </div>
      </div>

      <div class="hero-visual" in:fly={{ x: 24, duration: 450, delay: 120 }}>
        <div class="hero-card">
          <div class="hero-card-top">
            <div class="live-pill">
              <span class="live-dot" aria-hidden="true"></span>
              <Activity {...iconProps} size={15} />
              Live session
            </div>
            <span class="hero-card-tag">Deep work</span>
          </div>
          <div class="timer">48:12</div>
          <p class="card-subtitle">
            <CloudRain {...iconProps} size={16} class="inline-icon" />
            One window: music, sound, timer, boards & todos
          </p>
          <div class="chips">
            <span><AudioLines {...iconProps} size={14} /> Ambient mixer</span>
            <span><Music {...iconProps} size={14} /> Local music</span>
            <span><Timer {...iconProps} size={14} /> Focus timer</span>
            <span><KanbanSquare {...iconProps} size={14} /> Daily board</span>
          </div>
        </div>
      </div>
    </section>

    <section class="compare" aria-label="What Lofikofi replaces">
      <div class="section-head">
        <p class="eyebrow">
          <LayoutGrid {...iconProps} size={14} class="eyebrow-icon" />
          The setup tax
        </p>
        <h2>The setup stack before the first minute of real work.</h2>
        <p class="section-lead">
          The pre-work ritual - music, ambience, a timer, notes, a task app - is its own distraction. Lofikofi
          collapses it into a single calm window.
        </p>
      </div>

      <div class="compare-flow">
        <ul class="compare-old" aria-label="Apps you used to juggle">
          {#each replaces as item}
            {@const ItemIcon = item.Icon}
            <li>
              <span class="compare-old-icon"><ItemIcon {...iconProps} size={18} /></span>
              <span class="compare-old-name">{item.name}</span>
            </li>
          {/each}
        </ul>

        <div class="compare-arrow" aria-hidden="true">
          <ArrowRight {...iconProps} size={22} />
        </div>

        <div class="compare-new">
          <span class="compare-new-mark">
            <img class="brand-logo" src="/logo-halftone-transparent.png" alt="" width="44" height="44" />
          </span>
          <div class="compare-new-copy">
            <span class="compare-new-kicker">Everything starts here</span>
            <strong>One calm room</strong>
            <div class="compare-new-features" aria-label="Included in Lofikofi">
              <span>Local music</span>
              <span>Ambient sound</span>
              <span>Focus timer</span>
              <span>Boards</span>
              <span>Micro-todos</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="preview" class="preview">
      <div class="section-head section-head--split section-head--preview">
        <div>
          <p class="eyebrow">
            <Sparkles {...iconProps} size={14} class="eyebrow-icon" />
            See the app
          </p>
          <h2>Everything you need to focus, in one window.</h2>
          <p class="section-lead section-lead--right section-lead--preview">
            A quick, distraction-free preview of the five surfaces: ambient sound, local music, focus timer, boards,
            and micro-todos.
          </p>
        </div>
      </div>

      <div class="preview-card">
        <div class="mock-app-media" aria-label="Mock app UI preview">
          <div class="mock-app">
            <div class="mock-titlebar">
              <div class="mock-traffic" aria-hidden="true">
                <span class="mock-traffic-dot mock-traffic-dot--close"></span>
                <span class="mock-traffic-dot mock-traffic-dot--min"></span>
                <span class="mock-traffic-dot mock-traffic-dot--max"></span>
              </div>
              <div class="preview-tabs-track" role="tablist" aria-label="App preview tabs">
                {#each previewTabs as tab, i}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activePreview === i}
                    class="preview-tab"
                    class:preview-tab--active={activePreview === i}
                    on:click={() => selectTab(i)}
                  >{tab.label}</button>
                {/each}
                <span class="preview-tabs-divider" aria-hidden="true"></span>
                <button type="button" class="preview-settings" aria-label="Toggle theme" on:click={toggleTheme}>
                  <span class="icon-for-light"><Moon {...iconProps} size={14} /></span>
                  <span class="icon-for-dark"><Sun {...iconProps} size={14} /></span>
                </button>
              </div>
            </div>

            <div class="mock-app-body">
              {#if activePreview === 0}
                <div class="mock-ambient">
                  <div class="mock-ambient-left">
                    <div class="mock-section-title">
                      Ambient mixer
                      <span class="mock-live-dot" class:mock-live-dot--off={!ambientSounding} aria-hidden="true"></span>
                    </div>
                    <div class="mock-section-subtitle">
                      {activeCount === 0
                        ? "All layers muted · 5 sounds"
                        : `${activeCount} layer${activeCount === 1 ? "" : "s"} ${ambientPlaying ? "playing" : "paused"} · 5 sounds`}
                    </div>

                    <div class="mock-sound-list" role="list" aria-label="Sound layers">
                      {#each ambientLayers as layer (layer.id)}
                        <div class="mock-sound-row" class:mock-sound-row--active={activeLayers[layer.id]} role="listitem">
                          <button
                            type="button"
                            class="mock-sound-toggle"
                            aria-pressed={activeLayers[layer.id] ?? false}
                            aria-label={`Toggle ${layer.name}`}
                            on:click={() => toggleLayer(layer)}
                          >
                            <span class="mock-radio" class:mock-radio--muted={!activeLayers[layer.id]}></span>
                            <span class="mock-sound-meta">
                              <span class="mock-sound-name">{layer.name}</span>
                              <span class="mock-sound-sub">{layer.sub}</span>
                            </span>
                          </button>
                          {#if activeLayers[layer.id]}
                            <input
                              class="mock-volume"
                              type="range"
                              min="0"
                              max="1"
                              step="0.01"
                              aria-label={`${layer.name} volume`}
                              value={layerVolumes[layer.id] ?? 0.55}
                              on:input={(e) => setLayerVolume(layer, Number(e.currentTarget.value))}
                            />
                          {/if}
                        </div>
                      {/each}
                    </div>
                  </div>

                  <div class="mock-ambient-right">
                    <button
                      type="button"
                      class="mock-play-btn"
                      aria-label={ambientSounding ? "Pause ambient" : "Play ambient"}
                      on:click={toggleAmbientPlay}
                    >
                      {#if ambientSounding}
                        <Pause {...iconProps} size={26} />
                      {:else}
                        <Play {...iconProps} size={26} />
                      {/if}
                    </button>
                    <div class="mock-wave-bars" class:mock-wave-bars--paused={!ambientSounding} aria-hidden="true">
                      <span></span><span></span><span></span><span></span><span></span>
                      <span></span><span></span><span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              {:else if activePreview === 1}
                <div class="mock-music">
                  <div class="mock-music-head">
                    <div>
                      <div class="mock-section-title">Music</div>
                      <div class="mock-section-subtitle">Saved system audio files.</div>
                    </div>
                    <button type="button" class="mock-file-btn">
                      <FolderOpen {...iconProps} size={15} />
                      Add file
                    </button>
                  </div>

                  <div class="mock-music-list" role="list" aria-label="Saved local music files">
                    {#each musicFiles as file (file.id)}
                      {@const active = activeMusicId === file.id}
                      <div class="mock-music-row" class:mock-music-row--active={active} role="listitem">
                        <button
                          type="button"
                          class="mock-music-play"
                          aria-label={`${active && musicPlaying ? "Pause" : "Play"} ${file.name}`}
                          on:click={() => toggleMusic(file)}
                        >
                          {#if active && musicPlaying}
                            <Pause {...iconProps} size={15} />
                          {:else}
                            <Play {...iconProps} size={15} />
                          {/if}
                        </button>
                        <span class="mock-music-meta">
                          <span class="mock-music-name">{file.name}</span>
                          <span class="mock-music-detail">{file.detail}</span>
                        </span>
                        <button
                          type="button"
                          class="mock-music-remove"
                          aria-label={`Remove ${file.name}`}
                          on:click={() => removeMusic(file)}
                        >
                          <X {...iconProps} size={14} />
                        </button>
                      </div>
                    {/each}
                  </div>

                  <div class="mock-music-status">
                    <div class="mock-music-now">
                      <span class="mock-live-dot" class:mock-live-dot--off={!musicPlaying} aria-hidden="true"></span>
                      {#if activeMusicId}
                        {musicPlaying ? "Playing local file" : "Paused"}
                      {:else}
                        No file selected
                      {/if}
                    </div>
                    <div class="mock-wave-bars" class:mock-wave-bars--paused={!musicPlaying} aria-hidden="true">
                      <span></span><span></span><span></span><span></span><span></span>
                      <span></span><span></span><span></span><span></span><span></span>
                    </div>
                  </div>
                </div>
              {:else if activePreview === 2}
                <div class="mock-focus">
                  <div class="mock-focus-mode-pill">
                    <span class="mock-focus-mode-pill__label">Focus timer</span>
                    <span class="mock-focus-mode-pill__badge">{focusBadge}</span>
                  </div>
                  <div class="mock-focus-buttons">
                    <button
                      type="button"
                      class="mock-pill-btn"
                      class:mock-pill-btn--active={focusMode === "pomodoro"}
                      on:click={() => setFocusMode("pomodoro")}
                    >Pomodoro</button>
                    <button
                      type="button"
                      class="mock-pill-btn"
                      class:mock-pill-btn--active={focusMode === "deep"}
                      on:click={() => setFocusMode("deep")}
                    >Deep work</button>
                  </div>
                  <div class="mock-focus-timer">{focusClock}</div>
                  <div class="mock-focus-sub">{focusPresets[focusMode].hint}</div>
                  <div class="mock-focus-actions">
                    <button type="button" class="mock-action-btn mock-action-btn--primary" on:click={toggleFocus}>
                      {focusRunning ? "Pause" : "Start"}
                    </button>
                    <button type="button" class="mock-action-btn" on:click={resetFocus}>Reset</button>
                  </div>
                  <div class="mock-focus-hint">
                    {focusPhase === "break" ? "On a break - timer auto-returns to focus." : "Minimal controls, clear status, zero noise."}
                  </div>
                </div>
              {:else if activePreview === 3}
                <div class="mock-boards">
                  <div class="mock-board-desc">
                    Workspace board
                    <div class="mock-board-sub">Drag-free kanban. Move cards with arrows.</div>
                  </div>
                  <div class="mock-board-columns">
                    {#each boardColumns as col, colIdx (col.id)}
                      <div class="mock-board-col">
                        <div class="mock-board-col-head">
                          <span class="mock-board-col-title">{col.label.toUpperCase()}</span>
                          <span class="mock-board-count">{col.cards.length}</span>
                        </div>
                        <form class="mock-board-add-row" on:submit|preventDefault={() => addCard(col.id)}>
                          <input
                            class="mock-board-input"
                            type="text"
                            placeholder="Add card…"
                            bind:value={newCardText[col.id]}
                            aria-label={`Add card to ${col.label}`}
                          />
                          <button type="submit" class="mock-icon-btn" aria-label="Add card"><Plus {...iconProps} size={15} /></button>
                        </form>
                        {#each col.cards as card, cardIdx (card.id)}
                          <div class="mock-board-card">
                            <span class="mock-board-card-text">{card.text}</span>
                            <span class="mock-board-card-actions">
                              <button type="button" class="mock-card-act" disabled={colIdx === 0} aria-label="Move left" on:click={() => moveCard(colIdx, cardIdx, -1)}><ChevronLeft {...iconProps} size={14} /></button>
                              <button type="button" class="mock-card-act" disabled={colIdx === boardColumns.length - 1} aria-label="Move right" on:click={() => moveCard(colIdx, cardIdx, 1)}><ChevronRight {...iconProps} size={14} /></button>
                              <button type="button" class="mock-card-act mock-card-act--del" aria-label="Delete card" on:click={() => deleteCard(colIdx, card.id)}><X {...iconProps} size={14} /></button>
                            </span>
                          </div>
                        {/each}
                      </div>
                    {/each}
                  </div>
                </div>
              {:else}
                <div class="mock-todos">
                  <div class="mock-todos-tag">Micro-todos</div>
                  <div class="mock-todos-sub">Daily tasks. Resets each morning.</div>
                  <form class="mock-todos-input-row" on:submit|preventDefault={addTodo}>
                    <input
                      class="mock-todos-input"
                      type="text"
                      placeholder="Add a task…"
                      bind:value={newTodoText}
                      aria-label="Add a task"
                    />
                    <button type="submit" class="mock-todos-add-btn">Add</button>
                  </form>
                  {#if todos.length === 0}
                    <div class="mock-todos-empty">No tasks yet. Add one above.</div>
                  {:else}
                    <div class="mock-todos-list">
                      {#each todos as todo (todo.id)}
                        <button type="button" class="mock-todo-item" class:mock-todo-item--done={todo.done} on:click={() => toggleTodo(todo.id)}>
                          <span class="mock-todo-box" class:mock-todo-box--done={todo.done}></span>
                          <span class="mock-todo-text">{todo.text}</span>
                        </button>
                      {/each}
                    </div>
                  {/if}
                  <div class="mock-todos-footer">
                    <span class="mock-todos-bottom">{openTodoCount} open</span>
                    <button type="button" class="mock-todos-clear" disabled={!hasDoneTodos} on:click={clearDoneTodos}>Clear done</button>
                  </div>
                </div>
              {/if}
            </div>
          </div>
        </div>

        <div class="preview-caption">
          <div class="preview-caption-left">
            <span class="preview-caption-dot" aria-hidden="true"></span>
            <strong>{activeTab.label}</strong>
          </div>
          <span class="preview-caption-text">{activeTab.caption}</span>
          <span class="preview-caption-hint">Live demo · try it</span>
        </div>
      </div>
    </section>

    <section id="features" class="features">
      <div class="section-head">
        <p class="eyebrow">
          <LayoutGrid {...iconProps} size={14} class="eyebrow-icon" />
          What you get
        </p>
        <h2>One window replaces the tools you used to juggle.</h2>
        <p class="section-lead">
          Local music, ambient sound, a focus timer, and calm organization - without turning your desk into a dashboard.
        </p>
      </div>

      <div class="feature-grid">
        {#each featureCards as card, idx}
          {@const CardIcon = card.Icon}
          <article
            class="feature-card feature-card--{card.accent}"
            class:feature-card--hero={idx === 0}
            class:feature-card--wide={card.wide}
            in:fade={{ duration: 300, delay: 100 + idx * 80 }}
          >
            <div class="feature-card-head">
              <span class="feature-icon-wrap">
                <CardIcon {...iconProps} size={24} />
              </span>
              <ArrowRight {...iconProps} size={18} class="feature-card-arrow" />
            </div>
            <h3>{card.title}</h3>
            <p>{card.body}</p>
            {#if card.chips}
              <ul class="feature-card-chips" aria-label="Included options">
                {#each card.chips as chip}
                  <li>{chip}</li>
                {/each}
              </ul>
            {/if}
          </article>
        {/each}
      </div>
    </section>

    <section id="use-cases" class="usecases">
      <div class="section-head">
        <p class="eyebrow">
          <Users {...iconProps} size={14} class="eyebrow-icon" />
          Who it's for
        </p>
        <h2>Built for deep work - whatever you're working on.</h2>
        <p class="section-lead">
          A distraction-free workspace for anyone who needs to drop into focus fast.
        </p>
      </div>

      <ul class="usecase-grid">
        {#each useCases as uc}
          {@const UcIcon = uc.Icon}
          <li class="usecase-card">
            <span class="usecase-icon"><UcIcon {...iconProps} size={20} /></span>
            <div>
              <h3>{uc.title}</h3>
              <p>{uc.body}</p>
            </div>
          </li>
        {/each}
      </ul>
    </section>

    <section id="workflow" class="workflow">
      <div class="section-head">
        <p class="eyebrow">
          <ListOrdered {...iconProps} size={14} class="eyebrow-icon" />
          How it works
        </p>
        <h2>Open one app. Start a scene. Begin your focus session.</h2>
        <p class="section-lead">Three calm steps you repeat until focus feels automatic.</p>
      </div>

      <div class="steps">
        {#each steps as step}
          {@const StepIcon = step.Icon}
          <article class="step">
            <div class="step-icon-row">
              <span class="step-badge">{step.n}</span>
              <div class="step-icon-wrap">
                <StepIcon {...iconProps} size={22} />
              </div>
            </div>
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </article>
        {/each}
      </div>
    </section>

    <section id="faq" class="faq">
      <div class="section-head">
        <p class="eyebrow">
          <Sparkles {...iconProps} size={14} class="eyebrow-icon" />
          Questions
        </p>
        <h2>Frequently asked questions.</h2>
        <p class="section-lead">Everything about the app, the sounds, and how it stays out of your way.</p>
      </div>

      <div class="faq-list">
        {#each faqs as item}
          <details class="faq-item">
            <summary>
              <span>{item.q}</span>
              <ChevronDown {...iconProps} size={18} class="faq-chevron" />
            </summary>
            <p>{item.a}</p>
          </details>
        {/each}
      </div>
    </section>

    <section id="download" class="download">
      <div class="download-inner">
        <div class="download-copy">
          <p class="eyebrow">
            <Download {...iconProps} size={14} class="eyebrow-icon" />
            Available now
          </p>
          <h2>Lofikofi for Mac.</h2>
          <p class="lead">
            Lofikofi is on the Mac App Store. One window for local music, sound, focus, and light planning - it runs
            locally and stays ready for focus offline.
          </p>

          <div class="price" aria-label="Pricing">
            {#if launchOfferActive}
              <span class="price-old" aria-label={`Regular price ${PRICE.regular}`}>{PRICE.regular}</span>
              <span class="price-now">{PRICE.now}</span>
              <span class="price-tag">Launch price</span>
            {:else}
              <span class="price-now">{PRICE.regular}</span>
              <span class="price-tag">One-time price</span>
            {/if}
          </div>
          {#if launchOfferActive}
            <p class="price-deadline">
              <strong>Launch offer ends {PRICE.launchEnds}.</strong>
              <span>{PRICE.regular} from August 1.</span>
            </p>
          {/if}
          <p class="price-note">One-time purchase · no subscription · free updates</p>

          <ul class="download-trust">
            <li><HardDrive {...iconProps} size={16} /> Local-first, offline-ready</li>
            <li><ShieldCheck {...iconProps} size={16} /> No login required</li>
          </ul>
        </div>
        <div class="download-grid">
          <a class="download-btn download-btn--live" href={APP_STORE_URL} target="_blank" rel="noopener">
            <span class="download-btn-icon">
              <AppleLogo size={24} />
            </span>
            <span class="download-btn-text">
              <strong>Download for Mac</strong>
              <span>Mac App Store · {launchOfferActive ? PRICE.now : PRICE.regular}</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  </main>
  {:else}
  <main id="top" class="page-main page-main--roadmap" in:fade={{ duration: 220 }}>
    <Roadmap />

    <section class="roadmap-end" aria-label="Continue">
      <div class="roadmap-end-inner">
        <div class="roadmap-end-copy">
          <h2>Ready when you are.</h2>
          <p>
            The room is already shipping on Mac. Peek at what’s next, then open Lofikofi and get back to work.
          </p>
        </div>
        <div class="roadmap-end-actions">
          <a
            class="btn btn-ghost"
            href="/"
            on:click={(e) => onNavClick(e, "home")}
          >
            <ChevronLeft {...iconProps} size={16} />
            Back to overview
          </a>
          <a class="btn btn-primary" href={APP_STORE_URL} target="_blank" rel="noopener">
            <Download {...iconProps} size={16} />
            Get the app
          </a>
        </div>
      </div>
    </section>
  </main>
  {/if}

  <footer class="site-footer">
    <div class="footer-brand">
      <a
        class="brand-mark footer-brand-mark"
        href="/"
        aria-label="Lofikofi home"
        on:click={(e) => onNavClick(e, "home")}
      >
        <img class="brand-logo" src="/logo-halftone-transparent.png" alt="" width="44" height="44" />
      </a>
      <div>
        <strong>lofikofi</strong>
        <p>A calm desktop workspace for focus, atmosphere, and steady sessions.</p>
      </div>
    </div>
    <p class="footer-meta">
      <Heart {...iconProps} size={14} class="footer-heart" />
      Built for focus
    </p>
    <nav class="footer-links" aria-label="Site and legal">
      <a
        href="/roadmap"
        class:is-active={route === "roadmap"}
        on:click={(e) => onNavClick(e, "roadmap")}
      >Roadmap</a>
      <a href="/privacy.html">Privacy</a>
      <a href="/support.html">Support</a>
      <a href="/terms.html">Terms</a>
    </nav>
  </footer>
</div>
