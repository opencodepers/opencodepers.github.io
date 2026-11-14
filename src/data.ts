// Every string, link and piece of seed data for the site lives here.
// Start editing from the top: SITE, then the page sections below it.

export const SITE = {
  name: 'opencodepers',
  tagline: 'Building for the browser',
  location: 'England',
  github: 'https://github.com/opencodepers',
  discord: 'https://discord.gg/NEsBVN2F4',
  cudic: 'https://cudic.vercel.app',
  devto: 'https://dev.to/opencodepers',
  socials: [
    { label: 'GitHub', href: 'https://github.com/opencodepers' },
    { label: 'Cudic', href: 'https://cudic.vercel.app' },
    { label: 'Discord', href: 'https://discord.gg/NEsBVN2F4' },
    { label: 'dev.to', href: 'https://dev.to/opencodepers' },
  ],
}

/** Main navigation. The first four sit in the header; the menu shows all of them. */
export const NAV = [
  { label: 'About', to: '/studio' },
  { label: 'Craft', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'Contact', to: '/contact' },
]
export const MENU = [
  { label: 'Home', to: '/' },
  { label: 'Work', to: '/work' },
  { label: 'Craft', to: '/services' },
  { label: 'About', to: '/studio' },
  { label: 'Say hello', to: '/contact' },
]

/*
  Screenshots and renders. Every image on the site goes through this one
  constant: swap `src` for your own file in public/images/ (or any URL) and
  update `alt`. The cudic* and ironstorm entries are screenshots of the live
  projects; the `holo*` entries are the iridescent chrome objects used for
  projects without a live surface.
*/
export const IMAGES = {
  cudicHome: { src: '/images/cudic-cover.png', alt: 'The Cudic home page: a lime CUDIC wordmark on black above the line “Write a game. Send a link.”' },
  cudicStudio: { src: '/images/cudic-studio.png', alt: 'Cudic Studio: a file tree, a tabbed code editor and a starter-template picker in a VS Code-style workbench' },
  cudicGames: { src: '/images/cudic-games.png', alt: 'The Cudic game gallery with community games, play counts and fork buttons' },
  ironstorm: { src: '/images/ironstorm-cover.png', alt: 'The IronStorm landing page: a green tank arena menu with warzone selection' },
  holoKnot: { src: '/images/holo/knot.webp', alt: '' },
  holoSphere: { src: '/images/holo/sphere.webp', alt: '' },
  holoCloud: { src: '/images/holo/cloud.webp', alt: '' },
  holoScissors: { src: '/images/holo/scissors.webp', alt: '' },
  holoStar: { src: '/images/holo/star.webp', alt: '' },
  holoPrism: { src: '/images/holo/prism.webp', alt: '' },
} as const satisfies Record<string, { src: string; alt: string }>
export type ImageKey = keyof typeof IMAGES

export const HOME = {
  stats: [
    { value: 4, label: ['Projects', 'public'] },
    { value: 14, label: ['Games in', 'the gallery'] },
    { value: 4, label: ['Warzones', 'online'] },
  ],
  captionTop: 'Developer in England. Everything opens in a tab.',
  captionBottom: 'Cudic, IronStorm and the tools that grow around them.',
  headline: ['Build', 'for the', 'browser'],
  reachOut: 'Say hi',
  cudic: {
    eyebrow: 'Flagship — worked on every day',
    title: ['A studio', 'in a tab'],
    body: 'Cudic is a browser workbench for making small games and sites: a file tree, a Monaco editor, a live preview and a console side by side. Save it and the game gets a page, a cover and a comment thread anyone can open.',
    points: ['VS Code workbench with live preview', 'One-click publish to the gallery', 'Remix anything, credit stays', 'Chat lobbies and realtime servers', 'Theme packs, docs and a cookbook'],
    live: 'Open Cudic',
    case: 'Read the case study',
  },
  manifestoTitle: ['Browsers', 'are the', 'platform'],
  manifesto:
    'No installers, no toolchains, no accounts before the first idea. Every project I keep coming back to starts with a tab and a link you can send someone. That is the whole reason Cudic, IronStorm and the tools around them exist.',
  approachTitle: ['How I', 'build'],
  workTitle: ['Selected', 'work'],
  stackLabel: 'Built with',
  discordTitle: ['The Cudic', 'Discord'],
  discordBody:
    'A small server where I post what changed and read what should change next. Feature ideas, bugs, screenshots of what you made — all of it lands here, and I work on the project every day.',
  cta: { title: ['Make something', 'in a tab'], body: 'Try Cudic in the browser, or send me the thing you want to build next. I read everything in the Discord.', action: 'Say hello' },
}

