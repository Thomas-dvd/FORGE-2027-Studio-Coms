// Template "Editorial / Carousel": Versatile brand posts (Key Figure, Countdown, Pitch Fire, Agenda / List, Announcement).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const PRESETS = [
    'Announcement',
    'Key Figure',
    'Pitch Fire',
    'Countdown',
    'Agenda / List',
  ];

  const BG_MODES = [
    'FORGE Neon (generated)',
    'Dark (#0c0809)',
    'FORGE Red (#ff2b06)',
    'Uploaded image',
  ];

  const COLORS = {
    dark: '#0c0809',
    red: '#ff2b06',
    paper: '#fffef9',
    cream: '#edece4',
  };

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function cleanFilenamePart(str, fallback) {
    const cleaned = String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    return cleaned || fallback;
  }

  function formatInlineMarkdown(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  function buildBodyLine(rawLine, fontSizePx, textColor, accentColor, isBulletMode) {
    const trimmed = rawLine.trim();
    const lineEl = document.createElement('div');
    lineEl.className = 'slide-body-line';
    lineEl.style.fontFamily = "'Work Sans', sans-serif";
    lineEl.style.color = textColor;
    lineEl.style.fontSize = `${fontSizePx}px`;
    lineEl.style.lineHeight = '1.38';
    lineEl.style.textAlign = 'justify';

    if (!trimmed) {
      lineEl.style.height = `${Math.round(fontSizePx * 0.6)}px`;
      return lineEl;
    }

    lineEl.setAttribute('data-export-text', '');

    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch || (isBulletMode && trimmed.length > 0)) {
      const content = bulletMatch ? bulletMatch[1] : trimmed;
      lineEl.style.display = 'block';
      lineEl.style.paddingLeft = `${Math.round(fontSizePx * 1.05)}px`;
      lineEl.style.textIndent = `-${Math.round(fontSizePx * 0.72)}px`;

      const bulletSpan = document.createElement('span');
      bulletSpan.textContent = '▪ ';
      bulletSpan.style.color = accentColor;
      bulletSpan.style.fontWeight = '700';
      bulletSpan.style.fontFamily = "'Work Sans', sans-serif";
      lineEl.appendChild(bulletSpan);

      const textSpan = document.createElement('span');
      textSpan.innerHTML = formatInlineMarkdown(content);
      textSpan.style.color = textColor;
      textSpan.style.fontWeight = '400';
      textSpan.style.fontFamily = "'Work Sans', sans-serif";
      lineEl.appendChild(textSpan);
      return lineEl;
    }

    lineEl.style.fontWeight = '400';
    lineEl.innerHTML = formatInlineMarkdown(trimmed);
    return lineEl;
  }

  function shrinkSingleLineToFit(el, maxWidthPx, minFontSizePx) {
    if (!el || !el.textContent.trim() || el.style.display === 'none') return;
    let size = parseFloat(el.style.fontSize) || 24;
    if (maxWidthPx <= 0) return;
    // Measure natural width using a quick binary-style scale step
    const prevWhiteSpace = el.style.whiteSpace;
    el.style.whiteSpace = 'nowrap';
    const rect = el.getBoundingClientRect();
    if (rect.width > maxWidthPx && rect.width > 0) {
      size = Math.max(minFontSizePx, size * (maxWidthPx / rect.width));
      el.style.fontSize = `${size}px`;
    }
    el.style.whiteSpace = prevWhiteSpace;
  }

  function createEditorialTemplate(config) {
    const fixedPreset = config.preset || 'Key Figure';
    const d = config.defaults || {};

    const template = {
      id: config.id || 'editorial',
      label: config.label || fixedPreset,

      defaultState() {
        return {
          preset: fixedPreset,
          bgMode: d.bgMode || 'FORGE Neon (generated)',
          bgNeonSeed: d.bgNeonSeed || '4242',
          bgImage: null,
          showNeonBorder: false,
          neonBorderSeed: '4242',
          eyebrow: d.eyebrow ?? '',
          headline: d.headline ?? '',
          subheadline: d.subheadline ?? '',
          bodyText: d.bodyText ?? '',
          footerLeft: d.footerLeft ?? 'FORGE PARIS 2027',
          footerRight: d.footerRight ?? 'April 24–25 · forgeparis.com',
          showRedFrame: d.showRedFrame !== false,
          showRedSquare: d.showRedSquare !== false,
        };
      },

      fields: [
        {
          key: 'bgMode',
          label: 'Background',
          type: 'select',
          options: BG_MODES,
        },
      {
        key: 'bgNeonSeed',
        label: 'Neon background (seed)',
        type: 'seed',
        buttonLabel: 'Generate new background',
        visibleWhen: (state) => state.bgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'bgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (state) => state.bgMode === 'Uploaded image',
      },
      {
        key: 'showNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (state) => state.bgMode === 'Uploaded image',
      },
      {
        key: 'neonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (state) => state.bgMode === 'Uploaded image' && state.showNeonBorder,
      },
      {
        key: 'eyebrow',
        label: 'Eyebrow / Tag',
        type: 'text',
        placeholder: 'e.g. PITCH FIRE 2027',
      },
      {
        key: 'headline',
        label: 'Headline / Key figure',
        type: 'text',
        placeholder: 'e.g. 30 STARTUPS, D-30, THE SUMMIT',
      },
      {
        key: 'subheadline',
        label: 'Subheadline',
        type: 'text',
        placeholder: 'Short editorial line below the headline...',
      },
      {
        key: 'bodyText',
        label: 'Body / List (one item per line)',
        type: 'textarea',
        rows: 5,
        placeholder: '- Opening keynote\n- Pitch Fire semi-finals\n- VC networking cocktail',
      },
      {
        key: 'footerLeft',
        label: 'Footer (left)',
        type: 'text',
        placeholder: 'FORGE PARIS 2027',
      },
      {
        key: 'footerRight',
        label: 'Footer (right)',
        type: 'text',
        placeholder: 'April 24–25 · forgeparis.com',
      },
      {
        key: 'showRedFrame',
        label: 'Show editorial frame',
        type: 'checkbox',
      },
      {
        key: 'showRedSquare',
        label: 'Show accent square',
        type: 'checkbox',
      },
    ],

    getFilename(state, formatId) {
      const preset = cleanFilenamePart(state.preset, 'Editorial');
      const headline = cleanFilenamePart(state.headline, 'Slide').slice(0, 32);
      return `FORGE_Editorial_${preset}_${headline}_${formatId}.png`;
    },

    mount(container, frameEl) {
      const frame = frameEl || container;
      frame.classList.add('no-edge-fade');
      frame._disableEdgeFade = true;

      const existingOverlayLayer = frame.querySelector('#bg-overlay-layer');
      if (existingOverlayLayer && existingOverlayLayer.getContext) {
        const octx = existingOverlayLayer.getContext('2d');
        octx.clearRect(0, 0, existingOverlayLayer.width, existingOverlayLayer.height);
      }

      // Background layer (reuses .sponsor-bg-layer convention for Neon / Image / Solid)
      const bgEl = document.createElement('div');
      bgEl.className = 'sponsor-bg-layer';
      bgEl.style.display = 'block';
      bgEl.innerHTML =
        '<div class="editorial-solid-bg" data-export-rect style="position:absolute;inset:0;display:none;"></div>' +
        '<canvas class="sponsor-neon-bg"></canvas>' +
        '<div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const solidBgEl = bgEl.querySelector('.editorial-solid-bg');
      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      // Full-bleed editorial overlay mounted inside frame (independent of #template-root padding)
      const overlayEl = document.createElement('div');
      overlayEl.className = 'editorial-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      // Clear template-root content for this template
      container.innerHTML = '';

      let latestState = null;

      function getPalette(bgMode) {
        const isRedBg = bgMode === 'FORGE Red (#ff2b06)';
        if (isRedBg) {
          return {
            isRedBg: true,
            textPrimary: COLORS.paper,
            textSecondary: COLORS.cream,
            accentFrame: COLORS.cream,
            accentSquare: COLORS.dark,
            accentEyebrow: COLORS.paper,
            badgeBg: COLORS.dark,
            badgeBorder: COLORS.dark,
            badgeText: COLORS.paper,
            bulletColor: COLORS.dark,
            footerRule: COLORS.cream,
            footerLeftColor: COLORS.paper,
            footerRightColor: COLORS.cream,
          };
        }
        return {
          isRedBg: false,
          textPrimary: COLORS.paper,
          textSecondary: COLORS.cream,
          accentFrame: COLORS.red,
          accentSquare: COLORS.red,
          accentEyebrow: COLORS.red,
          badgeBg: COLORS.red,
          badgeBorder: COLORS.red,
          badgeText: COLORS.paper,
          bulletColor: COLORS.red,
          footerRule: COLORS.red,
          footerLeftColor: COLORS.paper,
          footerRightColor: COLORS.cream,
        };
      }

      function renderOverlay() {
        const state = latestState;
        if (!state) return;

        const frameW = frame.clientWidth;
        const frameH = frame.clientHeight;
        if (!frameW || !frameH) return;

        const isLandscape = frameW / frameH > 1.15;
        const base = Math.min(frameW, frameH);
        const insetFrame = Math.round(base * 0.068);
        const padX = Math.round(frameW * (isLandscape ? 0.09 : 0.11));
        const padY = Math.round(frameH * (isLandscape ? 0.11 : 0.095));
        // Reference red stroke thickness identical to Individual & Company (0.035 * baseSize)
        const baseSizeRef = Math.max(12, Math.min(frameW * 0.125, frameH * 0.1875));
        const borderW = Math.max(2, baseSizeRef * 0.035);
        const ruleH = borderW;
        const palette = getPalette(state.bgMode);

        const preset = state.preset || 'Key Figure';
        const eyebrow = (state.eyebrow || '').trim().toUpperCase();
        const headline = (state.headline || '').trim().toUpperCase();
        const subheadline = (state.subheadline || '').trim();
        const bodyRaw = (state.bodyText || '').replace(/\r\n/g, '\n');
        const bodyLines = bodyRaw.trim() ? bodyRaw.split('\n') : [];
        const footerLeft = (state.footerLeft || '').trim().toUpperCase();
        const footerRight = (state.footerRight || '').trim();
        const showFrame = state.showRedFrame !== false;
        const showSquare = state.showRedSquare !== false;

        overlayEl.innerHTML = '';

        // 1. Optional crisp editorial frame (doubled inward inset + 4 outward looping corner squares)
        if (showFrame) {
          const frameBox = document.createElement('div');
          frameBox.setAttribute('data-export-box', '');
          frameBox.style.cssText =
            `position:absolute;` +
            `left:${insetFrame}px;top:${insetFrame}px;` +
            `right:${insetFrame}px;bottom:${insetFrame}px;` +
            `border:${borderW}px solid ${palette.accentFrame};` +
            `box-sizing:border-box;`;
          overlayEl.appendChild(frameBox);

          const cornerSz = Math.round(insetFrame * 0.48);
          const cornerOff = insetFrame - cornerSz + borderW;
          const corners = [
            `left:${cornerOff}px;top:${cornerOff}px;`,
            `right:${cornerOff}px;top:${cornerOff}px;`,
            `left:${cornerOff}px;bottom:${cornerOff}px;`,
            `right:${cornerOff}px;bottom:${cornerOff}px;`,
          ];
          for (const posCss of corners) {
            const c = document.createElement('div');
            c.setAttribute('data-export-box', '');
            c.style.cssText =
              `position:absolute;${posCss}` +
              `width:${cornerSz}px;height:${cornerSz}px;` +
              `border:${borderW}px solid ${palette.accentFrame};` +
              `box-sizing:border-box;`;
            overlayEl.appendChild(c);
          }
        }

        // 2. Content container inside margins
        const footerReserve = footerLeft || footerRight ? Math.round(base * 0.115) : 0;
        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;` +
          `left:${padX}px;right:${padX}px;` +
          `top:${padY}px;bottom:${padY + footerReserve}px;` +
          `display:flex;flex-direction:column;` +
          `box-sizing:border-box;`;

        const innerW = Math.max(80, frameW - padX * 2);

        // Helper for eyebrow line
        const createEyebrowCentered = () => {
          const row = document.createElement('div');
          row.style.cssText =
            `display:flex;align-items:center;justify-content:center;gap:${Math.round(base * 0.025)}px;` +
            `width:100%;margin-bottom:${Math.round(base * 0.035)}px;`;

          const leftLine = document.createElement('span');
          leftLine.setAttribute('data-export-rect', '');
          leftLine.style.cssText = `flex:1;height:${ruleH}px;background:${palette.accentFrame};`;

          const tag = document.createElement('span');
          tag.setAttribute('data-export-text', '');
          tag.textContent = eyebrow;
          tag.style.cssText =
            `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
            `font-size:${Math.round(base * (isLandscape ? 0.044 : 0.038))}px;` +
            `line-height:1.1;letter-spacing:0.04em;text-align:center;white-space:nowrap;` +
            `color:${palette.accentEyebrow};`;

          const rightLine = document.createElement('span');
          rightLine.setAttribute('data-export-rect', '');
          rightLine.style.cssText = `flex:1;height:${ruleH}px;background:${palette.accentFrame};`;

          row.appendChild(leftLine);
          row.appendChild(tag);
          row.appendChild(rightLine);
          return row;
        };

        const createEyebrowLeft = () => {
          const row = document.createElement('div');
          row.style.cssText =
            `display:flex;align-items:center;gap:${Math.round(base * 0.022)}px;` +
            `width:100%;margin-bottom:${Math.round(base * 0.03)}px;`;

          const tag = document.createElement('span');
          tag.className = 'slide-body-line';
          tag.setAttribute('data-export-text', '');
          tag.textContent = eyebrow;
          tag.style.cssText =
            `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
            `font-size:${Math.round(base * (isLandscape ? 0.044 : 0.036))}px;` +
            `line-height:1.1;letter-spacing:0.04em;text-align:left;white-space:nowrap;` +
            `color:${palette.accentEyebrow};`;

          const line = document.createElement('span');
          line.setAttribute('data-export-rect', '');
          line.style.cssText = `flex:1;height:${ruleH}px;background:${palette.accentFrame};`;

          row.appendChild(tag);
          row.appendChild(line);
          return row;
        };

        const createHeadlineRow = (text, fontSizePx, align, allowWrap) => {
          const row = document.createElement('div');
          row.style.cssText =
            `display:flex;align-items:baseline;` +
            `justify-content:${align === 'center' ? 'center' : 'flex-start'};` +
            `width:100%;gap:${Math.round(fontSizePx * 0.14)}px;`;

          const h = document.createElement('div');
          h.className = 'slide-body-line';
          h.setAttribute('data-export-text', '');
          h.textContent = text;
          h.style.cssText =
            `font-family:'Archivo','Arial Narrow',Arial,sans-serif;font-weight:800;` +
            `font-size:${Math.round(fontSizePx)}px;` +
            `line-height:0.94;letter-spacing:-0.025em;` +
            `text-align:${align};color:${palette.textPrimary};` +
            `white-space:${allowWrap ? 'pre-wrap' : 'nowrap'};` +
            `flex-shrink:0;`;

          row.appendChild(h);

          if (showSquare) {
            const sqSize = Math.max(6, Math.round(fontSizePx * 0.2));
            const sq = document.createElement('span');
            sq.setAttribute('data-export-rect', '');
            sq.style.cssText =
              `display:inline-block;flex-shrink:0;width:${sqSize}px;height:${sqSize}px;` +
              `background:${palette.accentSquare};transform:translateY(${Math.round(fontSizePx * 0.02)}px);`;
            row.appendChild(sq);
          }

          return { row, heading: h };
        };

        const createSubheadline = (text, fontSizePx, align, maxWidthPct) => {
          const sub = document.createElement('div');
          sub.className = 'slide-body-line';
          sub.setAttribute('data-export-text', '');
          sub.textContent = text;
          sub.style.cssText =
            `font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;` +
            `font-size:${Math.round(fontSizePx)}px;` +
            `line-height:1.28;letter-spacing:0.005em;` +
            `text-align:${align};color:${palette.textSecondary};` +
            `white-space:pre-wrap;word-break:break-word;` +
            `max-width:${maxWidthPct || '92%'};`;
          return sub;
        };

        const createBodyBlock = (fontSizePx, marginTopPx, forceBullets) => {
          const wrap = document.createElement('div');
          wrap.style.cssText =
            `display:flex;flex-direction:column;gap:${Math.round(fontSizePx * 0.42)}px;` +
            `width:100%;margin-top:${marginTopPx}px;`;
          for (const raw of bodyLines) {
            wrap.appendChild(
              buildBodyLine(raw, fontSizePx, palette.textPrimary, palette.bulletColor, forceBullets)
            );
          }
          return wrap;
        };

        // 3. Preset-specific layout
        if (preset === 'Key Figure') {
          inner.style.justifyContent = 'center';
          inner.style.alignItems = 'center';

          if (eyebrow) {
            inner.appendChild(createEyebrowCentered());
          }
          if (headline) {
            const targetSize = base * (isLandscape ? 0.16 : 0.145);
            const { row, heading } = createHeadlineRow(headline, targetSize, 'center', false);
            row.style.marginBottom = `${Math.round(base * 0.032)}px`;
            inner.appendChild(row);
            overlayEl.appendChild(inner);
            shrinkSingleLineToFit(
              heading,
              innerW * 0.9 - (showSquare ? Math.round(targetSize * 0.42) : 0),
              Math.round(base * 0.055)
            );
          } else {
            overlayEl.appendChild(inner);
          }

          if (subheadline) {
            const sub = createSubheadline(
              subheadline,
              base * (isLandscape ? 0.056 : 0.048),
              'center',
              isLandscape ? '78%' : '88%'
            );
            inner.appendChild(sub);
          }

          if (bodyLines.length) {
            const divider = document.createElement('div');
            divider.setAttribute('data-export-rect', '');
            divider.style.cssText =
              `width:${Math.round(base * 0.16)}px;height:${ruleH}px;` +
              `background:${palette.accentFrame};margin-top:${Math.round(base * 0.045)}px;`;
            inner.appendChild(divider);
            inner.appendChild(
              createBodyBlock(
                Math.round(base * (isLandscape ? 0.032 : 0.031)),
                Math.round(base * 0.032),
                false
              )
            );
          }
        } else if (preset === 'Countdown') {
          inner.style.justifyContent = 'center';
          inner.style.alignItems = 'center';

          if (eyebrow) {
            const tag = document.createElement('div');
            tag.setAttribute('data-export-text', '');
            tag.textContent = eyebrow;
            tag.style.cssText =
              `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
              `font-size:${Math.round(base * (isLandscape ? 0.048 : 0.042))}px;` +
              `line-height:1.1;letter-spacing:0.06em;text-align:center;` +
              `color:${palette.accentEyebrow};margin-bottom:${Math.round(base * 0.025)}px;`;
            inner.appendChild(tag);

            const shortBar = document.createElement('div');
            shortBar.setAttribute('data-export-rect', '');
            shortBar.style.cssText =
              `width:${Math.round(base * 0.12)}px;height:${ruleH}px;` +
              `background:${palette.accentFrame};margin-bottom:${Math.round(base * 0.04)}px;`;
            inner.appendChild(shortBar);
          }

          overlayEl.appendChild(inner);

          if (headline) {
            const targetSize = base * (isLandscape ? 0.25 : 0.23);
            const { row, heading } = createHeadlineRow(headline, targetSize, 'center', false);
            row.style.marginBottom = `${Math.round(base * 0.035)}px`;
            inner.appendChild(row);
            shrinkSingleLineToFit(
              heading,
              innerW - (showSquare ? Math.round(targetSize * 0.34) : 0),
              Math.round(base * 0.075)
            );
          }

          if (subheadline) {
            const bottomBar = document.createElement('div');
            bottomBar.setAttribute('data-export-rect', '');
            bottomBar.style.cssText =
              `width:${Math.round(base * 0.22)}px;height:${ruleH}px;` +
              `background:${palette.accentFrame};margin-bottom:${Math.round(base * 0.032)}px;`;
            inner.appendChild(bottomBar);

            inner.appendChild(
              createSubheadline(
                subheadline,
                base * (isLandscape ? 0.056 : 0.05),
                'center',
                isLandscape ? '76%' : '86%'
              )
            );
          }

          if (bodyLines.length) {
            inner.appendChild(
              createBodyBlock(
                Math.round(base * (isLandscape ? 0.032 : 0.031)),
                Math.round(base * 0.036),
                false
              )
            );
          }
        } else if (preset === 'Pitch Fire') {
          inner.style.justifyContent = 'center';
          inner.style.alignItems = 'flex-start';

          if (eyebrow) {
            const badgeWrap = document.createElement('div');
            badgeWrap.setAttribute('data-export-rect', '');
            badgeWrap.setAttribute('data-export-box', '');
            badgeWrap.style.cssText =
              `display:inline-flex;align-items:center;justify-content:center;` +
              `background:${palette.badgeBg};border:${borderW}px solid ${palette.badgeBorder};` +
              `padding:${Math.round(base * 0.012)}px ${Math.round(base * 0.028)}px;` +
              `margin-bottom:${Math.round(base * 0.04)}px;`;

            const badgeText = document.createElement('span');
            badgeText.className = 'slide-body-line';
            badgeText.setAttribute('data-export-text', '');
            badgeText.textContent = eyebrow;
            badgeText.style.cssText =
              `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
              `font-size:${Math.round(base * (isLandscape ? 0.038 : 0.034))}px;` +
              `line-height:1.1;letter-spacing:0.05em;color:${palette.badgeText};white-space:nowrap;`;
            badgeWrap.appendChild(badgeText);
            inner.appendChild(badgeWrap);
          }

          overlayEl.appendChild(inner);

          if (headline) {
            const targetSize = base * (isLandscape ? 0.125 : 0.11);
            const { row, heading } = createHeadlineRow(headline, targetSize, 'left', true);
            row.style.marginBottom = `${Math.round(base * 0.03)}px`;
            inner.appendChild(row);
            if (headline.length <= 16) {
              shrinkSingleLineToFit(
                heading,
                innerW - (showSquare ? Math.round(targetSize * 0.36) : 0),
                Math.round(base * 0.055)
              );
            }
          }

          const rule = document.createElement('div');
          rule.setAttribute('data-export-rect', '');
          rule.style.cssText =
            `width:100%;height:${ruleH}px;background:${palette.accentFrame};` +
            `margin-bottom:${Math.round(base * 0.03)}px;`;
          inner.appendChild(rule);

          if (subheadline) {
            inner.appendChild(
              createSubheadline(
                subheadline,
                base * (isLandscape ? 0.052 : 0.046),
                'left',
                '94%'
              )
            );
          }

          if (bodyLines.length) {
            inner.appendChild(
              createBodyBlock(
                Math.round(base * (isLandscape ? 0.034 : 0.033)),
                Math.round(base * 0.04),
                true
              )
            );
          }
        } else if (preset === 'Agenda / List') {
          inner.style.justifyContent = 'flex-start';
          inner.style.alignItems = 'flex-start';
          inner.style.paddingTop = `${Math.round(base * 0.03)}px`;

          if (eyebrow) {
            inner.appendChild(createEyebrowLeft());
          }

          overlayEl.appendChild(inner);

          if (headline) {
            const targetSize = base * (isLandscape ? 0.095 : 0.092);
            const { row, heading } = createHeadlineRow(headline, targetSize, 'left', true);
            row.style.marginBottom = `${Math.round(base * 0.022)}px`;
            inner.appendChild(row);
            if (headline.length <= 18) {
              shrinkSingleLineToFit(
                heading,
                innerW - (showSquare ? Math.round(targetSize * 0.34) : 0),
                Math.round(base * 0.05)
              );
            }
          }

          if (subheadline) {
            const sub = createSubheadline(
              subheadline,
              base * (isLandscape ? 0.044 : 0.041),
              'left',
              '96%'
            );
            sub.style.marginBottom = `${Math.round(base * 0.028)}px`;
            inner.appendChild(sub);
          }

          const rule = document.createElement('div');
          rule.setAttribute('data-export-rect', '');
          rule.style.cssText =
            `width:100%;height:${ruleH}px;background:${palette.accentFrame};`;
          inner.appendChild(rule);

          if (bodyLines.length) {
            inner.appendChild(
              createBodyBlock(
                Math.round(base * (isLandscape ? 0.035 : 0.034)),
                Math.round(base * 0.038),
                true
              )
            );
          }
        } else {
          // Announcement (default balanced hero)
          inner.style.justifyContent = 'center';
          inner.style.alignItems = 'flex-start';

          if (eyebrow) {
            inner.appendChild(createEyebrowLeft());
          }

          overlayEl.appendChild(inner);

          if (headline) {
            const targetSize = base * (isLandscape ? 0.12 : 0.11);
            const { row, heading } = createHeadlineRow(headline, targetSize, 'left', true);
            row.style.marginBottom = `${Math.round(base * 0.032)}px`;
            inner.appendChild(row);
            if (headline.length <= 16) {
              shrinkSingleLineToFit(
                heading,
                innerW - (showSquare ? Math.round(targetSize * 0.36) : 0),
                Math.round(base * 0.055)
              );
            }
          }

          if (subheadline) {
            inner.appendChild(
              createSubheadline(
                subheadline,
                base * (isLandscape ? 0.054 : 0.048),
                'left',
                '92%'
              )
            );
          }

          if (bodyLines.length) {
            const rule = document.createElement('div');
            rule.setAttribute('data-export-rect', '');
            rule.style.cssText =
              `width:${Math.round(base * 0.18)}px;height:${ruleH}px;` +
              `background:${palette.accentFrame};margin-top:${Math.round(base * 0.04)}px;`;
            inner.appendChild(rule);

            inner.appendChild(
              createBodyBlock(
                Math.round(base * (isLandscape ? 0.033 : 0.032)),
                Math.round(base * 0.032),
                false
              )
            );
          }
        }

        // 4. Footer bar
        if (footerLeft || footerRight) {
          const footerTop = frameH - padY - Math.round(base * 0.072);
          const footerRule = document.createElement('div');
          footerRule.setAttribute('data-export-rect', '');
          footerRule.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop}px;` +
            `height:${Math.max(1, Math.round(base * 0.002))}px;background:${palette.footerRule};opacity:0.75;`;
          overlayEl.appendChild(footerRule);

          const footerRow = document.createElement('div');
          footerRow.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;` +
            `top:${footerTop + Math.round(base * 0.02)}px;` +
            `display:flex;align-items:center;justify-content:space-between;gap:12px;`;

          const fFontSize = Math.round(base * (isLandscape ? 0.026 : 0.024));

          const leftEl = document.createElement('span');
          leftEl.className = 'slide-body-line';
          leftEl.setAttribute('data-export-text', '');
          leftEl.textContent = footerLeft;
          leftEl.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:700;` +
            `font-size:${fFontSize}px;line-height:1.1;letter-spacing:0.08em;` +
            `text-align:left;color:${palette.footerLeftColor};white-space:nowrap;`;

          const rightEl = document.createElement('span');
          rightEl.setAttribute('data-export-text', '');
          rightEl.textContent = footerRight;
          rightEl.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:400;` +
            `font-size:${fFontSize}px;line-height:1.1;letter-spacing:0.02em;` +
            `text-align:right;color:${palette.footerRightColor};white-space:nowrap;`;

          footerRow.appendChild(leftEl);
          footerRow.appendChild(rightEl);
          overlayEl.appendChild(footerRow);
        }
      }

      function layout() {
        const frameW = frame.clientWidth;
        const frameH = frame.clientHeight;
        if (!frameW || !frameH) return;

        if (
          latestState?.bgMode === 'FORGE Neon (generated)' &&
          window.FORGE.renderNeonBackground
        ) {
          neonCanvas.width = Math.max(1, Math.round(frameW));
          neonCanvas.height = Math.max(1, Math.round(frameH));
          window.FORGE.renderNeonBackground(neonCanvas, parseSeed(latestState.bgNeonSeed));
        }

        renderOverlay();
      }

      return {
        update(state) {
          latestState = state;
          const mode = state.bgMode || 'FORGE Neon (generated)';

          if (mode === 'FORGE Neon (generated)') {
            const seedVal = parseSeed(state.bgNeonSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            solidBgEl.style.display = 'none';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.62)';
            frame._templateBg = { neonSeed: seedVal, overlay: 'rgba(12, 8, 9, 0.62)' };
          } else if (mode === 'Dark (#0c0809)') {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            solidBgEl.style.display = 'block';
            solidBgEl.style.backgroundColor = COLORS.dark;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          } else if (mode === 'FORGE Red (#ff2b06)') {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            solidBgEl.style.display = 'block';
            solidBgEl.style.backgroundColor = COLORS.red;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          } else if (mode === 'Uploaded image' && state.bgImage && state.bgImage.url) {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${state.bgImage.url}")`;
            solidBgEl.style.display = 'none';
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.72)';
            const nbSeed = parseSeed(state.neonBorderSeed);
            frame._templateBg = {
              img: state.bgImage.img,
              overlay: 'rgba(12, 8, 9, 0.72)',
              neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            solidBgEl.style.display = 'block';
            solidBgEl.style.backgroundColor = COLORS.dark;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          }

          layout();
          window.FORGE.syncNeonBorderOverlay?.(frame);
        },
        rerender() {
          layout();
          window.FORGE.syncNeonBorderOverlay?.(frame);
        },
        destroy() {
          bgEl.remove();
          overlayEl.remove();
          frame._templateBg = null;
          frame.classList.remove('no-edge-fade');
          frame._disableEdgeFade = false;
        },
      };
    },
  };

    return template;
  }

  window.FORGE.createEditorialTemplate = createEditorialTemplate;
})();
