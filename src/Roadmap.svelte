<script lang="ts">
  const columns = [
    {
      title: "Shipped in 2.3",
      subtitle: "The room follows your focus · 2.3.0 on the App Store",
      cards: [
        { title: "Sound that follows focus", body: "Optionally play your ambient mix while you focus, and pause it on breaks.", tag: "2.3" },
        { title: "Carry it over", body: "Optionally move unfinished todos to the next day instead of losing sight of them.", tag: "2.3" },
        { title: "Late nights, counted fairly", body: "A session that runs past midnight now counts toward both days in your focus history.", tag: "2.3" }
      ]
    },
    {
      title: "Shipped before",
      subtitle: "The native room, the cozy one, then focus on a card",
      cards: [
        { title: "Focus on a card", body: "Start a session from a board card and log the time to it, plus long breaks, auto-start, and renaming.", tag: "2.2" },
        { title: "Three painted rooms", body: "Oat Milk, Matcha, and Lavender Dusk, with a hand-painted window and a mug that empties as you work.", tag: "2.1" },
        { title: "Native SwiftUI foundation", body: "The complete Mac experience rebuilt for native layout, controls, persistence, and performance.", tag: "2.0" },
        { title: "Boards, focus & music", body: "Smooth card drag and drop, fourteen layered sounds, configurable sessions, and private local playback.", tag: "2.0" },
        { title: "Daily todos & insights", body: "A lighter daily list plus focus history that remains on your Mac.", tag: "2.0" }
      ]
    },
    {
      title: "Up next",
      subtitle: "The Apple chapter",
      cards: [
        { title: "Menu bar controls", body: "Keep the room, current track, and focus session available without opening the main window.", tag: "Exploring" },
        { title: "Desktop widgets", body: "A glanceable focus timer, current room, and the next item for the macOS desktop.", tag: "Planned" },
        { title: "iPhone companion", body: "Carry the timer, today list, and lightweight room controls into a native iPhone app.", tag: "Planned" },
        { title: "iPad room", body: "A touch-first layout that gives Boards and the listening room more space.", tag: "Planned" }
      ]
    },
    {
      title: "Later",
      subtitle: "Useful only when ready",
      cards: [
        { title: "Thoughtful iCloud sync", body: "Settings, boards, todos, and focus history across your Apple devices—with local-first behavior preserved.", tag: "Research" },
        { title: "Live Activity", body: "A restrained focus-session view for the Lock Screen and Dynamic Island.", tag: "Research" },
        { title: "Shortcuts actions", body: "Start a room, begin a timer, or capture a task from Shortcuts and automations.", tag: "Idea" },
        { title: "Shared room presets", body: "Export a favorite ambience mix without exposing personal work or account data.", tag: "Idea" }
      ]
    }
  ] as const;
</script>

<section class="roadmap" aria-label="Lofikofi product roadmap">
  <div class="roadmap-hero">
    <div>
      <p class="eyebrow">THE ROAD AHEAD</p>
      <h1>Native, and now<br/>a little cozier.</h1>
    </div>
    <p>Lofikofi 2.0 rebuilt the room as a native Mac app, 2.1 made it warmer and more hand-made, 2.2 connected your focus to your work, and 2.3 lets the room follow your rhythm. What follows will stay intentionally small, useful, and true to the local-first room.</p>
  </div>

  <div class="roadmap-board">
    {#each columns as column}
      <article class="roadmap-column">
        <header class="roadmap-column-header">
          <div class="roadmap-column-title"><i></i><h2>{column.title}</h2><span>{column.cards.length}</span></div>
          <p>{column.subtitle}</p>
        </header>
        <ul class="roadmap-cards">
          {#each column.cards as card}
            <li class="roadmap-card">
              <div class="roadmap-card-top"><h3>{card.title}</h3><b>{card.tag}</b></div>
              <p>{card.body}</p>
            </li>
          {/each}
        </ul>
      </article>
    {/each}
  </div>
</section>
