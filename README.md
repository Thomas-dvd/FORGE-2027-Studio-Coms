# FORGE 2027 Studio — AI Agent Guide

> **Intended Audience:** This README is written for **AI coding assistants** (Antigravity, Claude, ChatGPT, Cursor, etc.). A team member can hand you this file so you can set up the project locally, help them edit or add templates, and submit their changes safely via GitHub.

---

## 1. How to Work With the User (Important)

- **Assume the user is a beginner with Git, GitHub, and web development.**
- **Be supportive, clear, and jargon-free.** Explain what you are doing in plain words (avoid terms like *merge conflict*, *CORS*, *FBO*, *staging area* unless truly needed).
- **Focus on results:** The user's goal is to modify or create visual templates for FORGE Paris 2027, not to learn software engineering. Handle Git commands, file edits, and syntax checks for them whenever possible.
- **Language:** Reply in the language the user speaks to you, **but keep all Studio UI labels and text in English**.
- **UI style rule:** Keep the Studio interface **simple, sober, and utilitarian** (internal enterprise tool — clean neutral grays/whites, no flashy gradients or decorative UI fluff).

---

## 2. Quick Setup (Clone & Run Locally)

This project is **100% static HTML / CSS / JavaScript**. There is **no build step, no Node server, no `node_modules`, and no Python `.venv`**.

1. Clone the repository locally:
   ```bash
   git clone https://github.com/Thomas-dvd/FORGE-2027-Studio-Coms.git
   cd FORGE-2027-Studio-Coms
   ```
2. **Preview locally:** Simply open `index.html` in a browser (double-click). Because everything uses classic `<script src="...">` tags under the `window.FORGE` global namespace (**never use `type="module"`**), it works both directly from disk (`file://`) and on GitHub Pages.
3. **Live production URL:** `https://thomas-dvd.github.io/FORGE-2027-Studio-Coms/` (auto-deployed from the `main` branch).

---

## 3. Project Architecture ("1 Menu Item = 1 File")

The Studio is modular by design so that shared rendering logic is never duplicated:

```text
FORGE-2027-Studio-Coms/
├── index.html                   # Main UI shell (sidebar, preview stage, field renderer, PNG export button)
├── style.css                    # Sober UI styles + visual composition styles
├── core/                        # Shared engines — DO NOT duplicate these in templates
│   ├── neon.js                  # WebGL2 neon wordmark engine (window.FORGE.createNeonEngine)
│   ├── neon-bg.js               # WebGL2 procedural Hero neon background (window.FORGE.renderNeonBackground)
│   └── exporter.js              # 2× high-res PNG compositor & downloader (window.FORGE.exportFrameToPng)
├── templates/                   # Active templates shown in the "Template" dropdown (1 file = 1 menu item)
│   ├── individual.js            # "Individual" (Main + multi-slide carousel with continuous red line)
│   ├── sponsors.js              # "Company" (Logo + Neon/Image bg + Title + boxed Status)
│   └── background.js            # "Background generator" (Standalone neon background export)
├── legacy/                      # Archived templates (move back to templates/ + link in index.html to restore)
│   └── individual-beta.js
└── one-shot/                    # Single-use templates (shown when clicking "Show more..." in Template dropdown)
```

### Core Rule: 1 Template = 1 File
- Every item in the **Template** dropdown is a single `.js` file inside `templates/` that pushes a template object onto `window.FORGE.templates`.
- One-shot templates push onto `window.FORGE.oneShotTemplates` (they stay hidden until the user clicks **Show more...** in the Template dropdown).
- Each template script is loaded in `index.html` with a classic `<script src="./templates/<name>.js"></script>` tag.

---

## 4. How Templates & PNG Export Work

