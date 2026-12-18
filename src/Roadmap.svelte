<script lang="ts">
  const columns = [
    {
      title: "Shipped in 3.0",
      subtitle: "The room becomes an island",
      cards: [
        { title: "A tiny island", body: "Your sounds, timer, to-dos, and board, set on a small world with a café, a patio fire, and a stream.", tag: "3.0" },
        { title: "Every sound has a place", body: "Click a cloud for rain or a tree for wind. Walls muffle what's outside and distance softens what's far away.", tag: "3.0" },
        { title: "Day and night", body: "The island follows the clock, with fireflies after dark, or stays the way you like it.", tag: "3.0" },
        { title: "Everything comes with you", body: "To-dos, boards, focus history, your sound mix, and your music shelf move over from 2.x on first launch.", tag: "3.0" }
      ]
    },
    {
      title: "Shipped before",
      subtitle: "The native room, the cozy one, focus on a card, then a room that follows your rhythm",
      cards: [
        { title: "Sound that follows focus", body: "Play your ambient mix only while you focus, carry unfinished to-dos over, and count late sessions on both days.", tag: "2.3" },
        { title: "Focus on a card", body: "Start a session from a board card and log the time to it, plus long breaks, auto-start, and renaming.", tag: "2.2" },
        { title: "Three painted rooms", body: "Oat Milk, Matcha, and Lavender Dusk, with a hand-painted window and a mug that empties as you work.", tag: "2.1" },
        { title: "Native SwiftUI foundation", body: "The complete Mac experience rebuilt for native layout, controls, persistence, and performance.", tag: "2.0" },
        { title: "Boards, focus & music", body: "Smooth card drag and drop, fourteen layered sounds, configurable sessions, and private local playback.", tag: "2.0" },
        { title: "Daily todos & insights", body: "A lighter daily list plus focus history that remains on your Mac.", tag: "2.0" }
      ]
    },
    {
      title: "Up next",
      subtitle: "Widgets, then the Apple chapter",
      cards: [
        { title: "Desktop widgets", body: "A glanceable focus timer, your sound mix, and the next thing on your list, right on the macOS desktop.", tag: "Next" },
        { title: "iPhone app", body: "Carry the timer, today list, and room controls into a native iPhone app.", tag: "Planned" },
        { title: "iPad room", body: "A touch-first layout that gives Boards and the listening room more space.", tag: "Planned" },
        { title: "iPhone & iPad widgets", body: "Your focus session and today list on the Home Screen.", tag: "Planned" }
      ]
    },
    {
      title: "Later",
      subtitle: "Useful only when ready",
      cards: [
        { title: "Thoughtful iCloud sync", body: "Settings, boards, todos, and focus history across your Apple devices, with local-first behavior preserved.", tag: "Research" },
        { title: "Deeper focus insights", body: "A closer look at your focus history over weeks and months, still computed on your device.", tag: "Research" },
        { title: "One purchase, every device", body: "Exploring universal purchase so the Mac, iPhone, and iPad apps come together.", tag: "Exploring" }
      ]
    }
  ] as const;
</script>

<section class="roadmap" aria-labelledby="roadmap-title">
  <div class="wrap">
    <div class="roadmap-head panel">
      <h1 id="roadmap-title">A room, and now a whole island.</h1>
      <p>Lofikofi 2.0 rebuilt the room as a native Mac app, 2.1 made it warmer, 2.2 connected your focus to your work, 2.3 let the room follow your rhythm, and 3.0 turned it into a tiny island where every sound has a place. What comes next stays small, useful, and local-first.</p>
    </div>

    <div class="roadmap-board">
      {#each columns as column}
        <article class="roadmap-column bar">
          <header>
            <h2>{column.title}</h2>
            <p>{column.subtitle}</p>
          </header>
          <ul>
            {#each column.cards as card}
              <li>
                <h3>{card.title} <span>{card.tag}</span></h3>
                <p>{card.body}</p>
              </li>
            {/each}
          </ul>
        </article>
      {/each}
    </div>
  </div>
</section>