export const STACK = ['HTML', 'CSS', 'JavaScript', 'Node', 'Supabase', 'PostgreSQL', 'WebSockets', 'Vite', 'React', 'Monaco', 'Yjs', 'Rust', 'OpenGL']

export type Service = {
  slug: string
  title: string
  short: string
  art: HoloKind
  intro: string
  deliverables: string[]
}
export type HoloKind = 'knot' | 'sphere' | 'cloud' | 'scissors' | 'star' | 'prism'

export const CAPABILITIES: Service[] = [
  {
    slug: 'browser-software',
    title: 'Browser software',
    short: 'Apps that open in a tab',
    art: 'cloud',
    intro: 'No installer between someone and the thing they came for. Plain HTML, CSS and JavaScript where a framework would only get in the way, with a server that does the boring parts properly.',
    deliverables: ['Static front ends with no build step', 'One Node HTTP server, no Express', 'Auth, database and storage', 'Deployed on Vercel, Render and Pages'],
  },
  {
    slug: 'game-tooling',
    title: 'Game tooling',
    short: 'Editors, shells and live previews',
    art: 'prism',
    intro: 'The workbench around the work: file trees, tabs, a preview that updates as you type and a console in the same window. Built on Monaco and shipped as a real application, not a demo.',
    deliverables: ['A VS Code-style workbench', 'Live preview and console', 'Publish, gallery and comments', 'Theme packs and starter templates'],
  },
  {
    slug: 'realtime',
    title: 'Realtime & multiplayer',
    short: 'Presence, rooms and shared state',
    art: 'knot',
    intro: 'Tanks in one shared arena, editors that type together, lobbies that stay open. Broadcast, presence and peer-to-peer, chosen per project instead of bolted on.',
    deliverables: ['WebSocket broadcast and presence', 'Named rooms and a server browser', 'Peer-to-peer editing over WebRTC', 'Guest-first saves and accounts'],
  },
  {
    slug: 'systems',
    title: 'Systems & graphics',
    short: 'Rust, OpenGL and the metal',
    art: 'sphere',
    intro: 'When the browser is not the right tool, the same instinct goes native: a small renderer, a shader and a benchmark mode, so a prototype can answer a question in seconds.',
    deliverables: ['Rust with an OpenGL 3.3 shader', 'Off-screen GPU benchmarks', 'PNG export pipeline', 'Prototype first, extras later'],
  },
  {
    slug: 'design',
    title: 'Design in code',
    short: 'Interfaces with a point of view',
    art: 'star',
    intro: 'Interfaces designed in the medium they ship in: real type, real motion, real empty states. Lime on black for Cudic, olive chrome for IronStorm, one idea each.',
    deliverables: ['Design systems in CSS', 'Motion and state design', 'Accessible, keyboard-first UI', 'Copy written alongside the build'],
  },
]

export const APPROACH = [
  { title: 'Ship daily', body: 'Cudic gets work most days. Small commits, live deploys and no long silent branches.', art: 'knot' as HoloKind, tone: 'violet' as const },
  { title: 'Plain files', body: 'No framework where a file will do. Fewer layers means the next change is still cheap.', art: 'scissors' as HoloKind, tone: 'white' as const },
  { title: 'Guest first', body: 'Every app opens before it asks for an account. Sign-in is an upgrade, not a gate.', art: 'star' as HoloKind, tone: 'white' as const },
  { title: 'Feedback in the room', body: 'The Discord is where features get argued for. What people ask for twice gets built.', art: 'sphere' as HoloKind, tone: 'night' as const },
]

