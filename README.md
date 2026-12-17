# opencodepers — Portfolio

Static multi-page portfolio for **cudic (`@opencodepers`)** built on the **Meridian** design system (`Inter`, `JetBrains Mono`, dark/light themes, project-keyed cobalt/emerald/ember/muslin accents, and live GitHub status + animated commit explainers), plus the product sites for **OpenEmber** (`openember/`) and **Muslin** (`muslin/`). Ready to deploy directly on **GitHub Pages** with zero build step required, or via `npm run build`.

## File Structure

```text
├── index.html                  # Home: hero, sticky-rail intro, pinned horizontal showcase, live commit explainer, marquee, CTA
├── projects.html               # Projects index: horizontal snap carousel + live-synced filterable archive table
├── about.html                  # About: story, skills/tools marquee, capability rail, vertical timeline
├── connect.html                # Connect: GitHub, website, issue trackers, horizontal topic selector, validated form
├── 404.html                    # Custom GitHub Pages 404 page
├── projects/
│   ├── stream.html             # Stream: interactive 3D motion stage, live commit feed & specs
│   ├── grove.html              # Grove: Rust + egui procedural tree generator walkthrough & live commits
│   └── openember.html          # OpenEmber: live Rust + wgpu smoke/fire simulator feature list & live commits
├── openember/                  # OpenEmber product site (v0.23.0): overview, features, docs, compare
├── muslin/                     # Muslin product site (v0.5.0): overview, features, docs, compare, assets/showcase
└── assets/
    ├── css/meridian.css        # Core Meridian tokens, project accents & vertical/horizontal axis extensions
    └── js/main.js              # Theme switch, ⌘K palette, pinned rail, live GitHub repo status & commit explainer
```

## Dynamic GitHub Integration

`assets/js/main.js` fetches live repository metadata and recent commits from `api.github.com` for:
- `opencodepers/Stream`
- `opencodepers/grove`
- `opencodepers/openember`
- `opencodepers/muslin`

Responses are cached in `sessionStorage` for 5 minutes and fall back smoothly to verified snapshot metadata if GitHub's unauthenticated rate limit is reached. Each commit message is parsed into a concise plain-language **"What changed"** explanation inside the animated commit spotlight.

## Deploying to GitHub Pages

1. Push the repository to GitHub (`opencodepers/opencodepers.github.io` or a project repo).
2. In **Settings → Pages**, set **Source** to **Deploy from a branch** (`main` / `/ (root)`).
3. All links use relative paths (`./` and `../`), so the site works on both root domains and project subpaths.
4. To wire live email delivery on `connect.html`, point `#contact-form` to a static form endpoint such as Formspree or Web3Forms.
