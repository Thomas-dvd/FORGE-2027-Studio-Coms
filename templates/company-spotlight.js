// Template "Company Spotlight" : Multi-slide company & ecosystem spotlight carousel
// Covers Knowunity, Shutterstock x AI, Women in AI, Eventbrite, Speaker #4 & #5 companies.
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
  const SLIDE_TYPES = ['Breakdown / Metrics', 'CTA End'];

  const PER_SLIDE_KEYS = [
    'slideType',
    'slideBgMode',
    'bgNeonSeed',
    'slideBgImage',
    'showNeonBorder',
    'neonBorderSeed',
    'slideHeader',
    'slideMetric',
    'slideBody',
    'showWatermark',
    'ctaHeadline',
    'ctaButton',
  ];

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function stripAccents(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function cleanFilenamePart(raw, fallback) {
    const cleaned = stripAccents(raw)
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    return cleaned || fallback;
  }

  function formatInlineMarkdown(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  function buildBodyLine(rawLine, fontSizePx) {
    const trimmed = String(rawLine || '').trim();
    const lineEl = document.createElement('div');
    lineEl.className = 'slide-body-line';
    lineEl.style.fontFamily = "'Work Sans', sans-serif";
    lineEl.style.color = COLORS.paper;
    lineEl.style.fontSize = `${fontSizePx}px`;
    lineEl.style.lineHeight = '1.4';
    lineEl.style.textAlign = 'justify';

    if (!trimmed) {
      lineEl.classList.add('is-empty');
      lineEl.style.height = `${Math.round(fontSizePx * 0.6)}px`;
      return lineEl;
    }

    lineEl.setAttribute('data-export-text', '');

    const bulletMatch = trimmed.match(/^[-*•]\s+(.*)$/);
    if (bulletMatch) {
      lineEl.classList.add('is-bullet');
      lineEl.style.display = 'block';
      lineEl.style.paddingLeft = `${Math.round(fontSizePx * 1.05)}px`;
      lineEl.style.textIndent = `-${Math.round(fontSizePx * 0.72)}px`;

      const bulletSpan = document.createElement('span');
      bulletSpan.textContent = '▪ ';
      bulletSpan.style.color = COLORS.red;
      bulletSpan.style.fontWeight = '700';
      bulletSpan.style.fontFamily = "'Work Sans', sans-serif";
      lineEl.appendChild(bulletSpan);

      const textSpan = document.createElement('span');
      textSpan.innerHTML = formatInlineMarkdown(bulletMatch[1]);
      textSpan.style.color = COLORS.paper;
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
    if (!el || !el.textContent.trim() || maxWidthPx <= 0) return;
    let size = parseFloat(el.style.fontSize) || 24;
    const prevWhiteSpace = el.style.whiteSpace;
    el.style.whiteSpace = 'nowrap';
    const rect = el.getBoundingClientRect();
    if (rect.width > maxWidthPx && rect.width > 0) {
      size = Math.max(minFontSizePx, size * (maxWidthPx / rect.width));
      el.style.fontSize = `${size}px`;
    }
    el.style.whiteSpace = prevWhiteSpace;
  }

  function appendCornerLoopFrame(parentEl, fw, fh, redW) {
    const inset = Math.round(Math.min(fw, fh) * 0.068);
    const cornerSz = Math.round(inset * 0.48);
    const cornerOff = inset - cornerSz + redW;

    const frameBox = document.createElement('div');
    frameBox.setAttribute('data-export-box', '');
    frameBox.style.cssText =
      `position:absolute;left:${inset}px;top:${inset}px;right:${inset}px;bottom:${inset}px;` +
      `border:${redW}px solid ${COLORS.red};box-sizing:border-box;`;
    parentEl.appendChild(frameBox);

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
        `position:absolute;${posCss}width:${cornerSz}px;height:${cornerSz}px;` +
        `border:${redW}px solid ${COLORS.red};box-sizing:border-box;`;
      parentEl.appendChild(c);
    }

    return inset;
  }

  const template = {
    id: 'company-spotlight',
    label: 'Company Spotlight',
    perSlideKeys: PER_SLIDE_KEYS,

    defaultSlideState() {
      return {
        slideType: 'Breakdown / Metrics',
        slideBgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        slideBgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        slideHeader: '',
        slideMetric: '',
        slideBody: '',
        showWatermark: true,
        ctaHeadline: '',
        ctaButton: '',
      };
    },

    defaultState() {
      return Object.assign(
        {
          activeSlide: 'main',
          slides: [],
          logoImage: null,
          showPhotoBorder: false,
          coverBgMode: 'FORGE Neon (generated)',
          coverNeonSeed: '4242',
          coverBgImage: null,
          coverShowNeonBorder: false,
          coverNeonBorderSeed: '4242',
          kicker: '',
          companyName: '',
          statusTag: '',
          showLine: true,
          showRedFrame: true,
        },
        this.defaultSlideState()
      );
    },

    fields: [
      {
        key: 'activeSlide',
        type: 'slides',
        mainLabel: 'Cover',
        maxSlides: 10,
        addLabel: '+ Add slide',
      },

      // Cover fields
      {
        key: 'logoImage',
        type: 'image',
        label: 'Company logo',
        adjustable: true,
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'showPhotoBorder',
        label: 'Red border around image',
        type: 'checkbox',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main' && Boolean(s.logoImage?.url),
      },
      {
        key: 'coverBgMode',
        type: 'select',
        label: 'Background',
        options: BG_MODES,
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'coverNeonSeed',
        type: 'seed',
        label: 'Neon background (seed)',
        buttonLabel: 'Generate new background',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' && s.coverBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'coverBgImage',
        type: 'image',
        label: 'Background image',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' && s.coverBgMode === 'Uploaded image',
      },
      {
        key: 'coverShowNeonBorder',
        type: 'checkbox',
        label: 'Neon border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' && s.coverBgMode === 'Uploaded image',
      },
      {
        key: 'coverNeonBorderSeed',
        type: 'seed',
        label: 'Neon border (seed)',
        buttonLabel: 'New border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' &&
          s.coverBgMode === 'Uploaded image' &&
          s.coverShowNeonBorder,
      },
      {
        key: 'kicker',
        type: 'text',
        label: 'Speaker / Kicker',
        placeholder: 'e.g. Company of Renaud Visage',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'companyName',
        type: 'text',
        label: 'Company name',
        placeholder: 'e.g. EVENTBRITE',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'statusTag',
        type: 'text',
        label: 'Status tag',
        placeholder: 'e.g. Ecosystem Spotlight',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'showLine',
        type: 'checkbox',
        label: 'Show red line',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'showRedFrame',
        type: 'checkbox',
        label: 'Show corner-loop frame',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },

      // Slide fields
      {
        key: 'slideType',
        type: 'select',
        label: 'Slide layout',
        options: SLIDE_TYPES,
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'slideBgMode',
        type: 'select',
        label: 'Background',
        options: BG_MODES,
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'bgNeonSeed',
        type: 'seed',
        label: 'Neon background (seed)',
        buttonLabel: 'Generate new background',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'slideBgImage',
        type: 'image',
        label: 'Background image',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideBgMode === 'Uploaded image',
      },
      {
        key: 'showNeonBorder',
        type: 'checkbox',
        label: 'Neon border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideBgMode === 'Uploaded image',
      },
      {
        key: 'neonBorderSeed',
        type: 'seed',
        label: 'Neon border (seed)',
        buttonLabel: 'New border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' &&
          s.slideBgMode === 'Uploaded image' &&
          s.showNeonBorder,
      },
      {
        key: 'slideHeader',
        type: 'text',
        label: 'Header text',
        placeholder: 'e.g. Key Metrics, The Story...',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'Breakdown / Metrics',
      },
      {
        key: 'slideMetric',
        type: 'text',
        label: 'Metric callout (optional)',
        placeholder: 'e.g. 15M+ USERS',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'Breakdown / Metrics',
      },
      {
        key: 'slideBody',
        type: 'textarea',
        rows: 6,
        label: 'Body / Breakdown',
        placeholder: 'Write your text here...\n• Key metric 1\n• Key metric 2',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'Breakdown / Metrics',
      },
      {
        key: 'showWatermark',
        type: 'checkbox',
        label: 'Show subtle logo watermark',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'Breakdown / Metrics',
      },
      {
        key: 'ctaHeadline',
        type: 'text',
        label: 'CTA Headline',
        placeholder: 'e.g. MEET THEM AT FORGE',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main' && s.slideType === 'CTA End',
      },
      {
        key: 'ctaButton',
        type: 'text',
        label: 'CTA Button text',
        placeholder: 'e.g. Get notified · forgeparis.com',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main' && s.slideType === 'CTA End',
      },
    ],

    getFilename(state, formatId) {
      const company = cleanFilenamePart(state.companyName, 'Company').slice(0, 32);
      const activeId = state.activeSlide || 'main';
      let slideLabel = 'main';
      if (activeId !== 'main' && Array.isArray(state.slides)) {
        const idx = state.slides.findIndex((s) => s.id === activeId);
        if (idx >= 0) slideLabel = `slide_${idx + 2}`;
      }
      return `FORGE_Spotlight_${company}_${slideLabel}_${formatId}.png`;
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

      // Shared background layer inserted before frame.firstChild
      const bgEl = document.createElement('div');
      bgEl.className = 'sponsor-bg-layer';
      bgEl.style.display = 'block';
      bgEl.innerHTML =
        '<canvas class="sponsor-neon-bg"></canvas><div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      // Draggable / zoomable company logo for Cover slide
      const coverLogoEl = document.createElement('img');
      coverLogoEl.className = 'sponsor-logo spotlight-cover-logo';
      coverLogoEl.setAttribute('data-export-img', '');
      coverLogoEl.setAttribute('draggable', 'false');
      coverLogoEl.alt = '';
      coverLogoEl.style.cssText =
        'position:absolute;left:50%;top:33%;transform:translate(-50%,-50%);' +
        'max-width:56%;max-height:24%;width:auto;height:auto;object-fit:contain;' +
        'display:none;cursor:grab;user-select:none;touch-action:none;z-index:3;';
      frame.appendChild(coverLogoEl);

      // Full-bleed layout overlay mounted on frame
      const overlayEl = document.createElement('div');
      overlayEl.className = 'spotlight-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      container.innerHTML = '';

      let latestState = null;
      let activeBgMode = 'FORGE Neon (generated)';
      let activeNeonSeed = 4242;

      function applyLogoTransform() {
        const logoData = latestState?.logoImage;
        if (!logoData) {
          coverLogoEl.style.transform = 'translate(-50%, -50%)';
          return;
        }
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        const zoom = logoData.zoom || 1;
        const px = (logoData.panX || 0) * fw;
        const py = (logoData.panY || 0) * fh;
        coverLogoEl.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px)) scale(${zoom})`;
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);
        if (latestState?.showPhotoBorder) {
          coverLogoEl.style.border = `${redW / zoom}px solid #ff2b06`;
          coverLogoEl.style.boxSizing = 'border-box';
          coverLogoEl.dataset.exportBorderWidth = String(redW);
        } else {
          coverLogoEl.style.border = 'none';
          delete coverLogoEl.dataset.exportBorderWidth;
        }
      }

      let logoDrag = null;
      const onLogoPointerDown = (e) => {
        if (!latestState?.logoImage || (latestState.activeSlide || 'main') !== 'main') return;
        e.preventDefault();
        e.stopPropagation();
        logoDrag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.logoImage.panX || 0,
          origY: latestState.logoImage.panY || 0,
        };
        coverLogoEl.classList.add('is-dragging');
        coverLogoEl.style.cursor = 'grabbing';
        coverLogoEl.setPointerCapture(e.pointerId);
      };

      const onLogoPointerMove = (e) => {
        if (!logoDrag || e.pointerId !== logoDrag.id || !latestState?.logoImage) return;
        e.stopPropagation();
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        latestState.logoImage.panX = logoDrag.origX + (e.clientX - logoDrag.startX) / fw;
        latestState.logoImage.panY = logoDrag.origY + (e.clientY - logoDrag.startY) / fh;
        applyLogoTransform();
      };

      const onLogoPointerEnd = (e) => {
        if (!logoDrag || e.pointerId !== logoDrag.id) return;
        e.stopPropagation();
        logoDrag = null;
        coverLogoEl.classList.remove('is-dragging');
        coverLogoEl.style.cursor = 'grab';
      };

      coverLogoEl.addEventListener('pointerdown', onLogoPointerDown);
      coverLogoEl.addEventListener('pointermove', onLogoPointerMove);
      coverLogoEl.addEventListener('pointerup', onLogoPointerEnd);
      coverLogoEl.addEventListener('pointercancel', onLogoPointerEnd);

      function renderCover(state, fw, fh, minDim, isLandscape, baseSizeRef, redW) {
        const showFrame = state.showRedFrame !== false;
        const inset = showFrame ? appendCornerLoopFrame(overlayEl, fw, fh, redW) : 0;
        const padX = Math.round(inset + minDim * (isLandscape ? 0.065 : 0.07));
        const innerW = Math.max(80, fw - padX * 2);

        // Draggable / zoomable company logo on Cover (centered top-third)
        if (state.logoImage && state.logoImage.url) {
          if (coverLogoEl.getAttribute('src') !== state.logoImage.url) {
            coverLogoEl.src = state.logoImage.url;
          }
          coverLogoEl.style.display = 'block';
          applyLogoTransform();
        } else {
          coverLogoEl.removeAttribute('src');
          coverLogoEl.style.display = 'none';
        }

        const kickerText = (state.kicker || '').trim();
        const companyText = stripAccents(state.companyName).trim().toUpperCase();
        const statusText = (state.statusTag || '').trim();
        const showLine = state.showLine !== false;

        // Lower-half typographic anchor (keeps top third clear for logo)
        const blockBottom = showFrame
          ? Math.round(inset + fh * (isLandscape ? 0.14 : 0.16))
          : Math.round(fh * (isLandscape ? 0.18 : 0.19));

        const stack = document.createElement('div');
        stack.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;bottom:${blockBottom}px;` +
          'display:flex;flex-direction:column;align-items:center;';
        overlayEl.appendChild(stack);

        if (kickerText) {
          const kickerEl = document.createElement('div');
          kickerEl.setAttribute('data-export-text', '');
          kickerEl.textContent = kickerText;
          const kSize = Math.round(minDim * (isLandscape ? 0.048 : 0.044));
          kickerEl.style.cssText =
            `font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;` +
            `font-size:${kSize}px;line-height:1.15;letter-spacing:0.015em;` +
            `color:${COLORS.cream};text-align:center;white-space:nowrap;` +
            `margin-bottom:${Math.round(minDim * 0.022)}px;`;
          stack.appendChild(kickerEl);
          shrinkSingleLineToFit(kickerEl, innerW, Math.max(12, Math.round(minDim * 0.026)));
        }

        if (companyText) {
          const nameSize = Math.round(baseSizeRef * (isLandscape ? 0.96 : 0.92));
          const sqSz = Math.max(6, Math.round(nameSize * 0.2));
          const gapPx = Math.round(nameSize * 0.1);

          const titleRow = document.createElement('div');
          titleRow.style.cssText =
            `display:flex;align-items:baseline;justify-content:center;gap:${gapPx}px;width:100%;`;

          const nameEl = document.createElement('div');
          nameEl.setAttribute('data-export-text', '');
          nameEl.textContent = companyText;
          nameEl.style.cssText =
            `font-family:'Archivo','Arial Narrow',Arial,sans-serif;font-weight:800;` +
            `font-size:${nameSize}px;line-height:0.92;letter-spacing:-0.03em;` +
            `color:${COLORS.paper};text-align:center;white-space:nowrap;flex-shrink:0;`;

          const sqEl = document.createElement('span');
          sqEl.setAttribute('data-export-rect', '');
          sqEl.style.cssText =
            `display:inline-block;flex-shrink:0;width:${sqSz}px;height:${sqSz}px;` +
            `background:${COLORS.red};`;

          titleRow.appendChild(nameEl);
          titleRow.appendChild(sqEl);
          stack.appendChild(titleRow);

          const availForName = Math.max(40, innerW - sqSz - gapPx);
          shrinkSingleLineToFit(nameEl, availForName, Math.max(18, Math.round(minDim * 0.055)));

          // Keep square proportional to final fitted font size
          const finalNameSize = parseFloat(nameEl.style.fontSize) || nameSize;
          const finalSqSz = Math.max(6, Math.round(finalNameSize * 0.2));
          sqEl.style.width = `${finalSqSz}px`;
          sqEl.style.height = `${finalSqSz}px`;
          titleRow.style.gap = `${Math.round(finalNameSize * 0.1)}px`;
        }

        // Boxed italic statusTag connected to horizontal red line
        if (statusText || showLine) {
          const lineLeftX = showFrame ? inset : 0;
          const lineRightX = showFrame ? inset : 0;
          const rowGapTop = Math.round(minDim * 0.036);
          const tagSize = Math.round(baseSizeRef * (isLandscape ? 0.56 : 0.52));

          // Measure stack height after layout by placing status row directly below stack bottom
          const stackRect = stack.getBoundingClientRect();
          const frameRect = frame.getBoundingClientRect();
          const rowTop = Math.round(stackRect.bottom - frameRect.top + rowGapTop);

          const statusRow = document.createElement('div');
          statusRow.style.cssText =
            `position:absolute;left:${lineLeftX}px;right:${lineRightX}px;top:${rowTop}px;` +
            'display:flex;align-items:center;justify-content:center;';

          const leftLine = document.createElement('span');
          leftLine.setAttribute('data-export-rect', '');
          leftLine.style.cssText =
            `flex:1;height:${redW}px;background:${COLORS.red};display:${showLine ? 'block' : 'none'};`;
          statusRow.appendChild(leftLine);

          if (statusText) {
            const box = document.createElement('span');
            box.setAttribute('data-export-box', '');
            box.style.cssText =
              `display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;` +
              `border:${redW}px solid ${showLine ? COLORS.red : 'transparent'};` +
              `padding:${Math.round(tagSize * 0.14)}px ${Math.round(tagSize * 0.34)}px ` +
              `${Math.round(tagSize * 0.2)}px ${Math.round(tagSize * 0.3)}px;` +
              'box-sizing:border-box;';

            const tagEl = document.createElement('span');
            tagEl.setAttribute('data-export-text', '');
            tagEl.textContent = statusText;
            tagEl.style.cssText =
              `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
              `font-size:${tagSize}px;line-height:1;letter-spacing:-0.015em;` +
              `color:${COLORS.red};text-align:center;white-space:nowrap;`;
            box.appendChild(tagEl);
            statusRow.appendChild(box);
          }

          const rightLine = document.createElement('span');
          rightLine.setAttribute('data-export-rect', '');
          rightLine.style.cssText =
            `flex:1;height:${redW}px;background:${COLORS.red};display:${showLine ? 'block' : 'none'};`;
          statusRow.appendChild(rightLine);

          overlayEl.appendChild(statusRow);
        }
      }

      function renderBreakdownSlide(state, fw, fh, minDim, isLandscape, baseSizeRef, redW) {
        coverLogoEl.style.display = 'none';

        const inset = state.showRedFrame !== false ? appendCornerLoopFrame(overlayEl, fw, fh, redW) : 0;
        const padX = Math.round(inset + minDim * (isLandscape ? 0.06 : 0.065));
        const padTop = Math.round(inset + minDim * (isLandscape ? 0.055 : 0.062));
        const padBot = Math.round(inset + minDim * 0.055);
        const innerW = Math.max(80, fw - padX * 2);

        // Optional subtle bottom-right logo watermark (behind text)
        if (state.showWatermark !== false && state.logoImage && state.logoImage.url) {
          const wm = document.createElement('img');
          wm.setAttribute('data-export-img', '');
          wm.setAttribute('draggable', 'false');
          wm.alt = '';
          wm.src = state.logoImage.url;
          const wmOffset = Math.round(inset + minDim * 0.045);
          wm.style.cssText =
            `position:absolute;right:${wmOffset}px;bottom:${wmOffset}px;` +
            `max-width:${isLandscape ? '28%' : '36%'};max-height:${isLandscape ? '26%' : '22%'};` +
            'width:auto;height:auto;object-fit:contain;opacity:0.16;pointer-events:none;z-index:0;';
          overlayEl.appendChild(wm);
        }

        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padTop}px;bottom:${padBot}px;` +
          'display:flex;flex-direction:column;justify-content:flex-start;z-index:1;box-sizing:border-box;';
        overlayEl.appendChild(inner);

        const headerText = (state.slideHeader || '').trim();
        const metricText = stripAccents(state.slideMetric).trim().toUpperCase();
        const rawBody = (state.slideBody || '').replace(/\r\n/g, '\n');
        const hasBody = Boolean(rawBody.trim());

        // Italic header + horizontal red rule
        if (headerText) {
          const hdrRow = document.createElement('div');
          hdrRow.style.cssText =
            `display:flex;align-items:center;gap:${Math.round(minDim * 0.024)}px;` +
            `width:100%;margin-bottom:${Math.round(minDim * 0.042)}px;flex-shrink:0;`;

          const hSize = Math.round(baseSizeRef * (isLandscape ? 0.5 : 0.46));
          const hdrEl = document.createElement('span');
          hdrEl.setAttribute('data-export-text', '');
          hdrEl.textContent = headerText;
          hdrEl.style.cssText =
            `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
            `font-size:${hSize}px;line-height:1.1;letter-spacing:-0.01em;` +
            `color:${COLORS.red};text-align:left;white-space:nowrap;flex-shrink:0;`;

          const hdrRule = document.createElement('span');
          hdrRule.setAttribute('data-export-rect', '');
          hdrRule.style.cssText = `flex:1;height:${redW}px;background:${COLORS.red};`;

          hdrRow.appendChild(hdrEl);
          hdrRow.appendChild(hdrRule);
          inner.appendChild(hdrRow);
        }

        // Optional oversized metric callout + red square
        if (metricText) {
          const mSize = Math.round(minDim * (isLandscape ? 0.145 : 0.135));
          const sqSz = Math.max(6, Math.round(mSize * 0.2));
          const gapPx = Math.round(mSize * 0.1);

          const mRow = document.createElement('div');
          mRow.style.cssText =
            `display:flex;align-items:baseline;justify-content:flex-start;gap:${gapPx}px;` +
            `width:100%;margin-bottom:${Math.round(minDim * 0.036)}px;flex-shrink:0;`;

          const mEl = document.createElement('div');
          mEl.setAttribute('data-export-text', '');
          mEl.textContent = metricText;
          mEl.style.cssText =
            `font-family:'Archivo','Arial Narrow',Arial,sans-serif;font-weight:800;` +
            `font-size:${mSize}px;line-height:0.94;letter-spacing:-0.03em;` +
            `color:${COLORS.paper};text-align:left;white-space:nowrap;flex-shrink:0;`;

          const mSq = document.createElement('span');
          mSq.setAttribute('data-export-rect', '');
          mSq.style.cssText =
            `display:inline-block;flex-shrink:0;width:${sqSz}px;height:${sqSz}px;background:${COLORS.red};`;

          mRow.appendChild(mEl);
          mRow.appendChild(mSq);
          inner.appendChild(mRow);

          shrinkSingleLineToFit(mEl, Math.max(40, innerW - sqSz - gapPx), Math.round(minDim * 0.055));
          const finalMSize = parseFloat(mEl.style.fontSize) || mSize;
          const finalSqSz = Math.max(6, Math.round(finalMSize * 0.2));
          mSq.style.width = `${finalSqSz}px`;
          mSq.style.height = `${finalSqSz}px`;
          mRow.style.gap = `${Math.round(finalMSize * 0.1)}px`;

          if (hasBody) {
            const metricRule = document.createElement('div');
            metricRule.setAttribute('data-export-rect', '');
            metricRule.style.cssText =
              `width:${Math.round(minDim * 0.16)}px;height:${redW}px;background:${COLORS.red};` +
              `margin-bottom:${Math.round(minDim * 0.034)}px;flex-shrink:0;`;
            inner.appendChild(metricRule);
          }
        }

        // Justified Work Sans 400 body with markdown + bullets
        if (hasBody) {
          const bodyFontSize = Math.max(10, Math.round(minDim * (isLandscape ? 0.035 : 0.034)));
          const bodyWrap = document.createElement('div');
          bodyWrap.style.cssText =
            `display:flex;flex-direction:column;gap:${Math.round(bodyFontSize * 0.48)}px;width:100%;`;
          for (const rawLine of rawBody.split('\n')) {
            bodyWrap.appendChild(buildBodyLine(rawLine, bodyFontSize));
          }
          inner.appendChild(bodyWrap);
        }
      }

      function renderCtaSlide(state, fw, fh, minDim, isLandscape, baseSizeRef, redW) {
        coverLogoEl.style.display = 'none';

        const inset = state.showRedFrame !== false ? appendCornerLoopFrame(overlayEl, fw, fh, redW) : 0;
        const padX = Math.round(inset + minDim * (isLandscape ? 0.07 : 0.075));
        const padTop = Math.round(inset + minDim * (isLandscape ? 0.06 : 0.065));
        const padBot = Math.round(inset + minDim * 0.055);
        const footerReserve = Math.round(minDim * 0.085);
        const innerW = Math.max(80, fw - padX * 2);

        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;` +
          `top:${padTop}px;bottom:${padBot + footerReserve}px;` +
          'display:flex;flex-direction:column;align-items:center;justify-content:center;' +
          `gap:${Math.round(minDim * 0.045)}px;box-sizing:border-box;`;
        overlayEl.appendChild(inner);

        // Centered company logo if uploaded
        if (state.logoImage && state.logoImage.url) {
          const logoImg = document.createElement('img');
          logoImg.setAttribute('data-export-img', '');
          logoImg.setAttribute('draggable', 'false');
          logoImg.alt = '';
          logoImg.src = state.logoImage.url;
          logoImg.style.cssText =
            `max-width:${isLandscape ? '36%' : '46%'};max-height:${Math.round(fh * 0.2)}px;` +
            'width:auto;height:auto;object-fit:contain;pointer-events:none;flex-shrink:0;';
          inner.appendChild(logoImg);
        }

        // Auto-fitted Archivo 800 ctaHeadline + red square
        const headlineText = stripAccents(state.ctaHeadline).trim().toUpperCase();
        if (headlineText) {
          const hSize = Math.round(baseSizeRef * (isLandscape ? 0.78 : 0.76));
          const sqSz = Math.max(6, Math.round(hSize * 0.2));
          const gapPx = Math.round(hSize * 0.1);

          const hRow = document.createElement('div');
          hRow.style.cssText =
            `display:flex;align-items:baseline;justify-content:center;gap:${gapPx}px;width:100%;flex-shrink:0;`;

          const hEl = document.createElement('div');
          hEl.setAttribute('data-export-text', '');
          hEl.textContent = headlineText;
          hEl.style.cssText =
            `font-family:'Archivo','Arial Narrow',Arial,sans-serif;font-weight:800;` +
            `font-size:${hSize}px;line-height:0.94;letter-spacing:-0.025em;` +
            `color:${COLORS.paper};text-align:center;white-space:nowrap;flex-shrink:0;`;

          const sqEl = document.createElement('span');
          sqEl.setAttribute('data-export-rect', '');
          sqEl.style.cssText =
            `display:inline-block;flex-shrink:0;width:${sqSz}px;height:${sqSz}px;background:${COLORS.red};`;

          hRow.appendChild(hEl);
          hRow.appendChild(sqEl);
          inner.appendChild(hRow);

          shrinkSingleLineToFit(hEl, Math.max(40, innerW - sqSz - gapPx), Math.round(minDim * 0.045));
          const finalHSize = parseFloat(hEl.style.fontSize) || hSize;
          const finalSqSz = Math.max(6, Math.round(finalHSize * 0.2));
          sqEl.style.width = `${finalSqSz}px`;
          sqEl.style.height = `${finalSqSz}px`;
          hRow.style.gap = `${Math.round(finalHSize * 0.1)}px`;
        }

        // Red-bordered ctaButton pill
        const btnText = (state.ctaButton || '').trim();
        if (btnText) {
          const btnFontSize = Math.max(11, Math.round(minDim * (isLandscape ? 0.036 : 0.033)));
          const btnBox = document.createElement('div');
          btnBox.setAttribute('data-export-box', '');
          btnBox.style.cssText =
            `display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;` +
            `border:${redW}px solid ${COLORS.red};` +
            `padding:${Math.round(btnFontSize * 0.6)}px ${Math.round(btnFontSize * 1.25)}px;` +
            'box-sizing:border-box;max-width:100%;';

          const btnLabel = document.createElement('span');
          btnLabel.setAttribute('data-export-text', '');
          btnLabel.textContent = btnText;
          btnLabel.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:700;` +
            `font-size:${btnFontSize}px;line-height:1.1;letter-spacing:0.04em;` +
            `color:${COLORS.paper};text-align:center;white-space:nowrap;`;

          btnBox.appendChild(btnLabel);
          inner.appendChild(btnBox);

          shrinkSingleLineToFit(
            btnLabel,
            Math.max(40, innerW - Math.round(btnFontSize * 2.5) - redW * 2),
            Math.max(9, Math.round(minDim * 0.02))
          );
        }

        // Bottom signature line
        const footerTop = fh - padBot - Math.round(minDim * 0.052);
        const fRule = document.createElement('div');
        fRule.setAttribute('data-export-rect', '');
        fRule.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop}px;` +
          `height:${Math.max(1, Math.round(redW * 0.65))}px;background:${COLORS.red};opacity:0.75;`;
        overlayEl.appendChild(fRule);

        const fText = document.createElement('div');
        fText.setAttribute('data-export-text', '');
        fText.textContent = 'FORGE PARIS 2027 · April 24–25';
        const fSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.025 : 0.023)));
        fText.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;` +
          `top:${footerTop + Math.round(minDim * 0.018)}px;` +
          `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${fSize}px;` +
          `line-height:1.1;letter-spacing:0.08em;color:${COLORS.cream};` +
          'text-align:center;white-space:nowrap;';
        overlayEl.appendChild(fText);
      }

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

        overlayEl.innerHTML = '';

        const isCover = (state.activeSlide || 'main') === 'main';
        if (isCover) {
          renderCover(state, fw, fh, minDim, isLandscape, baseSizeRef, redW);
        } else if (state.slideType === 'CTA End') {
          renderCtaSlide(state, fw, fh, minDim, isLandscape, baseSizeRef, redW);
        } else {
          renderBreakdownSlide(state, fw, fh, minDim, isLandscape, baseSizeRef, redW);
        }
      }

      function layout() {
        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;

        if (activeBgMode === 'FORGE Neon (generated)' && window.FORGE.renderNeonBackground) {
          neonCanvas.width = Math.max(1, Math.round(fw));
          neonCanvas.height = Math.max(1, Math.round(fh));
          window.FORGE.renderNeonBackground(neonCanvas, activeNeonSeed);
        }

        renderOverlay();
        window.FORGE.syncNeonBorderOverlay?.(frame);
      }

      return {
        update(state) {
          latestState = state;
          const isCover = (state.activeSlide || 'main') === 'main';

          const bgMode = isCover ? state.coverBgMode : state.slideBgMode;
          const neonSeedRaw = isCover ? state.coverNeonSeed : state.bgNeonSeed;
          const bgImgObj = isCover ? state.coverBgImage : state.slideBgImage;
          const showNb = isCover ? state.coverShowNeonBorder : state.showNeonBorder;
          const nbSeedRaw = isCover ? state.coverNeonBorderSeed : state.neonBorderSeed;

          activeBgMode = bgMode || 'FORGE Neon (generated)';
          activeNeonSeed = parseSeed(neonSeedRaw);

          if (activeBgMode === 'FORGE Neon (generated)') {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.6)';
            frame._templateBg = { neonSeed: activeNeonSeed, overlay: 'rgba(12, 8, 9, 0.6)' };
          } else if (activeBgMode === 'Uploaded image' && bgImgObj && bgImgObj.url) {
            const nbSeed = parseSeed(nbSeedRaw);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${bgImgObj.url}")`;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.78)';
            frame._templateBg = {
              img: bgImgObj.img,
              overlay: 'rgba(12, 8, 9, 0.78)',
              neonBorder: showNb ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            bgEl.style.display = 'none';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          }

          layout();
        },
        rerender() {
          layout();
        },
        destroy() {
          coverLogoEl.removeEventListener('pointerdown', onLogoPointerDown);
          coverLogoEl.removeEventListener('pointermove', onLogoPointerMove);
          coverLogoEl.removeEventListener('pointerup', onLogoPointerEnd);
          coverLogoEl.removeEventListener('pointercancel', onLogoPointerEnd);
          bgEl.remove();
          coverLogoEl.remove();
          overlayEl.remove();
          frame._templateBg = null;
          window.FORGE.syncNeonBorderOverlay?.(frame);
          frame.classList.remove('no-edge-fade');
          frame._disableEdgeFade = false;
        },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
