// The FAQ shown on the home page. index.html carries the same questions as
// FAQPage structured data; regenerate it with `node scripts/sync-faq.mjs`
// after editing this file so search engines see what visitors see.

export const PRICE = "$4.99";

export type FaqItem = { q: string; a: string; link?: { label: string; href: string } };
export type FaqGroup = { id: string; label: string; blurb: string; items: FaqItem[] };

export const faqGroups: FaqGroup[] = [
  {
    id: "buying",
    label: "Buying",
    blurb: "Price, Macs, and updates",
    items: [
      { q: "How much does Lofikofi cost?", a: `${PRICE}, once, on the Mac App Store. There is no subscription, no in-app purchase, and no premium tier. Everything you see on this page is in the app.` },
      { q: "Do I have to pay for updates?", a: "No. Every update is free for people who own the app. 2.1, 2.2, 2.3, and 3.0 all arrived as free updates, and future versions will too." },
      { q: "Which Macs does it run on?", a: "Any Mac running macOS 14 Sonoma or later. It runs natively on both Apple silicon and Intel Macs." },
      { q: "Can I use it on more than one Mac?", a: "Yes. Like any Mac App Store app, one purchase installs on every Mac signed in with your Apple ID. Your boards, to-dos, and history stay on each Mac for now, because sync isn't built yet." },
      { q: "What if it isn't for me?", a: "Purchases go through Apple, so refunds do too. You can request one from Apple's Report a Problem page.", link: { label: "reportaproblem.apple.com", href: "https://reportaproblem.apple.com" } }
    ]
  },
  {
    id: "using",
    label: "Using it",
    blurb: "Sound, timer, and lists",
    items: [
      { q: "What sounds are included?", a: "Fourteen: rain (steady, calm, or with birds), thunder, wind, wind chimes, stream, forest, crickets, fireplace, café, city, keyboard, and train. Turn on as many as you like, set each one's volume, or start from a mix such as Rainy library or Night train. Each sound is part of the island too: clouds rain, the fire glows, and a friend sits down to type when the keyboard is on." },
      { q: "Can I play Spotify or Apple Music in it?", a: "No. Lofikofi plays audio files you already have on your Mac, in any format macOS can play. Nothing is streamed or uploaded. If you prefer a streaming service, play it alongside Lofikofi's ambient layers." },
      { q: "How does the focus timer work?", a: "Pick Pomodoro or Deep focus and set your own lengths: 1 to 180 minutes of focus and up to 60 minutes of break. You can add a long break after every four sessions and have the next session start by itself when a break ends. A cup empties as you focus and refills while you rest, and you get a notification when each part ends. ⌘Return starts or pauses a session and ⇧⌘Return ends it." },
      { q: "Can the sounds play only while I focus?", a: "Yes. Turn on \"Play sounds only while I focus\" in Settings › Focus. Your mix starts when a focus session starts and pauses on breaks, and you can still play it by hand whenever you like." },
      { q: "What happens to unfinished to-dos?", a: "By default the list starts fresh each day and older items stay on their own day. Turn on carry-over on the To-dos page, and unfinished items move to today instead, oldest first." },
      { q: "Will it replace my task manager?", a: "Probably not, and that's on purpose. Boards have three columns (Today, This week, and Later) for what's in front of you. You can start a focus session from any card, and the time you spend is added to it." }
    ]
  },
  {
    id: "data",
    label: "Your data",
    blurb: "Privacy and storage",
    items: [
      { q: "Do I need an account or an internet connection?", a: "Neither. Open the app and begin. Sounds, music, the timer, boards, to-dos, and history all work offline." },
      { q: "Where is my data kept?", a: "Only on your Mac, inside the app's own sandboxed folder, which Time Machine backs up like the rest of your files. The app has no analytics, tracking, or advertising code, and it never sends your work anywhere.", link: { label: "Read the privacy policy", href: "/privacy.html" } },
      { q: "Does it sync with iCloud?", a: "Not yet. Sync is on the roadmap. When it arrives, the app will still work fully offline, and your Mac will stay the source of truth." }
    ]
  },
  {
    id: "next",
    label: "Updates & help",
    blurb: "What's new and what's next",
    items: [
      { q: "What's new in 3.0?", a: "Lofikofi is now a tiny island, and every sound lives in it: click a cloud for rain, a tree for wind, or the fireplace to light it. Walls and distance change what you hear as you walk around, and the island follows the clock from day into night. It's a free update." },
      { q: "Will my to-dos and boards come with me to 3.0?", a: "Yes. The first time 3.0 opens, it brings over your to-dos, boards, focus history, sound mix, settings, and music shelf from 2.x. Nothing needs exporting." },
      { q: "Is there an iPhone or iPad version?", a: "Not yet. Desktop widgets come next, then native iPhone and iPad apps with their own widgets. The roadmap shows what's shipped, what's next, and what's later.", link: { label: "See the roadmap", href: "/roadmap" } },
      { q: "How do I report a bug or ask for a feature?", a: "Email hello@launchdoor.studio. It goes straight to the developer. For a bug, include your macOS version, the Lofikofi version, and the steps that cause it.", link: { label: "Write an email", href: "mailto:hello@launchdoor.studio?subject=Lofikofi" } }
    ]
  }
];
