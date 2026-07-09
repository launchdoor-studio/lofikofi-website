<script lang="ts">
  import Kanban from "@lucide/svelte/icons/kanban";

  const iconProps = { size: 20, strokeWidth: 1.65, "aria-hidden": true as const };

  type RoadmapCard = {
    title: string;
    body?: string;
    tag?: string;
  };

  type RoadmapColumn = {
    id: "shipped" | "building" | "planned";
    title: string;
    subtitle: string;
    cards: RoadmapCard[];
  };

  // Static product board — mirrors the decided project roadmap.
  // Not interactive (no drag, no edit); display-only.
  const columns: RoadmapColumn[] = [
    {
      id: "shipped",
      title: "Shipped",
      subtitle: "Live on Mac",
      cards: [
        {
          title: "Ambient soundscapes",
          body: "14 layered scenes with per-layer volume and a remembered mix.",
          tag: "v1.0"
        },
        {
          title: "Focus timer",
          body: "Pomodoro and deep-work modes with glanceable session status.",
          tag: "v1.0"
        },
        {
          title: "Boards & micro-todos",
          body: "Drag-free kanban and a daily list that resets each morning.",
          tag: "v1.0"
        },
        {
          title: "Themes, fonts & tabs",
          body: "Eight palettes, system fonts, and tabs you can reorder or hide.",
          tag: "v1.1"
        },
        {
          title: "Local music library",
          body: "Play files from your Mac in a dedicated Music tab.",
          tag: "v1.2"
        },
        {
          title: "Mac App Store",
          body: "Native macOS app — one-time purchase, free updates.",
          tag: "Release"
        }
      ]
    },
    {
      id: "building",
      title: "Building",
      subtitle: "In progress · v1.3",
      cards: [
        {
          title: "Focus analytics",
          body: "Day, week, and month session history with a calm heatmap.",
          tag: "v1.3"
        },
        {
          title: "iCloud sync (Mac)",
          body: "CloudKit bridge for settings, boards, todos, and focus history.",
          tag: "v1.3"
        },
        {
          title: "Configurable timers",
          body: "Custom Pomodoro and deep-work lengths in Profile.",
          tag: "v1.3"
        },
        {
          title: "Responsive desktop",
          body: "Layouts that adapt across compact and wide Mac windows.",
          tag: "v1.3"
        },
        {
          title: "Profile & sync status",
          body: "Appearance, analytics, and iCloud status in one place.",
          tag: "v1.3"
        }
      ]
    },
    {
      id: "planned",
      title: "Planned",
      subtitle: "Next up",
      cards: [
        {
          title: "iPhone & iPad apps",
          body: "One adaptive Flutter app across Apple devices.",
          tag: "Apple"
        },
        {
          title: "Adaptive navigation",
          body: "Bottom nav on iPhone, sidebar on iPad, compact tabs on Mac.",
          tag: "Apple"
        },
        {
          title: "Cross-device iCloud",
          body: "Settings, boards, todos, and focus history on every device.",
          tag: "Sync"
        },
        {
          title: "Universal purchase",
          body: "One buy for Mac, iPhone, and iPad — free for existing owners.",
          tag: "Pricing"
        },
        {
          title: "Touch-first layouts",
          body: "Larger hit targets and no hover-only actions on mobile.",
          tag: "UX"
        }
      ]
    }
  ];
</script>

