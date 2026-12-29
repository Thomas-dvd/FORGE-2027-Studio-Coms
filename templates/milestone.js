// Modèle "Milestone / Announcement" : single post (D-7, Pitch Fire Open, Builders Open, Venue Reveal, 100 Apps, Wave 1 & 2, Last Calls, D-1).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const COLORS = {
    dark: '#0c0809',
    red: '#ff2b06',
    paper: '#fffef9',
    cream: '#edece4',
  };

  const BG_MODES = [
    'FORGE Neon (generated)',
    'FORGE Red (#ff2b06)',
    'Dark (#0c0809)',
    'Uploaded image',
  ];

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function cleanFilename(raw, fallback) {
    const s = String(raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    return s || fallback;
  }

  function getPalette(bgMode) {
    if (bgMode === 'FORGE Red (#ff2b06)') {
      return {
        isRedBg: true,
        frame: COLORS.cream,
        rule: COLORS.cream,
        pillBorder: COLORS.cream,
        pillText: COLORS.paper,
        headline: COLORS.paper,
        square: COLORS.dark,
        subCopy: COLORS.paper,
        footerLeft: COLORS.paper,
        footerRight: COLORS.cream,
      };
    }
    return {
      isRedBg: false,
      frame: COLORS.red,
      rule: COLORS.red,
      pillBorder: COLORS.red,
      pillText: COLORS.paper,
      headline: COLORS.paper,
      square: COLORS.red,
      subCopy: COLORS.cream,
      footerLeft: COLORS.paper,
      footerRight: COLORS.cream,
    };
  }

  const template = {
    id: 'milestone',
    label: 'Milestone / Announcement',

    defaultState() {
      return {
        bgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        bgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        badgeText: '',
        headline: '',
        subCopy: '',
        ctaFooter: '',
        footerLeft: 'FORGE PARIS 2027',
        showRedFrame: true,
        showRedSquare: true,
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
        key: 'badgeText',
        label: 'Top badge / Pill',
        type: 'text',
        placeholder: 'e.g. D-7, NOW OPEN, 100+, LAST CALL',
      },
      {
        key: 'headline',
        label: 'Headline / Stat',
        type: 'text',
        placeholder: 'e.g. PITCH FIRE OPEN, 100+ APPS, D-1',
      },
      {
        key: 'subCopy',
        label: 'Sub-copy',
        type: 'text',
        placeholder: 'Short sub-copy below the headline...',
      },
      {
        key: 'ctaFooter',
        label: 'CTA footer',
        type: 'text',
        placeholder: 'e.g. Apply now · forgeparis.com',
      },
      {
        key: 'footerLeft',
        label: 'Footer brand',
        type: 'text',
        placeholder: 'FORGE PARIS 2027',
      },
      {
        key: 'showRedFrame',
        label: 'Show corner-loop frame',
        type: 'checkbox',
      },
      {
        key: 'showRedSquare',
        label: 'Show accent square',
        type: 'checkbox',
      },
    ],

    getFilename(state, formatId) {
      const badge = cleanFilename(state.badgeText, 'Badge').slice(0, 24);
      const headline = cleanFilename(state.headline, 'Announcement').slice(0, 28);
      return `FORGE_Milestone_${badge}_${headline}_${formatId}.png`;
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
        '<div class="milestone-solid-bg" data-export-rect data-behind-img style="position:absolute;inset:0;display:none;"></div>' +
        '<canvas class="sponsor-neon-bg"></canvas>' +
        '<div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const solidBgEl = bgEl.querySelector('.milestone-solid-bg');
      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      const overlayEl = document.createElement('div');
      overlayEl.className = 'milestone-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      container.innerHTML = '';

      let latestState = null;

      function fitHeadline(headlineRow, headlineEl, sqEl, showSquare, innerW, maxH, minDim, isLandscape) {
        const startSingle = Math.round(minDim * (isLandscape ? 0.23 : 0.21));
        const minSingleThreshold = minDim * (isLandscape ? 0.095 : 0.088);
        const minWrappedFont = Math.max(14, Math.round(minDim * 0.045));
        const maxWrappedFont = Math.round(minDim * (isLandscape ? 0.145 : 0.14));

        const sqSzFor = (fs) => Math.max(6, Math.round(fs * 0.185));
        const sqGapFor = (fs) => Math.max(6, Math.round(fs * 0.07));

        // 1. Measure single-line natural width at startSingle
        headlineRow.style.flexWrap = 'nowrap';
        headlineRow.style.alignItems = 'baseline';
        headlineRow.style.gap = showSquare ? `${sqGapFor(startSingle)}px` : '0px';
        headlineEl.classList.remove('slide-body-line');
        headlineEl.style.whiteSpace = 'nowrap';
        headlineEl.style.maxWidth = 'none';
        headlineEl.style.fontSize = `${startSingle}px`;
        if (sqEl) {
          const s0 = sqSzFor(startSingle);
          sqEl.style.width = `${s0}px`;
          sqEl.style.height = `${s0}px`;
          sqEl.style.marginBottom = '0px';
        }

        const natW = headlineEl.getBoundingClientRect().width;
        const sqReserve0 = showSquare ? sqSzFor(startSingle) + sqGapFor(startSingle) : 0;
        const totalW0 = natW + sqReserve0;
        const fitSingleW = totalW0 > 0 ? startSingle * ((innerW - 2) / totalW0) : startSingle;
        const fitSingleH = maxH / 0.98;
        const singleSize = Math.floor(Math.min(startSingle, fitSingleW, fitSingleH));

        if (singleSize >= minSingleThreshold) {
          headlineEl.style.fontSize = `${singleSize}px`;
          headlineRow.style.gap = showSquare ? `${sqGapFor(singleSize)}px` : '0px';
          if (sqEl) {
            const s = sqSzFor(singleSize);
            sqEl.style.width = `${s}px`;
            sqEl.style.height = `${s}px`;
            sqEl.style.marginBottom = '0px';
          }
          // Safety clamp if font metrics differed slightly at final size
          const finalW = headlineRow.getBoundingClientRect().width;
          if (finalW > innerW && finalW > 0) {
            const safeSize = Math.max(minWrappedFont, Math.floor(singleSize * ((innerW - 2) / finalW)));
            headlineEl.style.fontSize = `${safeSize}px`;
            headlineRow.style.gap = showSquare ? `${sqGapFor(safeSize)}px` : '0px';
            if (sqEl) {
              const s = sqSzFor(safeSize);
              sqEl.style.width = `${s}px`;
              sqEl.style.height = `${s}px`;
            }
          }
          return parseFloat(headlineEl.style.fontSize) || singleSize;
        }

        // 2. Long multi-word headline: wrap cleanly inside frame and auto-fit by binary search
        headlineRow.style.flexWrap = 'nowrap';
        headlineRow.style.alignItems = 'flex-end';
        headlineEl.classList.add('slide-body-line');
        headlineEl.style.whiteSpace = 'normal';
        headlineEl.style.wordBreak = 'normal';
        headlineEl.style.overflowWrap = 'break-word';

        let lo = minWrappedFont;
        let hi = Math.max(minWrappedFont, maxWrappedFont);
        let best = minWrappedFont;

        const applyWrappedSize = (fs) => {
          const s = sqSzFor(fs);
          const g = sqGapFor(fs);
          const sqRes = showSquare ? s + g : 0;
          headlineRow.style.gap = showSquare ? `${g}px` : '0px';
          headlineEl.style.fontSize = `${fs}px`;
          headlineEl.style.maxWidth = `${Math.max(40, innerW - sqRes)}px`;
          if (sqEl) {
            sqEl.style.width = `${s}px`;
            sqEl.style.height = `${s}px`;
            sqEl.style.marginBottom = `${Math.max(2, Math.round(fs * 0.08))}px`;
          }
        };

        for (let i = 0; i < 12 && lo <= hi; i++) {
          const mid = Math.floor((lo + hi) / 2);
          applyWrappedSize(mid);
          const rect = headlineEl.getBoundingClientRect();
          const rowRect = headlineRow.getBoundingClientRect();
          const fitsH = rect.height <= maxH + 1;
          const fitsW =
            rowRect.width <= innerW + 2 &&
            headlineEl.scrollWidth <= headlineEl.clientWidth + 2;
          if (fitsH && fitsW) {
            best = mid;
            lo = mid + 1;
          } else {
            hi = mid - 1;
          }
        }

        applyWrappedSize(best);
        return best;
      }

      function renderOverlay() {
        const state = latestState;
        if (!state) return;

        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;

        const minDim = Math.min(fw, fh);
        const isLandscape = fw / fh > 1.15;
        const palette = getPalette(state.bgMode);

        // Exact shared brand stroke & corner-loop frame geometry
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);
        const inset = Math.round(minDim * 0.068);
        const cornerSz = Math.round(inset * 0.48);
        const cornerOff = inset - cornerSz + redW;

        const padX = Math.round(inset + minDim * (isLandscape ? 0.055 : 0.06));
        const padTop = Math.round(inset + minDim * (isLandscape ? 0.055 : 0.068));
        const padBot = Math.round(inset + minDim * (isLandscape ? 0.048 : 0.05));
        const innerW = Math.max(80, fw - padX * 2);

        overlayEl.innerHTML = '';

        // 1. Corner-loop frame
        if (state.showRedFrame !== false) {
          const frameBox = document.createElement('div');
          frameBox.setAttribute('data-export-box', '');
          frameBox.style.cssText =
            `position:absolute;left:${inset}px;top:${inset}px;right:${inset}px;bottom:${inset}px;` +
            `border:${redW}px solid ${palette.frame};box-sizing:border-box;`;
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
              `border:${redW}px solid ${palette.frame};box-sizing:border-box;`;
            overlayEl.appendChild(c);
          }
        }

        const badgeText = (state.badgeText || '').trim().toUpperCase();
        const headline = (state.headline || '').trim().toUpperCase();
        const subCopy = (state.subCopy || '').trim();
        const footerLeft = (state.footerLeft || '').trim().toUpperCase();
        const ctaFooter = (state.ctaFooter || '').trim();
        const showSquare = state.showRedSquare !== false;
        const hasFooter = Boolean(footerLeft || ctaFooter);

        const footerReserve = hasFooter ? Math.round(minDim * 0.088) : 0;

        // 2. Main safe-area container
        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;` +
          `top:${padTop}px;bottom:${padBot + footerReserve}px;` +
          'display:flex;flex-direction:column;align-items:center;' +
          'box-sizing:border-box;';
        overlayEl.appendChild(inner);

        // 3. Top centered bordered pill
        let pillReserveH = 0;
        if (badgeText) {
          const pillWrap = document.createElement('div');
          pillWrap.style.cssText =
            'width:100%;display:flex;justify-content:center;flex-shrink:0;';

          const pillBox = document.createElement('div');
          pillBox.setAttribute('data-export-box', '');
          const pillFontSize = Math.max(10, Math.round(minDim * (isLandscape ? 0.032 : 0.028)));
          const pillPadY = Math.max(5, Math.round(pillFontSize * 0.36));
          const pillPadX = Math.max(12, Math.round(pillFontSize * 0.92));
          pillBox.style.cssText =
            `display:inline-flex;align-items:center;justify-content:center;max-width:100%;` +
            `border:${redW}px solid ${palette.pillBorder};box-sizing:border-box;` +
            `padding:${pillPadY}px ${pillPadX}px;`;

          const pillEl = document.createElement('span');
          pillEl.setAttribute('data-export-text', '');
          pillEl.textContent = badgeText;
          pillEl.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:700;` +
            `font-size:${pillFontSize}px;line-height:1.05;letter-spacing:0.11em;` +
            `color:${palette.pillText};text-align:center;white-space:nowrap;`;

          pillBox.appendChild(pillEl);
          pillWrap.appendChild(pillBox);
          inner.appendChild(pillWrap);

          // Shrink pill font if text exceeds available width
          const maxPillTextW = Math.max(40, innerW - pillPadX * 2 - redW * 2 - 4);
          const pRect = pillEl.getBoundingClientRect();
          if (pRect.width > maxPillTextW && pRect.width > 0) {
            const shrunk = Math.max(8, Math.floor(pillFontSize * (maxPillTextW / pRect.width)));
            pillEl.style.fontSize = `${shrunk}px`;
          }

          pillReserveH = pillWrap.getBoundingClientRect().height;
        }

        // 4. Center hero zone (Headline + accent square + Sub-copy)
        const centerZone = document.createElement('div');
        centerZone.style.cssText =
          'flex:1;width:100%;min-height:0;display:flex;flex-direction:column;' +
          'align-items:center;justify-content:center;overflow:hidden;';
        inner.appendChild(centerZone);

        const totalInnerH = Math.max(80, fh - padTop - padBot - footerReserve);
        const centerAvailH = Math.max(60, totalInnerH - pillReserveH - (badgeText ? Math.round(minDim * 0.024) : 0));

        let subEl = null;
        let subFontSize = Math.round(minDim * (isLandscape ? 0.048 : 0.044));
        const subGap = Math.round(minDim * (isLandscape ? 0.03 : 0.034));

        if (headline) {
          const headlineRow = document.createElement('div');
          headlineRow.style.cssText =
            'display:flex;justify-content:center;max-width:100%;flex-shrink:0;';

          const headlineEl = document.createElement('div');
          headlineEl.setAttribute('data-export-text', '');
          headlineEl.textContent = headline;
          headlineEl.style.cssText =
            `font-family:'Archivo',Arial,sans-serif;font-weight:800;` +
            `line-height:0.94;letter-spacing:-0.025em;` +
            `color:${palette.headline};text-align:center;`;
          headlineRow.appendChild(headlineEl);

          let sqEl = null;
          if (showSquare) {
            sqEl = document.createElement('span');
            sqEl.setAttribute('data-export-rect', '');
            sqEl.style.cssText =
              `display:inline-block;flex-shrink:0;background:${palette.square};`;
            headlineRow.appendChild(sqEl);
          }

          centerZone.appendChild(headlineRow);

          if (subCopy) {
            subEl = document.createElement('div');
            subEl.className = 'slide-body-line';
            subEl.setAttribute('data-export-text', '');
            subEl.textContent = subCopy;
            subEl.style.cssText =
              `font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;font-style:normal;` +
              `font-size:${subFontSize}px;line-height:1.28;letter-spacing:0.005em;` +
              `color:${palette.subCopy};text-align:center;max-width:88%;` +
              `margin-top:${subGap}px;flex-shrink:0;`;
            centerZone.appendChild(subEl);
          }

          // Reserve space for sub-copy before fitting headline
          const subReserve = subEl
            ? Math.min(Math.round(centerAvailH * 0.42), subEl.getBoundingClientRect().height + subGap)
            : 0;
          const maxHeadlineH = Math.max(36, centerAvailH - subReserve);

          fitHeadline(headlineRow, headlineEl, sqEl, showSquare, innerW, maxHeadlineH, minDim, isLandscape);

          // If sub-copy + fitted headline still exceeds centerAvailH, gently scale sub-copy down
          if (subEl) {
            const hRect = headlineRow.getBoundingClientRect();
            const availSubH = Math.max(24, centerAvailH - hRect.height - subGap);
            let sRect = subEl.getBoundingClientRect();
            const minSubFont = Math.max(12, Math.round(minDim * 0.026));
            while (sRect.height > availSubH + 1 && subFontSize > minSubFont) {
              subFontSize = Math.max(minSubFont, subFontSize - 2);
              subEl.style.fontSize = `${subFontSize}px`;
              sRect = subEl.getBoundingClientRect();
            }
          }
        } else if (subCopy) {
          subEl = document.createElement('div');
          subEl.className = 'slide-body-line';
          subEl.setAttribute('data-export-text', '');
          subEl.textContent = subCopy;
          subEl.style.cssText =
            `font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;font-style:normal;` +
            `font-size:${subFontSize}px;line-height:1.3;letter-spacing:0.005em;` +
            `color:${palette.subCopy};text-align:center;max-width:88%;flex-shrink:0;`;
          centerZone.appendChild(subEl);
        }

        // 5. Bottom footer row with crisp hairline rule
        if (hasFooter) {
          const footerTop = fh - padBot - Math.round(minDim * 0.056);
          const fRule = document.createElement('div');
          fRule.setAttribute('data-export-rect', '');
          fRule.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop}px;` +
            `height:${Math.max(1, Math.round(redW * 0.65))}px;background:${palette.rule};` +
            `opacity:${palette.isRedBg ? '0.85' : '0.75'};`;
          overlayEl.appendChild(fRule);

          const fRow = document.createElement('div');
          fRow.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;` +
            `top:${footerTop + Math.round(minDim * 0.016)}px;` +
            'display:flex;align-items:center;justify-content:space-between;gap:12px;';

          let fSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.025 : 0.022)));
          let fLeft = null;
          let fRight = null;

          if (footerLeft) {
            fLeft = document.createElement('span');
            fLeft.setAttribute('data-export-text', '');
            fLeft.textContent = footerLeft;
            fLeft.style.cssText =
              `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${fSize}px;` +
              `line-height:1.1;letter-spacing:0.08em;color:${palette.footerLeft};` +
              'white-space:nowrap;text-align:left;';
            fRow.appendChild(fLeft);
          }

          if (ctaFooter) {
            fRight = document.createElement('span');
            fRight.setAttribute('data-export-text', '');
            fRight.textContent = ctaFooter;
            fRight.style.cssText =
              `font-family:'Work Sans',sans-serif;font-weight:400;font-size:${fSize}px;` +
              `line-height:1.1;letter-spacing:0.02em;color:${palette.footerRight};` +
              `white-space:nowrap;text-align:right;${fLeft ? '' : 'margin-left:auto;'}`;
            fRow.appendChild(fRight);
          }

          overlayEl.appendChild(fRow);

          // Prevent footer overlap on narrow widths with long CTA copy
          const usedW =
            (fLeft ? fLeft.getBoundingClientRect().width : 0) +
            (fRight ? fRight.getBoundingClientRect().width : 0) +
            (fLeft && fRight ? 16 : 0);
          if (usedW > innerW && usedW > 0) {
            fSize = Math.max(8, Math.floor(fSize * (innerW / usedW)));
            if (fLeft) fLeft.style.fontSize = `${fSize}px`;
            if (fRight) fRight.style.fontSize = `${fSize}px`;
          }
        }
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
            solidBgEl.style.display = 'none';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.6)';
            frame._templateBg = { neonSeed: seedVal, overlay: 'rgba(12, 8, 9, 0.6)' };
          } else if (mode === 'FORGE Red (#ff2b06)') {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            solidBgEl.style.display = 'block';
            solidBgEl.style.backgroundColor = COLORS.red;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          } else if (mode === 'Dark (#0c0809)') {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            solidBgEl.style.display = 'block';
            solidBgEl.style.backgroundColor = COLORS.dark;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          } else if (mode === 'Uploaded image' && state.bgImage && state.bgImage.url) {
            const nbSeed = parseSeed(state.neonBorderSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${state.bgImage.url}")`;
            solidBgEl.style.display = 'none';
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.7)';
            frame._templateBg = {
              img: state.bgImage.img,
              overlay: 'rgba(12, 8, 9, 0.7)',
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
          window.FORGE.syncNeonBorderOverlay?.(frame);
        },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
