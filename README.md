# michaelkahen.com

My personal portfolio uses a compact project index, a pixel computer and
a lavender palette. Each project has a permanent page. The expandable
engineering notes keep project summaries, technical details and direct demo
links on the homepage.

The original [factory map](https://michaelkahen.com/#factory) is available
from the footer. Its illustrations, alternate labels and motion settings
remain interactive. The factory stylesheet loads on demand.

## Experience

I built the portfolio around my work as a computer engineer and Stony Brook
University Class of 2025 graduate. The [live portfolio](https://michaelkahen.com/)
uses hash-based views for its factory interface and interactive demos.
Each project has a permanent guide or case study.

- [Ninety Union](https://michaelkahen.com/projects/ninety-union/) covers the live
  storefront, commerce backend, creator portal, and Squarespace migration.
- [Orders Process](https://michaelkahen.com/projects/orders-process/) covers
  warehouse pick sheets, Supabase batch storage, and barcode verification.
- [RISC-V pipeline simulator](https://michaelkahen.com/projects/risc-v-pipeline-simulator/):
  five-stage execution, forwarding, load-use hazards, branch prediction, cache
  timing, and executable assembly examples.
- [ASCII ecosystem simulation](https://michaelkahen.com/projects/ascii-ecosystem/):
  agent behavior, procedural habitats, inheritance, fixed-step updates, and
  Canvas 2D rendering.

The guides and case studies are readable without JavaScript.

I designed the interface for keyboard, pointer, and touch use. It includes
focus management, live announcements, semantic controls, responsive layouts,
and a global motion control.

## Architecture

I intentionally keep the production site self-contained:

- `index.html` defines the site's semantic structure.
- `assets/css/site.css` styles the index and shared demo controls.
- `assets/css/factory.css` styles the optional factory view.
- `assets/js/site.js` manages routing, focus, navigation state, display
  preferences, and interactions.
- `assets/icons/` contains the original SVG artwork and site identity.
- `assets/documents/` contains portfolio documents.
- `projects/*/index.html` contains static project guides with their own titles,
  descriptions, canonicals, and structured data.
- `assets/css/project.css` styles the guides without a JavaScript dependency.
- `sitemap.xml` lists the homepage and all four project pages.

## Performance

I keep the initial loading path small and defer nonessential resources until
they are needed. I also stop inactive animation loops, avoid unnecessary DOM
updates, lazy-load noncritical imagery, and provide a global control for pausing
ambient motion.

The site does not require a component framework, analytics bundle, external
font, or other third-party runtime dependency. Every image declares intrinsic
dimensions, and the regression suite enforces a 30 KiB gzip budget for the
HTML, shared stylesheet, and boot controller combined.

## Verification

Run the test suite with:

```sh
node --test tests/*.test.js
```

The suite checks site behavior, accessibility-related markup, resource budgets,
unique IDs, image dimensions, and new-tab link isolation. It also checks every
sitemap page, local links and fragments, structured-data dates, and the actual
results of the assembly examples published in the CPU guide.

For the October 2026 search baseline and deployment checks, see
[the Search Console audit](docs/search-audit.md).

## Repository Structure

```text
.
├── .gitattributes
├── .gitignore
├── README.md
├── _headers
├── index.html
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── site.webmanifest
│   ├── css/
│   │   ├── cpu.css
│   │   ├── ecosystem.css
│   │   ├── factory.css
│   │   ├── project.css
│   │   └── site.css
│   ├── documents/
│   │   ├── Michael_Kahen_Resume.pdf
│   │   └── README.md
│   ├── icons/
│   │   ├── apple-touch-icon.png
│   │   ├── biosphere-module.svg
│   │   ├── commerce-dispatch.svg
│   │   ├── computer.svg
│   │   ├── contact-radar.svg
│   │   ├── cpu-core.svg
│   │   ├── favicon-48x48.png
│   │   ├── favicon.ico
│   │   ├── favicon.svg
│   │   ├── github-uplink.svg
│   │   ├── icon-192.png
│   │   ├── icon-512.png
│   │   ├── linkedin-relay.svg
│   │   ├── maskable-512.png
│   │   ├── order-verification.svg
│   │   ├── project-assembler.svg
│   │   └── resume-archive.svg
│   ├── images/
│   │   ├── ascii-ecosystem-social-card.png
│   │   ├── michael-kahen-social-card.png
│   │   ├── ninety-union-social-card.png
│   │   ├── orders-process-social-card.png
│   │   └── risc-v-pipeline-simulator-social-card.png
│   └── js/
│       ├── cpu.js
│       ├── ecosystem.js
│       └── site.js
├── projects/
│   ├── ascii-ecosystem/
│   │   └── index.html
│   ├── ninety-union/
│   │   └── index.html
│   ├── orders-process/
│   │   └── index.html
│   └── risc-v-pipeline-simulator/
│       └── index.html
└── tests/
    ├── cpu.test.js
    ├── search.test.js
    ├── site-behavior.test.js
    └── site.test.js
```

I created all production artwork specifically for this portfolio. My factory
theme is an independent visual interpretation, and I do not include or
redistribute third-party sprites, textures, fonts, audio, logos, or other game
assets.
