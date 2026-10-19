<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { fade } from "svelte/transition";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
  import AudioLines from "@lucide/svelte/icons/audio-lines";
  import Check from "@lucide/svelte/icons/check";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Clock3 from "@lucide/svelte/icons/clock-3";
  import Cloud from "@lucide/svelte/icons/cloud";
  import Columns3 from "@lucide/svelte/icons/columns-3";
  import Download from "@lucide/svelte/icons/download";
  import Flame from "@lucide/svelte/icons/flame";
  import Heart from "@lucide/svelte/icons/heart";
  import Layers3 from "@lucide/svelte/icons/layers-3";
  import Menu from "@lucide/svelte/icons/menu";
  import Music from "@lucide/svelte/icons/music";
  import PanelLeft from "@lucide/svelte/icons/panel-left";
  import Play from "@lucide/svelte/icons/play";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import Smartphone from "@lucide/svelte/icons/smartphone";
  import Sparkles from "@lucide/svelte/icons/sparkles";
  import SquareCheck from "@lucide/svelte/icons/square-check";
  import Timer from "@lucide/svelte/icons/timer";
  import WifiOff from "@lucide/svelte/icons/wifi-off";
  import X from "@lucide/svelte/icons/x";
  import AppleLogo from "./AppleLogo.svelte";
  import Roadmap from "./Roadmap.svelte";

  const APP_STORE_URL = "https://apps.apple.com/app/lofikofi-focus-timer/id6778009453?mt=12";
  const PRICE = "$4.99";
  const iconProps = { size: 18, strokeWidth: 1.7, "aria-hidden": true as const };

  type Route = "home" | "roadmap";
  let route: Route = "home";
  let menuOpen = false;
  let activePreview = 0;
  let observer: IntersectionObserver | undefined;

  function observeReveals() {
    requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>(".reveal:not([data-observed])").forEach((element) => {
        element.dataset.observed = "true";
        if (observer) observer.observe(element);
        else element.classList.add("is-visible");
      });
    });
  }

  const previews = [
    { label: "Ambient", image: "/site/01-ambient.webp", eyebrow: "The listening room", title: "Mix your atmosphere", caption: "Layer 14 familiar sounds until the room feels right." },
    { label: "Boards", image: "/site/03-boards.webp", eyebrow: "The small board", title: "Keep the work in view", caption: "Drag cards between Today, This week, and Later." },
    { label: "Focus", image: "/site/02-focus.webp", eyebrow: "Deep listening", title: "One thing at a time", caption: "Choose Pomodoro or settle into a longer deep-focus session." },
    { label: "To-dos", image: "/site/04-todos.webp", eyebrow: "The daily list", title: "A shorter list", caption: "Keep today visible, then begin fresh tomorrow." },
    { label: "Music", image: "/site/05-music.webp", eyebrow: "Your record shelf", title: "Music, kept close", caption: "Play local files without uploads, accounts, or another window." }
  ] as const;

  const featureCards = [
    { title: "Native where it matters", body: "Rebuilt in SwiftUI for a fast, familiar Mac experience—from the sidebar to keyboard commands.", icon: PanelLeft },
    { title: "Private by default", body: "Your music, boards, todos, and focus history stay on your Mac. No account required.", icon: ShieldCheck },
    { title: "Fourteen sound layers", body: "Rain, café, fireplace, forest, train, keyboard, thunder, crickets, and more—mixed your way.", icon: Layers3 },
    { title: "A timer that stays quiet", body: "Pomodoro and deep-focus modes with configurable work and break lengths.", icon: Timer },
    { title: "Boards that move with you", body: "Drag and drop cards between simple horizons with smooth, native motion.", icon: Columns3 },
    { title: "Your own soundtrack", body: "Add audio from your Mac and keep it close without another service or subscription.", icon: Music }
  ] as const;

  const faqs = [
    { q: "Is Lofikofi 2.0 out?", a: "Yes. 2.0 is live on the Mac App Store, and the current version is 2.0.1. If you already own Lofikofi, it was a free update." },
    { q: "What is coming in 2.1?", a: "A cozier room. Hearth, Rainroom, and After Hours become Oat Milk, Matcha, and Lavender Dusk, the listening room gets a hand-painted window, the focus timer becomes a painted cup that empties as you work, and the app gets a new icon. It will be a free update." },
    { q: "What changed in 2.0?", a: "Almost everything under the surface. Lofikofi has been rebuilt as a native SwiftUI app with a new Hearth design, a proper macOS sidebar, smoother Boards drag and drop, and refined focus controls. The screens on this page are from that build." },
    { q: "Does it work offline?", a: "Yes. Lofikofi is local-first. Ambient layers, your local music, timers, boards, todos, settings, and focus history work without an account or internet connection." },
    { q: "Can I play my own music?", a: "Yes. Add audio files directly from your Mac. They remain local and are never uploaded to a Lofikofi server." },
    { q: "Is this a subscription?", a: `No. Lofikofi is a ${PRICE} one-time purchase on the Mac App Store, and updates are included. Hearth is the default room today, joined by Rainroom and After Hours, each with light and dark appearances.` },
    { q: "Are iPhone, iPad, and widgets coming?", a: "They are the next chapter. The native Apple foundation makes iPhone, iPad, widgets, and cross-device experiences possible without compromising the Mac app today." }
  ] as const;

  function pathToRoute(pathname: string): Route {
    return pathname.replace(/\/+$/, "") === "/roadmap" ? "roadmap" : "home";
  }

  function setRoute(next: Route, replace = false) {
    route = next;
    menuOpen = false;
    document.title = next === "roadmap" ? "Roadmap — Lofikofi" : "Lofikofi 2.0 — A calm focus room for Mac";
    const path = next === "roadmap" ? "/roadmap" : "/";
    if (replace) history.replaceState({ route: next }, "", path);
    else history.pushState({ route: next }, "", path);
    window.scrollTo({ top: 0, behavior: "auto" });
    observeReveals();
  }

  function handleRouteLink(event: MouseEvent, next: Route) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    setRoute(next);
  }

  function scrollHome(event: MouseEvent, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    menuOpen = false;
    if (route !== "home") {
      route = "home";
      history.pushState({ route: "home" }, "", `/#${id}`);
      observeReveals();
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }));
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  }

  onMount(() => {
    route = pathToRoute(location.pathname);
    document.title = route === "roadmap" ? "Roadmap — Lofikofi" : "Lofikofi 2.0 — A calm focus room for Mac";
    const onPopState = () => {
      route = pathToRoute(location.pathname);
      menuOpen = false;
      observeReveals();
    };
    window.addEventListener("popstate", onPopState);
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.isIntersecting) entry.target.classList.add("is-visible");
      }, { threshold: 0.12 });
    }
    observeReveals();
    return () => window.removeEventListener("popstate", onPopState);
  });

  onDestroy(() => observer?.disconnect());
