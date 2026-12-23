# FORGE Studio

Internal visual generator for **FORGE Paris 2027** (Stanford ASES France).

Open the deployed GitHub Pages URL (or `index.html` locally) to create and export high-resolution PNG visuals (`Instagram 4:5`, `LinkedIn`, `16:9 HD`).

## Structure

- `index.html` — Main interface
- `style.css` — UI & visual styles
- `core/` — Shared WebGL2 neon engine (`neon.js`), procedural neon background (`neon-bg.js`), and high-res PNG exporter (`exporter.js`)
- `templates/` — Active templates (`individual.js`, `sponsors.js`, `background.js`)
- `legacy/` — Archived templates
- `one-shot/` — Single-use templates