export const PROCESS = [
  { step: '01', title: 'Start in the open', body: 'An idea, a sketch and the smallest version that someone else could use. Nothing hidden behind setup.' },
  { step: '02', title: 'Prototype in a tab', body: 'A working page or workbench on day one, deployed so it can be opened on a phone and sent to someone.' },
  { step: '03', title: 'Make it real', body: 'Accounts, saves, publishing and the unglamorous edges: moderation, licenses, errors, empty states.' },
  { step: '04', title: 'Listen in Discord', body: 'Bugs and requests arrive where people already are. Fixes go out the same week and get posted back.' },
]

export const FOCUS = [
  {
    name: 'Cudic',
    status: 'Shipping daily',
    meta: 'Browser studio · cudic.vercel.app',
    body: 'The flagship. A workbench, a gallery, a chat layer, themes, docs and a cookbook, all in one tab.',
    points: ['Studio with Monaco and live preview', 'Publish, remix and comment threads', 'Realtime lobbies and peer-to-peer editing'],
    featured: true,
    slug: 'cudic',
  },
  {
    name: 'IronStorm',
    status: 'Free to play',
    meta: 'Multiplayer tank arena · GitHub Pages',
    body: 'Twelve tanks, four warzones and one shared battlefield running over Supabase Realtime.',
    points: ['Accounts, garage and 40 upgrade levels', 'Deathmatch, team battle, king of the hill, survival', 'Installable PWA with gamepad and touch controls'],
    slug: 'ironstorm',
  },
  {
    name: 'Kino & Orion',
    status: 'In the workshop',
    meta: 'Tools · in progress',
    body: 'A browser screen recorder and motion editor, and a Rust + OpenGL mockup renderer for the desktop.',
    points: ['Kino: record and edit in the browser', 'Orion: shape, material, light, export PNG', 'Both prototypes, both still moving'],
    slug: 'orion',
  },
]

export const FAQ = [
  {
    q: 'What actually is Cudic?',
    a: 'A browser studio for making small games and sites. You get a file tree, a tabbed editor, a live preview and a console in one tab. Saving a project can publish it to the gallery with its own page, a cover and a comment thread.',
  },
  {
    q: 'Do I need an account to try it?',
    a: 'No. Cudic has guest mode, and a project made as a guest is kept in that browser until you sign in. Accounts are for publishing, saves across devices and multiplayer.',
  },
  {
    q: 'How do I send feedback or report a bug?',
    a: 'The Cudic Discord is the fastest route and the one I read every day. There are channels for ideas and feedback, and I post what changed there too.',
  },
  {
    q: 'What is Cudic built with?',
    a: 'A hand-rolled Node HTTP server for the API, WebSockets, static files and email, Supabase for auth, database and storage, plain HTML/CSS/JS for the classic pages, and a Vite + Monaco workbench, with Yjs over WebRTC for collaborative editing.',
  },
  {
    q: 'Can I reuse the code?',
    a: 'Cudic’s repository is public so you can read it, but the license is proprietary: no copying, modifying, distributing or hosting without permission. IronStorm and the smaller tools are public repos of their own.',
  },
  {
    q: 'Where are you based?',
    a: 'England. Everything is built browser-first, so a project can be tried from anywhere without a download.',
  },
]

export type Project = {
  slug: string
  name: string
  kicker: string
  title: string
  year: number
  tags: string[]
  cover?: ImageKey
  art?: HoloKind
  gallery: ImageKey[]
  summary: string
  problem: string
  approach: string
  facts: { value: string; label: string }[]
  links: { label: string; href: string }[]
  accent: string
}

export const CATEGORIES = ['Studio', 'Games', 'Realtime', 'Tools', 'Systems'] as const

