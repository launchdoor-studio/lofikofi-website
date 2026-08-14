<script lang="ts">
  const columns = [
    {
      title: "In 2.0",
      subtitle: "Native Mac · in review",
      cards: [
        { title: "Native SwiftUI foundation", body: "The complete Mac experience rebuilt for native layout, controls, persistence, and performance.", tag: "In 2.0" },
        { title: "Hearth design system", body: "A warmer default room with Rainroom and After Hours as alternate palettes.", tag: "In 2.0" },
        { title: "Smooth Boards drag & drop", body: "Lift, reposition, and settle cards between Today, This week, and Later.", tag: "In 2.0" },
        { title: "Ambient, Focus & Music", body: "Fourteen layered sounds, configurable sessions, and private local audio playback.", tag: "In 2.0" },
        { title: "Daily todos & insights", body: "A lighter daily list plus focus history that remains on your Mac.", tag: "In 2.0" }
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
      <h1>Native next.<br/>More Apple after.</h1>
    </div>
    <p>Lofikofi 2.0 is with App Store review and lands in a few days. It establishes the native foundation; what follows will stay intentionally small, useful, and true to the local-first room.</p>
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
