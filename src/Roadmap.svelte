<script lang="ts">
  const columns = [
    {
      title: "Shipped",
      subtitle: "Native Mac · 2.0.1 on the App Store",
      cards: [
        { title: "Native SwiftUI foundation", body: "The complete Mac experience rebuilt for native layout, controls, persistence, and performance.", tag: "2.0" },
        { title: "Three rooms, light and dark", body: "Alternate palettes for the room, each with a light and a dark appearance.", tag: "2.0" },
        { title: "Smooth Boards drag & drop", body: "Lift, reposition, and settle cards between Today, This week, and Later.", tag: "2.0" },
        { title: "Ambient, Focus & Music", body: "Fourteen layered sounds, configurable sessions, and private local audio playback.", tag: "2.0" },
        { title: "Daily todos & insights", body: "A lighter daily list plus focus history that remains on your Mac.", tag: "2.0" }
      ]
    },
    {
      title: "In 2.1",
      subtitle: "The cozy room · in App Review",
      cards: [
        { title: "Three new rooms", body: "Oat Milk, Matcha, and Lavender Dusk: flat pastel palettes, each with a day and a night look.", tag: "In review" },
        { title: "A painted listening room", body: "A hand-painted window above your mix, with each sound painted in as it plays.", tag: "In review" },
        { title: "One cup at a time", body: "A painted mug for the focus timer that empties as you work and refills on your break.", tag: "In review" },
        { title: "A new face", body: "A sleepy mug in headphones becomes the Lofikofi icon.", tag: "In review" }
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
      <h1>Native now.<br/>Cozier next.</h1>
    </div>
    <p>Lofikofi 2.0 is on the Mac App Store, rebuilt as a native Mac app. 2.1 makes the room warmer and more hand-made; what follows will stay intentionally small, useful, and true to the local-first room.</p>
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