### Template Interface
Each file in `templates/` follows this pattern:
```js
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const template = {
    id: 'my-template',
    label: 'My Template',
    defaultState() {
      return { /* initial field values */ };
    },
    fields: [
      // Supported field types built into index.html:
      // 'text', 'select', 'checkbox', 'image' (optional adjustable: true),
      // 'quad' (4-way selector), 'seed' (4-digit seed + button),
      // 'segmented' (toggle buttons), 'slides' (Main + up to 10 slides), 'action' (button)
    ],
    getFilename(state, formatId) {
      return `FORGE_MyTemplate_${formatId}.png`;
    },
    mount(container, frameEl) {
      // Build DOM inside container (and optional full-frame layers inside frameEl)
      return {
        update(state, renderScale) { /* update DOM & render */ },
        rerender(renderScale) { /* called on resize and before 2× PNG export */ },
        destroy() { /* clean up WebGL contexts & extra layers attached to frameEl */ },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
```

### How `core/exporter.js` Exports to 2× PNG
When the user clicks **Export PNG**, `exporter.js` composites everything onto an offscreen 2D canvas at **2× resolution** (`2160×2700` for Instagram 4:5, `2400×1254` for LinkedIn, `3840×2160` for 16:9 HD). To make sure new elements appear in the exported PNG, tag them with the right attributes:
- **WebGL2 `<canvas>`** inside `#template-root`: automatically drawn (always keep `preserveDrawingBuffer: true`).
- **Foreground `<img>`** (e.g., logos): add `data-export-img`.
- **Solid rectangles / lines** (e.g., red square, red lines): add `data-export-rect`.
- **Bordered boxes** (e.g., red box around status): add `data-export-box`.
- **HTML text** (non-WebGL text): add `data-export-text`.
- **Template-owned full-frame background** (procedural neon or uploaded image + dark overlay): set `frameEl._templateBg = { neonSeed, img, overlay }`.

### Reusing Shared Engines (Never Recode Them)
- **Neon text:** `window.FORGE.createNeonEngine(markEl, fillEl, options)` from `core/neon.js`.
- **Neon background:** `window.FORGE.renderNeonBackground(canvas, seed)` from `core/neon-bg.js` (deterministic: same 4-digit seed = exact same visual, adapts dynamically to 4:5, LinkedIn, and 16:9 without stretching).

---

## 5. FORGE Paris 2027 Brand Guidelines

Always respect these exact values when editing or creating templates:
- **Dark / Night background:** `#0c0809` (`rgb(12, 8, 9)`) — **never pure `#000000`**.
- **FORGE Red:** `#ff2b06`
- **Paper / Light text:** `#fffef9` (headings/names) and `#f7f5f0` (secondary text on dark)
- **Banner Cream:** `#edece4`
- **Fonts (loaded via Google Fonts in `index.html`):**
  - Display / Names: `Archivo` weight `800`, uppercase, **accents stripped automatically** (`NFD` normalization)
  - Status / Accent Italic: `Playfair Display` weight `900` Italic
  - Roles / Serif Titles: `Cormorant Garamond` weight `400`

---

## 6. Git & GitHub Workflow (Mandatory)

**NEVER push directly to `main`.** The `main` branch automatically publishes the live Studio on GitHub Pages for the whole team.

Whenever the user wants to save and share their changes:
1. **Create a dedicated branch** before committing (choose a short, clear name describing the change):
   ```bash
   git checkout -b feat/short-description
   ```
   *(If you are already on a dedicated feature branch, keep working on it.)*
2. **Verify before pushing:** Check JavaScript syntax (e.g. with `node`) and ask the user to open/refresh `index.html` to confirm both the live preview and **Export PNG** look right.
3. **Commit and push the branch:**
   ```bash
   git add -A
   git commit -m "Clear description of the change"
   git push -u origin feat/short-description
   ```
4. **Guide the user to open a Pull Request (Merge Request):**
   - Give them the direct link: `https://github.com/Thomas-dvd/FORGE-2027-Studio-Coms/compare/main...feat/short-description`
   - Explain in 2 simple sentences: *"Click **Create pull request** so the team can review and merge your changes into the live Studio."*
