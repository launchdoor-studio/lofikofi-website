<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import AppleLogo from "./AppleLogo.svelte";
  import Faq from "./Faq.svelte";
  import Roadmap from "./Roadmap.svelte";
  import { reveal, segmented } from "./motion";
  import { PRICE } from "./faq";
  import type { MomentName, Showcase } from "./island/showcase";

  const APP_STORE_URL = "https://apps.apple.com/app/id6778009453?mt=12";
  const HOME_TITLE = "Lofikofi — A cozy focus timer for Mac";
  const ROADMAP_TITLE = "Roadmap — Lofikofi";

  type Route = "home" | "roadmap";
  let route: Route = "home";

  /** The moments the demo window shows, in the order it plays them. */
  const moments: { id: MomentName; label: string }[] = [
    { id: "morning", label: "Morning" },
    { id: "rain", label: "Rain" },
    { id: "focus", label: "At the desk" },
    { id: "evening", label: "Evening" }
  ];
  const SECONDS_EACH = 9;

  const inside: [string, string][] = [
    ["Fourteen ambient sounds", "Rain in three styles, thunder, wind, chimes, crickets, forest, stream, café, fireplace, keyboard, city and train, each with its own volume. Every one of them has a place on the island."],
    ["Pomodoro and deep focus", "Choose your lengths, add long breaks, and let the sounds play only while you focus. You sit down at the desk, and a notification tells you when time is up."],
    ["Today’s to-dos", "A short list for the day. Unfinished items can carry over to tomorrow."],
    ["A small board", "Today, This week and Later. Focus on a card and the time is logged on it."],
    ["Your own music", "Put music files on the record player’s shelf. They stay where they are on your Mac."],
    ["Day and night", "The island follows your clock, with fireflies and a night train after dark."]
  ];

  let canvas: HTMLCanvasElement;
  let showcase: Showcase | undefined;
  let shown = false;
  let current: MomentName = "morning";
  /** The demo plays the day by itself until a moment is picked. */
  let playing = true;
  let cycle: number | undefined;
  /** The header frosts over once anything scrolls beneath it. */
  let scrolled = false;
  const onScroll = () => (scrolled = scrollY > 4);

  function show(name: MomentName) {
    current = name;
    showcase?.show(name);
  }

  function pick(name: MomentName) {
    playing = false;
    clearInterval(cycle);
    show(name);
  }

  function play() {
    clearInterval(cycle);
    if (!playing) return;
    cycle = window.setInterval(() => {
      const next = moments[(moments.findIndex((m) => m.id === current) + 1) % moments.length];
      show(next.id);
    }, SECONDS_EACH * 1000);
  }

  function pathToRoute(pathname: string): Route {
    return pathname.replace(/\/+$/, "") === "/roadmap" ? "roadmap" : "home";
  }

  function setRoute(next: Route, push = true) {
    route = next;
    document.title = next === "roadmap" ? ROADMAP_TITLE : HOME_TITLE;
    if (push) history.pushState({ route: next }, "", next === "roadmap" ? "/roadmap" : "/");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  const plainClick = (event: MouseEvent) => !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
  const motion = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  function follow(event: MouseEvent, next: Route) {
    if (!plainClick(event)) return;
    event.preventDefault();
    if (next === "home" && route === "home") window.scrollTo({ top: 0, behavior: motion() });
    else setRoute(next);
  }

  onMount(() => {
    route = pathToRoute(location.pathname);
    document.title = route === "roadmap" ? ROADMAP_TITLE : HOME_TITLE;
    const onPopState = () => setRoute(pathToRoute(location.pathname), false);
    addEventListener("popstate", onPopState);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) playing = false;
    import("./island/showcase")
      .then(({ createShowcase }) => {
        if (!canvas) return;
        showcase = createShowcase(canvas, { still });
        showcase.show(current);
        showcase.whenReady(() => (shown = true));
        play();
      })
      // Without WebGL the window keeps its sky colour and the page reads the same.
      .catch((error) => console.warn("The island could not be drawn", error));
    return () => {
      removeEventListener("popstate", onPopState);
      removeEventListener("scroll", onScroll);
    };
  });

  onDestroy(() => {
    clearInterval(cycle);
    showcase?.destroy();
  });
</script>

<header class="top wrap" class:scrolled>
  <a class="brand bar" href="/" on:click={(event) => follow(event, "home")}>
    <img src="/icon.png" alt="" width="28" height="28" />
    <span>Lofikofi</span>
  </a>
  <a class="get" href={APP_STORE_URL} target="_blank" rel="noopener">Get Lofikofi</a>
</header>

<main hidden={route !== "home"}>
  <section class="hero wrap" aria-labelledby="hero-title">
    <div class="hero-words">
      <h1 class="rise" style="--i: 0" id="hero-title">Make room for what matters today.</h1>
      <p class="rise" style="--i: 1">Lofikofi is a focus timer for your Mac, set on a tiny island. Every sound you play has a place on it: rain falls from the clouds, the fire crackles on the patio, and a train crosses in the distance.</p>
      <div class="buy rise" style="--i: 2">
        <a class="store" href={APP_STORE_URL} target="_blank" rel="noopener"><AppleLogo size={17} /> Download on the Mac App Store</a>
        <span>{PRICE}, once. For macOS 14 and later.</span>
      </div>
    </div>

    <figure class="demo panel rise" style="--i: 3">
      <div class="window">
        <span class="lights" aria-hidden="true"><i></i><i></i><i></i></span>
        <canvas class:shown bind:this={canvas} aria-label="The island from the app, shown live: a café, a patio fireplace, a stream and clouds."></canvas>
      </div>
      <figcaption>
        <div class="tabs bar" role="group" aria-label="Time on the island" use:segmented data-playing={playing} style={`--cycle: ${SECONDS_EACH}s`}>
          {#each moments as moment}
            <button type="button" aria-pressed={current === moment.id} on:click={() => pick(moment.id)}>{moment.label}</button>
          {/each}
        </div>
        <span>Drawn live, by the same code as the app.</span>
      </figcaption>
    </figure>
  </section>

  <section class="contents wrap" aria-labelledby="contents-title">
    <h2 id="contents-title" use:reveal>What’s in the app</h2>
    <dl class="panel" use:reveal>
      {#each inside as [name, detail], index}
        <div style={`--i: ${index}`}><dt>{name}</dt><dd>{detail}</dd></div>
      {/each}
    </dl>
  </section>

  <section class="local wrap" aria-labelledby="local-title">
    <div class="panel" use:reveal>
      <h2 id="local-title">It all stays on your Mac.</h2>
      <p>No account and no sign-in. Your lists, your focus time and your own music live on your Mac, and everything works offline. The app has no analytics or tracking.</p>
    </div>
    <div class="panel price night" use:reveal style="--delay: 120ms">
      <h2>{PRICE}, once.</h2>
      <p>No subscription and no in-app purchases. Every update is free, this one included.</p>
      <a class="store" href={APP_STORE_URL} target="_blank" rel="noopener"><AppleLogo size={17} /> Download on the Mac App Store</a>
    </div>
  </section>

  <Faq />
</main>

{#if route === "roadmap"}
  <main class="roadmap-page">
    <Roadmap />
  </main>
{/if}

<footer class="wrap">
  <span>© 2026 Lofikofi. Made for one thing at a time.</span>
  <nav aria-label="Footer">
    <a href="/roadmap" on:click={(event) => follow(event, "roadmap")}>Roadmap</a>
    <a href="/privacy.html">Privacy</a>
    <a href="/support.html">Support</a>
    <a href="/terms.html">Terms</a>
  </nav>
</footer>