export const PROJECTS: Project[] = [
  {
    slug: 'cudic',
    name: 'Cudic',
    kicker: 'Browser game studio',
    title: 'A game studio that fits in a browser tab',
    year: 2026,
    tags: ['Studio', 'Games', 'Realtime'],
    cover: 'cudicHome',
    gallery: ['cudicStudio', 'cudicGames', 'cudicHome'],
    summary: 'Cudic is a browser workbench for making small games and sites: write, preview, publish and play, with nothing to install and a link for everything you finish.',
    problem: 'The smallest game idea still needs a folder, a toolchain and somewhere to put it. Most of them die before anyone else sees them. Cudic removes the setup and the hosting step, so the gap between an idea and a link someone can play is a single tab.',
    approach: 'One workbench holds the whole loop: a file tree, a tabbed Monaco editor, a live preview and a console, with starter templates for the first minute. Publishing gives the game a page, a cover and a comment thread, and remixing forks it with credit that stays all the way up the chain. Around that sit chat lobbies, community servers, theme packs, a cookbook and a docs library, all served by one hand-rolled Node server on top of Supabase.',
    facts: [
      { value: '1 click', label: 'from a saved project to a public page' },
      { value: '14', label: 'games live in the public gallery' },
      { value: 'P2P', label: 'collaborative editing over WebRTC' },
    ],
    links: [
      { label: 'Open Cudic', href: 'https://cudic.vercel.app' },
      { label: 'Source on GitHub', href: 'https://github.com/opencodepers/Cudic' },
    ],
    accent: '#b6ff3b',
  },
  {
    slug: 'ironstorm',
    name: 'IronStorm',
    kicker: 'Multiplayer tank arena',
    title: 'Twelve tanks, four warzones, one shared battlefield',
    year: 2026,
    tags: ['Games', 'Realtime'],
    cover: 'ironstorm',
    gallery: ['ironstorm', 'cudicGames'],
    summary: 'A free multiplayer tank arena that runs straight in the browser: accounts, a garage, persistent progression, leaderboards and a battlefield shared by everyone online.',
    problem: 'Browser multiplayer usually means a queue, a download or an empty lobby. IronStorm needed to feel like a game from the first click, including for the people who never sign up.',
    approach: 'The site is plain HTML, CSS and JavaScript modules with no build step, talking to Supabase for auth, persistence and Realtime. Everyone joins one arena channel with presence, and remote tanks are interpolated at 10 Hz while practice bots keep the map busy. Rewards and prices are decided in security-definer RPCs, so the client can never hand itself credits. The result is pick-up-and-play, with depth for people who stay: twelve vehicles, camo that fits any hull, five upgrade lines, weekly seasons and medals.',
    facts: [
      { value: '12', label: 'tanks, from the M4 Sherman to the KV-2' },
      { value: '4', label: 'warzones carrying one global arena' },
      { value: '10 Hz', label: 'remote tank interpolation over presence' },
    ],
    links: [
      { label: 'Play IronStorm', href: 'https://opencodepers.github.io/ironstorm/' },
      { label: 'Source on GitHub', href: 'https://github.com/opencodepers/ironstorm' },
    ],
    accent: '#7cff6b',
  },
  {
    slug: 'kino',
    name: 'Kino',
    kicker: 'Screen recorder & motion editor',
    title: 'Recording and motion, without leaving the browser',
    year: 2026,
    tags: ['Tools'],
    art: 'prism',
    gallery: [],
    summary: 'Kino is a browser-native screen recorder and motion editor: capture a screen, then shape the result in the same tab instead of moving files between four applications.',
    problem: 'Capturing a demo means a recorder, a converter, an editor and an exporter, each with its own install and its own idea of where the file should live. Kino asks why any of that leaves the tab.',
    approach: 'It is an early prototype built on the browser’s own capture and canvas APIs, with the editor and the recorder sharing one page. The goal is a short path from a recording to a clip worth sending, while keeping the source files local to the browser rather than a server.',
    facts: [
      { value: 'In-tab', label: 'capture and editing in one surface' },
      { value: 'Local', label: 'recordings stay on the device' },
      { value: 'Early', label: 'prototype, still being shaped' },
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/opencodepers/kino' }],
    accent: '#74e3ff',
  },
  {
    slug: 'orion',
    name: 'Orion',
    kicker: 'Rust 3D mockup tool',
    title: 'A native renderer for answering a question quickly',
    year: 2026,
    tags: ['Systems', 'Tools'],
    art: 'sphere',
    gallery: [],
    summary: 'Orion is a small local 3D mockup prototype in Rust: pick a box, sphere or cylinder, adjust dimensions, material and lighting, and export a PNG. No account, library or paid service.',
    problem: 'Sometimes a shape needs to be rendered properly and the browser is the wrong room for it. Orion exists to test the native path: how fast a small Rust and OpenGL tool can go from an idea to an exported image.',
    approach: 'A focused prototype: one built-in shape at a time, an OpenGL 3.3 shader, live property controls and a rotation preview, with exports numbered so nothing is overwritten. A benchmark mode measures 100 GPU renders, which turns “does this feel fast?” into a number.',
    facts: [
      { value: 'Rust', label: 'with an OpenGL 3.3 shader' },
      { value: '100', label: 'GPU renders measured per benchmark' },
      { value: 'PNG', label: 'numbered exports, never overwritten' },
    ],
    links: [{ label: 'Source on GitHub', href: 'https://github.com/opencodepers/orion' }],
    accent: '#b9a2ff',
  },
]

export const ABOUT = {
  title: ['Always', 'shipping'],
  intro:
    'I’m opencodepers, a developer in England. Cudic is the project I work on every day: a browser studio for making, publishing and playing small games. The rest of the time goes on tanks, tools, and whatever else the browser can be talked into.',
  stats: [
    { value: 4, label: 'Public projects' },
    { value: 14, label: 'Games in the gallery' },
    { value: 4, label: 'Warzones in IronStorm' },
    { value: 1, label: 'Platform: the browser' },
  ],
  values: [
    { title: 'Ship every day', body: 'Cudic gets work most days, and the live site is the trunk. Progress people can open beats progress in a branch.' },
    { title: 'Try before signing up', body: 'Every app opens before it asks for an account. Guest mode, local saves and a demo link come first.' },
    { title: 'Feedback in the room', body: 'The Discord is small and read daily. Requests that come up twice are usually the next thing built.' },
  ],
  tools: [
    { name: 'Browser', role: 'HTML, CSS, JavaScript, WebSockets' },
    { name: 'Studio', role: 'Vite, Monaco, Yjs over WebRTC' },
    { name: 'Server', role: 'Node, Supabase, PostgreSQL' },
    { name: 'Desktop', role: 'Rust, OpenGL 3.3' },
  ],
  milestones: [
    { year: 2026, name: 'Cudic', note: 'Public repository, live at cudic.vercel.app' },
    { year: 2026, name: 'IronStorm', note: 'Free tank arena on GitHub Pages, live in the Cudic gallery' },
    { year: 2026, name: 'Orion', note: 'Rust + OpenGL mockup renderer with a benchmark mode' },
    { year: 2026, name: 'Kino', note: 'Browser screen recorder and motion editor, in progress' },
  ],
}

export const CONTACT = {
  title: ['Say', 'hello'],
  intro:
    'The Cudic Discord is where everything happens: feature ideas, bugs, screenshots of what you made, and what I changed this week. GitHub works too if it is about a specific repository.',
  links: [
    { label: 'Discord', note: 'The Cudic server — I read it every day', href: 'https://discord.gg/NEsBVN2F4' },
    { label: 'GitHub', note: '@opencodepers', href: 'https://github.com/opencodepers' },
    { label: 'Cudic', note: 'Try the studio in a tab', href: 'https://cudic.vercel.app' },
    { label: 'dev.to', note: 'Where I write about building it', href: 'https://dev.to/opencodepers' },
  ],
}

export const FOOTER = {
  join: {
    title: 'Cudic Discord',
    body: 'What changed, what is breaking, and what to build next. I post updates and read every suggestion there.',
    action: 'Join the server',
  },
  wordmark: 'opencodepers',
  legal: `© ${new Date().getFullYear()} opencodepers`,
}