<section id="roadmap" class="roadmap" aria-label="Product roadmap">
  <div class="section-head">
    <p class="eyebrow">
      <Kanban {...iconProps} size={14} class="eyebrow-icon" />
      Roadmap
    </p>
    <h2>Where Lofikofi is headed.</h2>
    <p class="section-lead">
      A calm view of what is shipping, what is in progress, and what comes next —
      Apple-first, local-first, and intentionally small.
    </p>
  </div>

  <div class="roadmap-board" role="list" aria-label="Roadmap columns">
    {#each columns as col (col.id)}
      <div class="roadmap-col" data-status={col.id} role="listitem">
        <div class="roadmap-col-head">
          <div class="roadmap-col-title-row">
            <span class="roadmap-col-dot" aria-hidden="true"></span>
            <h3 class="roadmap-col-title">{col.title}</h3>
            <span class="roadmap-col-count">{col.cards.length}</span>
          </div>
          <p class="roadmap-col-sub">{col.subtitle}</p>
        </div>

        <ul class="roadmap-cards">
          {#each col.cards as card (card.title)}
            <li class="roadmap-card">
              <div class="roadmap-card-top">
                <h4 class="roadmap-card-title">{card.title}</h4>
                {#if card.tag}
                  <span class="roadmap-card-tag">{card.tag}</span>
                {/if}
              </div>
              {#if card.body}
                <p class="roadmap-card-body">{card.body}</p>
              {/if}
            </li>
          {/each}
        </ul>
      </div>
    {/each}
  </div>
</section>

<style>
  /* Section spacing is shared via global `.roadmap` in styles.css.
     Everything below is scoped to this component so it stays isolated. */

  .roadmap-board {
    margin-top: 2rem;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.1rem;
    align-items: start;
  }

  .roadmap-col {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    min-width: 0;
    padding: 0.85rem 0.85rem 0.95rem;
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: color-mix(in srgb, var(--surface) 42%, transparent);
    box-shadow: var(--shadow-soft);
  }

  .roadmap-col-head {
    padding: 0.15rem 0.2rem 0.35rem;
  }

  .roadmap-col-title-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .roadmap-col-dot {
    width: 0.55rem;
    height: 0.55rem;
    border-radius: 999px;
    flex-shrink: 0;
    background: var(--text-dim);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--text-dim) 18%, transparent);
  }

  .roadmap-col[data-status="shipped"] .roadmap-col-dot {
    background: #a3be8c;
    box-shadow: 0 0 0 3px color-mix(in srgb, #a3be8c 22%, transparent);
  }

  .roadmap-col[data-status="building"] .roadmap-col-dot {
    background: var(--accent);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 24%, transparent);
  }

  .roadmap-col[data-status="planned"] .roadmap-col-dot {
    background: #d08770;
    box-shadow: 0 0 0 3px color-mix(in srgb, #d08770 22%, transparent);
  }

  .roadmap-col-title {
    margin: 0;
    flex: 1;
    min-width: 0;
    font-family: var(--font-sans);
    font-size: 0.82rem;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--text-muted);
  }

  .roadmap-col-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.45rem;
    height: 1.35rem;
    padding: 0 0.4rem;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: color-mix(in srgb, var(--bg) 70%, transparent);
    color: var(--text-dim);
    font-size: 0.72rem;
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }

  .roadmap-col-sub {
    margin: 0.4rem 0 0 1.05rem;
    font-size: 0.8rem;
    font-weight: 600;
    color: var(--text-dim);
  }

  .roadmap-cards {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }

  .roadmap-card {
    padding: 0.8rem 0.85rem 0.85rem;
    border-radius: var(--radius-sm);
    border: 1px solid var(--border);
    background: var(--bg);
    box-shadow: 0 1px 0 color-mix(in srgb, var(--border) 55%, transparent);
    /* Static board: no grab cursor, no transform on hover */
    cursor: default;
    user-select: none;
    transition: border-color 160ms ease;
  }

  .roadmap-card:hover {
    border-color: color-mix(in srgb, var(--accent) 30%, var(--border));
  }

  .roadmap-card-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 0.55rem;
  }

  .roadmap-card-title {
    margin: 0;
    font-family: var(--font-sans);
    font-size: 0.92rem;
    font-weight: 700;
    line-height: 1.3;
    color: var(--text);
  }

  .roadmap-card-tag {
    flex-shrink: 0;
    padding: 0.12rem 0.45rem;
    border-radius: 999px;
    border: 1px solid color-mix(in srgb, var(--accent) 28%, var(--border));
    background: var(--accent-wash);
    color: var(--accent);
    font-size: 0.68rem;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    line-height: 1.4;
  }

  .roadmap-card-body {
    margin: 0.45rem 0 0;
    font-size: 0.84rem;
    line-height: 1.5;
    color: var(--text-muted);
  }

  @media (max-width: 960px) {
    .roadmap-board {
      grid-template-columns: 1fr;
      gap: 1rem;
    }
  }

  @media (max-width: 960px) and (min-width: 640px) {
    .roadmap-cards {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.55rem;
    }
  }
</style>
