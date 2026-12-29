// Modèle "Full Agenda" : carrousel de programme / planning mobile-first (multi-slides, D1 Build & D2 Scale).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const COLORS = {
    dark: '#0c0809',
    red: '#ff2b06',
    paper: '#fffef9',
    cream: '#edece4',
  };

  const BG_MODES = ['FORGE Neon (generated)', 'Dark (#0c0809)', 'Uploaded image'];

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function cleanFilename(raw, fallback) {
    const s = (raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    return s || fallback;
  }

  function parseScheduleLines(raw) {
    const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
    const items = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const parts = trimmed.split('|').map((p) => p.trim());
      items.push({
        time: parts[0] || '',
        title: parts[1] || '',
        tag: parts[2] || '',
      });
    }
    return items;
  }

  const PER_SLIDE_KEYS = [
    'bgMode',
    'bgNeonSeed',
    'bgImage',
    'showNeonBorder',
    'neonBorderSeed',
    'dayHeader',
    'dateSubtitle',
    'scheduleLines',
    'footerNote',
  ];

  const template = {
    id: 'agenda',
    label: 'Full Agenda',
    perSlideKeys: PER_SLIDE_KEYS,
    perSlideIncludeMain: true,

    defaultSlideState() {
      return {
        bgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        bgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        dayHeader: '',
        dateSubtitle: '',
        scheduleLines: '',
        footerNote: 'April 24–25 · forgeparis.com',
      };
    },

    defaultState() {
      return Object.assign(
        {
          activeSlide: 'main',
          slides: [],
          showRedFrame: true,
        },
        this.defaultSlideState()
      );
    },

    fields: [
      {
        key: 'activeSlide',
        type: 'slides',
        mainLabel: 'Slide 1',
        slideLabelPrefix: 'Slide',
        maxSlides: 10,
        addLabel: '+ Add slide',
      },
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
        visibleWhen: (s) => s.bgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'bgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (s) => s.bgMode === 'Uploaded image',
      },
      {
        key: 'showNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (s) => s.bgMode === 'Uploaded image',
      },
      {
        key: 'neonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (s) => s.bgMode === 'Uploaded image' && s.showNeonBorder,
      },
      {
        key: 'dayHeader',
        label: 'Day header',
        type: 'text',
        placeholder: 'e.g. DAY 1 — BUILD',
      },
      {
        key: 'dateSubtitle',
        label: 'Date / Subtitle',
        type: 'text',
        placeholder: 'e.g. Saturday, April 24, 2027 · Paris',
      },
      {
        key: 'scheduleLines',
        label: 'Schedule (Time | Session | Tag)',
        type: 'textarea',
        rows: 8,
        placeholder:
          '09:00 | Doors Open & Coffee | GENERAL\n10:00 | Opening Keynote | MAIN STAGE\n14:00 | Pitch Fire Semi-Finals | PITCH FIRE\n18:30 | VC & Founder Cocktail | NETWORKING',
        hint: 'Tags highlighted in red: PITCH, MAIN, KEYNOTE, FINAL (all other tags appear in cream).',
      },
      {
        key: 'footerNote',
        label: 'Footer right',
        type: 'text',
        placeholder: 'April 24–25 · forgeparis.com',
      },
      {
        key: 'showRedFrame',
        label: 'Show corner-loop frame',
        type: 'checkbox',
      },
    ],

    getFilename(state, formatId) {
      const day = cleanFilename(state.dayHeader, 'Agenda').slice(0, 28);
      const activeId = state.activeSlide || 'main';
      let slideLabel = 'main';
      if (activeId !== 'main' && Array.isArray(state.slides)) {
        const idx = state.slides.findIndex((s) => s.id === activeId);
        if (idx >= 0) slideLabel = `slide_${idx + 2}`;
      }
      return `FORGE_Agenda_${day}_${slideLabel}_${formatId}.png`;
    },

    mount(container, frameEl) {
      const frame = frameEl || container;
      frame.classList.add('no-edge-fade');
      frame._disableEdgeFade = true;

      const existingOverlay = frame.querySelector('#bg-overlay-layer');
      if (existingOverlay && existingOverlay.getContext) {
        const octx = existingOverlay.getContext('2d');
        octx.clearRect(0, 0, existingOverlay.width, existingOverlay.height);
      }

      const bgEl = document.createElement('div');
      bgEl.className = 'sponsor-bg-layer';
      bgEl.style.display = 'block';
      bgEl.innerHTML =
        '<canvas class="sponsor-neon-bg"></canvas><div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      const overlayEl = document.createElement('div');
      overlayEl.className = 'agenda-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      container.innerHTML = '';

      let latestState = null;

      function renderOverlay() {
        const state = latestState;
        if (!state) return;

        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;

        const minDim = Math.min(fw, fh);
        const isLandscape = fw / fh > 1.15;
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);
        const inset = Math.round(minDim * 0.068);
        const cornerSz = Math.round(inset * 0.48);
        const cornerOff = inset - cornerSz + redW;

        const padX = Math.round(inset + minDim * (isLandscape ? 0.05 : 0.055));
        const padTop = Math.round(inset + minDim * (isLandscape ? 0.048 : 0.055));
        const padBot = Math.round(inset + minDim * 0.045);

        overlayEl.innerHTML = '';

        // 1. Corner-loop frame
        if (state.showRedFrame !== false) {
          const frameBox = document.createElement('div');
          frameBox.setAttribute('data-export-box', '');
          frameBox.style.cssText =
            `position:absolute;left:${inset}px;top:${inset}px;right:${inset}px;bottom:${inset}px;` +
            `border:${redW}px solid ${COLORS.red};box-sizing:border-box;`;
          overlayEl.appendChild(frameBox);

          const corners = [
            `left:${cornerOff}px;top:${cornerOff}px;`,
            `right:${cornerOff}px;top:${cornerOff}px;`,
            `left:${cornerOff}px;bottom:${cornerOff}px;`,
            `right:${cornerOff}px;bottom:${cornerOff}px;`,
          ];
          for (const cCss of corners) {
            const c = document.createElement('div');
            c.setAttribute('data-export-box', '');
            c.style.cssText =
              `position:absolute;${cCss}width:${cornerSz}px;height:${cornerSz}px;` +
              `border:${redW}px solid ${COLORS.red};box-sizing:border-box;`;
            overlayEl.appendChild(c);
          }
        }

        // 2. Main content wrapper
        const dayHeader = (state.dayHeader || '').trim().toUpperCase();
        const dateSub = (state.dateSubtitle || '').trim();
        const items = parseScheduleLines(state.scheduleLines);
        const footerNote = (state.footerNote || '').trim();

        const footerH = Math.round(minDim * 0.075);
        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padTop}px;` +
          `bottom:${padBot + footerH}px;display:flex;flex-direction:column;overflow:hidden;`;
        overlayEl.appendChild(inner);

        // Header block
        if (dayHeader || dateSub) {
          const hdrWrap = document.createElement('div');
          hdrWrap.style.cssText = `margin-bottom:${Math.round(minDim * 0.036)}px;flex-shrink:0;`;

          if (dateSub) {
            const subEl = document.createElement('div');
            subEl.className = 'slide-body-line';
            subEl.setAttribute('data-export-text', '');
            subEl.textContent = dateSub;
            subEl.style.cssText =
              `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
              `font-size:${Math.round(minDim * (isLandscape ? 0.042 : 0.036))}px;` +
              `line-height:1.1;color:${COLORS.red};margin-bottom:${Math.round(minDim * 0.014)}px;` +
              `text-align:left;`;
            hdrWrap.appendChild(subEl);
          }

          if (dayHeader) {
            const row = document.createElement('div');
            row.style.cssText =
              `display:flex;align-items:baseline;gap:${Math.round(minDim * 0.014)}px;`;
            const hSize = Math.round(minDim * (isLandscape ? 0.088 : 0.082));
            const hEl = document.createElement('div');
            hEl.className = 'slide-body-line';
            hEl.setAttribute('data-export-text', '');
            hEl.textContent = dayHeader;
            hEl.style.cssText =
              `font-family:'Archivo',Arial,sans-serif;font-weight:800;` +
              `font-size:${hSize}px;line-height:0.95;letter-spacing:-0.025em;` +
              `color:${COLORS.paper};white-space:nowrap;flex-shrink:0;text-align:left;`;
            row.appendChild(hEl);

            const sq = document.createElement('span');
            sq.setAttribute('data-export-rect', '');
            const sqSz = Math.max(6, Math.round(hSize * 0.19));
            sq.style.cssText =
              `display:inline-block;flex-shrink:0;width:${sqSz}px;height:${sqSz}px;background:${COLORS.red};`;
            row.appendChild(sq);
            hdrWrap.appendChild(row);
          }

          const divRule = document.createElement('div');
          divRule.setAttribute('data-export-rect', '');
          divRule.style.cssText =
            `width:100%;height:${redW}px;background:${COLORS.red};margin-top:${Math.round(minDim * 0.022)}px;`;
          hdrWrap.appendChild(divRule);
          inner.appendChild(hdrWrap);
        }

        // 3. Schedule rows (3-column timetable: Time | Session | Track Tag)
        if (items.length) {
          const listWrap = document.createElement('div');
          listWrap.style.cssText =
            'flex:1;display:flex;flex-direction:column;justify-content:flex-start;min-height:0;';

          const availH = Math.max(120, fh - padTop - padBot - footerH - minDim * 0.18);
          const maxRowH = Math.min(minDim * 0.11, availH / Math.max(1, items.length));
          const fontScale = Math.max(0.62, Math.min(1, maxRowH / (minDim * 0.088)));
          const timeSize = Math.max(10, Math.round(minDim * (isLandscape ? 0.032 : 0.029) * fontScale));
          const titleSize = Math.max(10, Math.round(minDim * (isLandscape ? 0.034 : 0.03) * fontScale));
          const tagSize = Math.max(8, Math.round(minDim * (isLandscape ? 0.02 : 0.018) * fontScale));
          const rowPadY = Math.max(4, Math.round(minDim * 0.016 * fontScale));
          const timeColW = Math.round((fw - padX * 2) * (isLandscape ? 0.14 : 0.18));

          items.forEach((item, idx) => {
            const row = document.createElement('div');
            row.style.cssText =
              `display:flex;align-items:center;gap:${Math.round(minDim * 0.02)}px;` +
              `padding:${rowPadY}px 0;`;

            const timeEl = document.createElement('div');
            timeEl.className = 'slide-body-line';
            timeEl.setAttribute('data-export-text', '');
            timeEl.textContent = item.time;
            timeEl.style.cssText =
              `width:${timeColW}px;flex-shrink:0;font-family:'Work Sans',sans-serif;font-weight:700;` +
              `font-size:${timeSize}px;line-height:1.15;color:${COLORS.red};text-align:left;white-space:nowrap;`;
            row.appendChild(timeEl);

            const titleEl = document.createElement('div');
            titleEl.className = 'slide-body-line';
            titleEl.setAttribute('data-export-text', '');
            titleEl.textContent = item.title;
            titleEl.style.cssText =
              `flex:1;min-width:0;font-family:'Work Sans',sans-serif;font-weight:400;` +
              `font-size:${titleSize}px;line-height:1.25;color:${COLORS.paper};text-align:left;`;
            row.appendChild(titleEl);

            if (item.tag) {
              const upperTag = item.tag.toUpperCase();
              const isHighlight =
                upperTag.includes('PITCH') ||
                upperTag.includes('MAIN') ||
                upperTag.includes('KEYNOTE') ||
                upperTag.includes('FINAL');
              const tagColor = isHighlight ? COLORS.red : COLORS.cream;

              const tagBox = document.createElement('div');
              tagBox.setAttribute('data-export-box', '');
              tagBox.style.cssText =
                `flex-shrink:0;border:${Math.max(1, Math.round(redW * 0.65))}px solid ${tagColor};` +
                `padding:${Math.max(2, Math.round(tagSize * 0.35))}px ${Math.max(5, Math.round(tagSize * 0.7))}px;` +
                `box-sizing:border-box;`;

              const tagEl = document.createElement('span');
              tagEl.className = 'slide-body-line';
              tagEl.setAttribute('data-export-text', '');
              tagEl.textContent = upperTag;
              tagEl.style.cssText =
                `display:block;font-family:'Work Sans',sans-serif;font-weight:700;` +
                `font-size:${tagSize}px;line-height:1;letter-spacing:0.06em;color:${tagColor};white-space:nowrap;`;
              tagBox.appendChild(tagEl);
              row.appendChild(tagBox);
            }

            listWrap.appendChild(row);

            if (idx < items.length - 1) {
              const sep = document.createElement('div');
              sep.setAttribute('data-export-rect', '');
              sep.style.cssText =
                'width:100%;height:1px;background:rgba(237, 236, 228, 0.18);flex-shrink:0;';
              listWrap.appendChild(sep);
            }
          });

          inner.appendChild(listWrap);
        }

        // 4. Footer bar
        const footerTop = fh - padBot - Math.round(minDim * 0.056);
        const fRule = document.createElement('div');
        fRule.setAttribute('data-export-rect', '');
        fRule.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop}px;` +
          `height:${Math.max(1, Math.round(redW * 0.65))}px;background:${COLORS.red};opacity:0.75;`;
        overlayEl.appendChild(fRule);

        const fRow = document.createElement('div');
        fRow.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;` +
          `top:${footerTop + Math.round(minDim * 0.016)}px;` +
          'display:flex;align-items:center;justify-content:space-between;gap:12px;';

        const fSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.024 : 0.022)));
        const fLeft = document.createElement('span');
        fLeft.className = 'slide-body-line';
        fLeft.setAttribute('data-export-text', '');
        fLeft.textContent = 'FORGE PARIS 2027';
        fLeft.style.cssText =
          `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${fSize}px;` +
          `line-height:1.1;letter-spacing:0.08em;color:${COLORS.paper};white-space:nowrap;text-align:left;`;
        fRow.appendChild(fLeft);

        if (footerNote) {
          const fRight = document.createElement('span');
          fRight.setAttribute('data-export-text', '');
          fRight.textContent = footerNote;
          fRight.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:400;font-size:${fSize}px;` +
            `line-height:1.1;color:${COLORS.cream};white-space:nowrap;text-align:right;`;
          fRow.appendChild(fRight);
        }
        overlayEl.appendChild(fRow);
      }

      function layout() {
        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;
        if (latestState?.bgMode === 'FORGE Neon (generated)' && window.FORGE.renderNeonBackground) {
          neonCanvas.width = Math.max(1, Math.round(fw));
          neonCanvas.height = Math.max(1, Math.round(fh));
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
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.65)';
            frame._templateBg = { neonSeed: seedVal, overlay: 'rgba(12, 8, 9, 0.65)' };
          } else if (mode === 'Uploaded image' && state.bgImage && state.bgImage.url) {
            const nbSeed = parseSeed(state.neonBorderSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${state.bgImage.url}")`;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.78)';
            frame._templateBg = {
              img: state.bgImage.img,
              overlay: 'rgba(12, 8, 9, 0.78)',
              neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            bgEl.style.display = 'none';
            bgEl.style.backgroundImage = '';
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

  window.FORGE.templates.push(template);
})();