</script>

<svelte:head>
  <meta name="theme-color" content="#201c19" />
</svelte:head>

<div class="site-shell">
  <header class="site-header">
    <a class="brand" href="/" aria-label="Lofikofi home" on:click={(event) => handleRouteLink(event, "home")}>
      <img src="/logo-rounded-website.png" alt="" width="38" height="38" />
      <span>Lofikofi</span>
      <small>2.0</small>
    </a>

    <nav class:open={menuOpen} aria-label="Main navigation">
      <a href="/#experience" on:click={(event) => scrollHome(event, "experience")}>Experience</a>
      <a class:active={route === "roadmap"} href="/roadmap" on:click={(event) => handleRouteLink(event, "roadmap")}>Roadmap</a>
      <a class="mobile-store" href={APP_STORE_URL} target="_blank" rel="noopener">Get the app <ArrowUpRight {...iconProps} /></a>
    </nav>

    <div class="header-actions">
      <span class="native-pill"><Flame {...iconProps} size={14} /> 2.1 is brewing</span>
      <a class="button button-small button-accent" href={APP_STORE_URL} target="_blank" rel="noopener">
        Get the app <ArrowUpRight {...iconProps} size={15} />
      </a>
      <button class="menu-button" type="button" aria-label="Toggle menu" aria-expanded={menuOpen} on:click={() => menuOpen = !menuOpen}>
        {#if menuOpen}<X {...iconProps} />{:else}<Menu {...iconProps} />{/if}
      </button>
    </div>
  </header>

  {#if route === "home"}
    <main>
      <section class="hero section-dark">
        <div class="ambient-orbit ambient-orbit-one" aria-hidden="true"></div>
        <div class="ambient-orbit ambient-orbit-two" aria-hidden="true"></div>
        <div class="section-inner hero-grid">
          <div class="hero-copy">
            <div class="release-chip"><Sparkles {...iconProps} size={15} /> Lofikofi 2.0 · on the Mac App Store</div>
            <h1>Make room for <em>what matters today.</em></h1>
            <p class="hero-lead">Your ambience, music, focus timer, boards, and daily list in one warm Mac workspace—rebuilt natively for 2.0.</p>
            <div class="hero-actions">
              <a class="button button-accent button-large" href={APP_STORE_URL} target="_blank" rel="noopener">
                <AppleLogo size={21} /> Download for Mac
              </a>
              <a class="button button-quiet button-large" href="#film" on:click={(event) => scrollHome(event, "film")}>
                <Play {...iconProps} size={17} /> Watch the film
              </a>
            </div>
            <p class="hero-note">Lofikofi 2.0 is on the Mac App Store now. Buy once, and the cozier 2.1 arrives as a free update.</p>
            <div class="hero-trust">
              <span><Check {...iconProps} size={14} /> {PRICE} once</span>
              <span><Check {...iconProps} size={14} /> Free updates</span>
              <span><Check {...iconProps} size={14} /> Works offline</span>
            </div>
          </div>

          <div class="hero-visual" aria-label="Lofikofi Ambient screen">
            <div class="hero-halo"></div>
            <div class="app-frame">
              <img src="/site/01-ambient.webp" alt="Lofikofi native Ambient screen in the Hearth theme" width="1920" height="1200" />
            </div>
            <div class="float-card float-card-focus"><Clock3 {...iconProps} /><span><small>Focus ready</small><strong>25:00</strong></span></div>
            <div class="float-card float-card-room"><AudioLines {...iconProps} /><span><small>Room playing</small><strong>Rain · Café · Fire</strong></span></div>
          </div>
        </div>
        <div class="hero-marquee" aria-hidden="true">
          <span>AMBIENT</span><i></i><span>BOARDS</span><i></i><span>FOCUS</span><i></i><span>TO-DOS</span><i></i><span>MUSIC</span>
        </div>
      </section>

      <section class="opening-statement section-paper">
        <div class="section-inner statement-grid reveal">
          <p class="section-number">THE ROOM</p>
          <h2>Your attention shouldn’t have to commute between apps.</h2>
          <div class="statement-copy">
            <p>Starting focused work should not mean assembling a workspace every time. Lofikofi keeps the few things that help you begin—and leaves everything else out.</p>
            <div class="statement-tags"><span>Sound</span><span>Time</span><span>The next thing</span></div>
          </div>
        </div>
      </section>

      <section id="experience" class="experience section-dark">
        <div class="section-inner">
          <div class="section-heading reveal">
            <div><p class="eyebrow">FIVE SURFACES, ONE ROOM</p><h2>Everything close.<br/>Nothing crowded.</h2></div>
            <p>Built around a real macOS sidebar, with Hearth as the default room. Choose a surface to preview the native 2.0 experience.</p>
          </div>

          <div class="preview-tabs" role="tablist" aria-label="Lofikofi screens">
            {#each previews as preview, index}
              <button type="button" role="tab" aria-selected={activePreview === index} class:active={activePreview === index} on:click={() => activePreview = index}>
                <span>0{index + 1}</span>{preview.label}
              </button>
            {/each}
          </div>

          <div class="product-preview reveal">
            <div class="preview-copy">
              <p>{previews[activePreview].eyebrow}</p>
              <h3>{previews[activePreview].title}</h3>
              <span>{previews[activePreview].caption}</span>
            </div>
            <div class="preview-screen">
              {#key activePreview}
                <img in:fade={{ duration: 220 }} src={previews[activePreview].image} alt={`Lofikofi ${previews[activePreview].label} screen`} width="1920" height="1200" />
              {/key}
            </div>
          </div>
        </div>
      </section>

      <section id="features" class="feature-story section-paper">
        <div class="section-inner">
          <div class="story-row reveal">
            <div class="story-copy">
              <p class="eyebrow">MOVE THE WORK</p>
              <h2>Plans that move as smoothly as you do.</h2>
              <p>Boards stay intentionally small: Today, This week, and Later. Lift a card, watch the destination open, and drop it exactly where it belongs.</p>
              <ul class="check-list"><li><Check {...iconProps} /> Native drag-and-drop motion</li><li><Check {...iconProps} /> Clear insertion positions</li><li><Check {...iconProps} /> No project-management overhead</li></ul>
            </div>
            <div class="story-media"><img src="/site/03-boards.webp" alt="Cards moving between columns in Lofikofi Boards" width="1920" height="1200" loading="lazy" /></div>
          </div>

          <div class="story-row story-row-reverse reveal">
            <div class="story-copy">
              <p class="eyebrow">PROTECT THE MOMENT</p>
              <h2>A timer that knows when to be quiet.</h2>
              <p>Start a familiar Pomodoro or choose a longer deep-focus session. The clock stays glanceable, the controls stay calm, and the rest of the room stays within reach.</p>
              <ul class="check-list"><li><Check {...iconProps} /> Configurable work and break lengths</li><li><Check {...iconProps} /> Pomodoro and deep focus</li><li><Check {...iconProps} /> Local focus history</li></ul>
            </div>
            <div class="story-media"><img src="/site/02-focus.webp" alt="Lofikofi Pomodoro focus timer" width="1920" height="1200" loading="lazy" /></div>
          </div>

          <div class="feature-grid reveal">
            {#each featureCards as feature}
              {@const FeatureIcon = feature.icon}
              <article class="feature-card">
                <span class="feature-icon"><FeatureIcon {...iconProps} size={22} /></span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            {/each}
          </div>
        </div>
      </section>

      <section id="film" class="film-section section-copper">
        <div class="section-inner film-grid reveal">
          <div class="film-copy">
            <p class="eyebrow">SEE THE DIFFERENCE</p>
            <h2>From scattered<br/>to settled.</h2>
            <p>Thirty-three seconds. Five surfaces. One calmer way to begin the work.</p>
            <div class="film-audio"><AudioLines {...iconProps} /><span><small>Sound on</small><strong>Original “Focus Garden” soundtrack</strong></span></div>
          </div>
          <div class="film-player">
            <video controls playsinline preload="metadata" poster="/site/lofikofi-2-poster.jpg">
              <source src="/site/lofikofi-2-launch.mp4" type="video/mp4" />
              Your browser does not support embedded video.
            </video>
          </div>
        </div>
      </section>

      <section class="privacy-section section-dark">
        <div class="section-inner privacy-grid reveal">
          <div class="privacy-copy"><p class="eyebrow">YOUR ROOM, YOUR DATA</p><h2>Local-first is not a setting.<br/>It is the architecture.</h2></div>
          <div class="privacy-points">
            <article><WifiOff {...iconProps} size={23} /><h3>Offline-ready</h3><p>The room keeps working when the network does not.</p></article>
            <article><ShieldCheck {...iconProps} size={23} /><h3>No account</h3><p>Open the app and begin. No login ritual or profile required.</p></article>
            <article><Cloud {...iconProps} size={23} /><h3>No uploads</h3><p>Your music and daily work remain on your Mac.</p></article>
          </div>
        </div>
      </section>

      <section class="themes section-paper">
        <div class="section-inner reveal">
          <div class="section-heading section-heading-dark">
            <div><p class="eyebrow">CHOOSE THE WEATHER</p><h2>Hearth by default.<br/>Two other rooms when you need them.</h2></div>
            <p>Every room has a light and dark appearance, with native system, rounded, serif, and mono type choices. In 2.1 they become Oat Milk, Matcha, and Lavender Dusk.</p>
          </div>
          <div class="theme-grid">
            <article class="theme-card theme-hearth"><div class="theme-window"><i></i><i></i><i></i><span></span></div><p>Default</p><h3>Hearth</h3><small>Ochre, walnut & paper</small></article>
            <article class="theme-card theme-rain"><div class="theme-window"><i></i><i></i><i></i><span></span></div><p>Room two</p><h3>Rainroom</h3><small>Moss, slate & mist</small></article>
            <article class="theme-card theme-hours"><div class="theme-window"><i></i><i></i><i></i><span></span></div><p>Room three</p><h3>After Hours</h3><small>Plum, ink & neon</small></article>
          </div>
        </div>
      </section>

      <section class="future section-dark">
        <div class="section-inner future-grid reveal">
          <div><p class="eyebrow">NATIVE FIRST. MORE APPLE NEXT.</p><h2>The Mac app is the foundation, not the finish line.</h2></div>
          <div class="future-items"><span><Smartphone {...iconProps} /> iPhone & iPad</span><span><Sparkles {...iconProps} /> Widgets</span><span><Cloud {...iconProps} /> Thoughtful sync</span></div>
          <a class="text-link" href="/roadmap" on:click={(event) => handleRouteLink(event, "roadmap")}>See the roadmap <ArrowRight {...iconProps} /></a>
        </div>
      </section>

      <section class="faq section-paper">
        <div class="section-inner faq-grid reveal">
          <div class="faq-heading"><p class="eyebrow">A FEW USEFUL ANSWERS</p><h2>Before you enter the room.</h2><p>Everything essential about Lofikofi 2.0 and where it is headed.</p></div>
          <div class="faq-list">
            {#each faqs as item}
              <details><summary>{item.q}<ChevronDown {...iconProps} /></summary><p>{item.a}</p></details>
            {/each}
          </div>
        </div>
      </section>

      <section class="final-cta section-copper">
        <div class="section-inner final-inner reveal">
          <img src="/logo-rounded-website.png" alt="" width="72" height="72" />
          <p class="eyebrow">LOFIKOFI 2.0 · ON THE MAC APP STORE</p>
          <h2>One calm session can change the shape of a day.</h2>
          <p>Make room for yours.</p>
          <a class="button button-dark button-large" href={APP_STORE_URL} target="_blank" rel="noopener"><AppleLogo size={22} /> Get Lofikofi · {PRICE}</a>
          <small>One-time purchase · No subscription · Free updates</small>
        </div>
      </section>
    </main>
  {:else}
    <main class="roadmap-page section-dark" in:fade={{ duration: 220 }}>
      <div class="section-inner"><Roadmap /></div>
      <section class="roadmap-cta section-copper">
        <div class="section-inner final-inner">
          <p class="eyebrow">THE ROOM IS OPEN</p>
          <h2>Get Lofikofi now. 2.1 arrives free.</h2>
          <a class="button button-dark button-large" href={APP_STORE_URL} target="_blank" rel="noopener"><AppleLogo size={22} /> Get Lofikofi · {PRICE}</a>
        </div>
      </section>
    </main>
  {/if}

  <footer>
    <div class="footer-main">
      <div class="footer-brand"><img src="/logo-rounded-website.png" alt="" width="42" height="42" /><div><strong>Lofikofi</strong><span>A calm focus room for Mac.</span></div></div>
      <div class="footer-note"><Heart {...iconProps} size={14} /> Designed for one thing at a time.</div>
      <nav aria-label="Footer"><a href="/roadmap" on:click={(event) => handleRouteLink(event, "roadmap")}>Roadmap</a><a href="/privacy.html">Privacy</a><a href="/support.html">Support</a><a href="/terms.html">Terms</a></nav>
    </div>
    <div class="footer-bottom"><span>© 2026 Lofikofi</span><span>Native macOS · 2.0.1</span></div>
  </footer>
</div>
