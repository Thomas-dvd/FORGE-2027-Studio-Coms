// Template "Editorial Carousel": Cover + multi-slide editorial carousel (Content, Stat Callout, CTA End).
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
  const SLIDE_TYPES = ['Stat Callout', 'CTA End'];

  const PER_SLIDE_KEYS = [
    'slideType',
    'slideBgMode',
    'bgNeonSeed',
    'slideBgImage',
    'showNeonBorder',
    'neonBorderSeed',
    'slideHeader',
    'slideStat',
    'slideBody',
    'slideBodyAlign',
    'slidePhoto',
    'ctaHeadline',
    'ctaButton',
  ];

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function cleanFilename(raw, fallback) {
    const cleaned = String(raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '');
    return cleaned || fallback;
  }

  function escapeHtml(s) {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function formatInlineMarkdown(s) {
    return escapeHtml(s)
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  function renderMarkdownBodyHtml(rawBody) {
    const lines = rawBody.split('\n');
    return lines
      .map((line) => {
        const trimmed = line.trimStart();
        if (!trimmed) {
          return '<span class="slide-body-line is-empty"></span>';
        }
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          const content = trimmed.slice(2);
          return `<span class="slide-body-line is-bullet" data-export-text><span style="color:${COLORS.red};font-weight:700;">• </span>${formatInlineMarkdown(content)}</span>`;
        }
        return `<span class="slide-body-line" data-export-text>${formatInlineMarkdown(line)}</span>`;
      })
      .join('');
  }

  function fitHeadlineSize(el, container, maxWidthPx, maxHeightPx, startPx, minPx, squareExtraW) {
    if (!el || !el.textContent.trim()) return startPx;
    let size = startPx;
    const availW = Math.max(40, maxWidthPx - (squareExtraW || 0));
    el.style.fontSize = `${size}px`;

    // Fast shrink loop for oversized single-line or wrapped display headlines
    for (let i = 0; i < 24; i++) {
      const rect = el.getBoundingClientRect();
      const fitsW = rect.width <= availW + 1;
      const fitsH = !maxHeightPx || rect.height <= maxHeightPx + 1;
      if ((fitsW && fitsH) || size <= minPx) break;
      const ratioW = rect.width > availW ? availW / rect.width : 1;
      const ratioH = maxHeightPx && rect.height > maxHeightPx ? maxHeightPx / rect.height : 1;
      const factor = Math.min(0.92, Math.max(0.55, Math.min(ratioW, ratioH) * 0.96));
      size = Math.max(minPx, size * factor);
      el.style.fontSize = `${size}px`;
      // Also shrink inline container metrics if needed
      if (container && squareExtraW) {
        el.dataset.fittedSize = String(size);
      }
    }
    return size;
  }

  const template = {
    id: 'editorial-carousel',
    label: 'Editorial Carousel',
    perSlideKeys: PER_SLIDE_KEYS,

    defaultSlideState() {
      return {
        slideType: 'Stat Callout',
        slideBgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        slideBgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        slideHeader: '',
        slideStat: '',
        slideBody: '',
        slideBodyAlign: 'Top',
        slidePhoto: null,
        ctaHeadline: '',
        ctaButton: '',
      };
    },

    defaultState() {
      return Object.assign(
        {
          activeSlide: 'main',
          slides: [],
          coverBgMode: 'FORGE Neon (generated)',
          coverNeonSeed: '4242',
          coverBgImage: null,
          coverShowNeonBorder: false,
          coverNeonBorderSeed: '4242',
          coverKicker: '',
          coverTitle: '',
          coverSubheadline: '',
          footerLeft: 'FORGE PARIS 2027',
          footerRight: 'April 24–25 · forgeparis.com',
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

      // --- Cover fields ---
      {
        key: 'coverBgMode',
        label: 'Background',
        type: 'select',
        options: BG_MODES,
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'coverNeonSeed',
        label: 'Neon background (seed)',
        type: 'seed',
        buttonLabel: 'Generate new background',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' && s.coverBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'coverBgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' && s.coverBgMode === 'Uploaded image',
      },
      {
        key: 'coverShowNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' && s.coverBgMode === 'Uploaded image',
      },
      {
        key: 'coverNeonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' &&
          s.coverBgMode === 'Uploaded image' &&
          s.coverShowNeonBorder,
      },
      {
        key: 'coverKicker',
        label: 'Kicker / Tag',
        type: 'text',
        placeholder: 'e.g. STANFORD ASES FRANCE · 2027',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'coverTitle',
        label: 'Cover title',
        type: 'text',
        placeholder: 'e.g. 5 SIGNATURE FORMATS',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'coverSubheadline',
        label: 'Subheadline',
        type: 'text',
        placeholder: 'Short intro line below the title...',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'footerLeft',
        label: 'Footer (left)',
        type: 'text',
        placeholder: 'FORGE PARIS 2027',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'footerRight',
        label: 'Footer (right)',
        type: 'text',
        placeholder: 'April 24–25 · forgeparis.com',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'showRedFrame',
        label: 'Show editorial frame',
        type: 'checkbox',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },

      // --- Slide fields ---
      {
        key: 'slideType',
        label: 'Slide layout',
        type: 'select',
        options: SLIDE_TYPES,
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'slideBgMode',
        label: 'Background',
        type: 'select',
        options: BG_MODES,
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'bgNeonSeed',
        label: 'Neon background (seed)',
        type: 'seed',
        buttonLabel: 'Generate new background',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'slideBgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideBgMode === 'Uploaded image',
      },
      {
        key: 'showNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideBgMode === 'Uploaded image',
      },
      {
        key: 'neonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' &&
          s.slideBgMode === 'Uploaded image' &&
          s.showNeonBorder,
      },
      {
        key: 'slideHeader',
        label: 'Header text',
        type: 'text',
        placeholder: 'e.g. Why FORGE?, 01 / Pitch Fire...',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType !== 'CTA End',
      },
      {
        key: 'slideStat',
        label: 'Stat / Highlight',
        type: 'text',
        placeholder: 'e.g. ~50 VCs, 30 STARTUPS',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'Stat Callout',
      },
      {
        key: 'slideBody',
        label: 'Body text',
        type: 'textarea',
        rows: 6,
        placeholder: 'Write your text here...\n• Bullet point 1\n• Bullet point 2',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType !== 'CTA End',
      },
      {
        key: 'slideBodyAlign',
        label: 'Text alignment',
        type: 'segmented',
        options: ['Top', 'Bottom'],
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && (s.slideType || 'Content') === 'Content',
      },
      {
        key: 'slidePhoto',
        label: 'Photo (optional)',
        type: 'image',
        adjustable: true,
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && (s.slideType || 'Content') === 'Content',
      },
      {
        key: 'ctaHeadline',
        label: 'CTA Headline',
        type: 'text',
        placeholder: 'e.g. READY TO BUILD?',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'CTA End',
      },
      {
        key: 'ctaButton',
        label: 'CTA Button text',
        type: 'text',
        placeholder: 'e.g. Apply at forgeparis.com',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' && s.slideType === 'CTA End',
      },
    ],

    getFilename(state, formatId) {
      const title = cleanFilename(state.coverTitle, 'Carousel').slice(0, 32);
      const activeId = state.activeSlide || 'main';
      let slideLabel = 'main';
      if (activeId !== 'main' && Array.isArray(state.slides)) {
        const idx = state.slides.findIndex((s) => s.id === activeId);
        if (idx >= 0) slideLabel = `slide_${idx + 2}`;
      }
      return `FORGE_Editorial_${title}_${slideLabel}_${formatId}.png`;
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

      // Background layer (reuses .sponsor-bg-layer convention)
      const bgEl = document.createElement('div');
      bgEl.className = 'sponsor-bg-layer';
      bgEl.style.display = 'block';
      bgEl.innerHTML =
        '<canvas class="sponsor-neon-bg"></canvas><div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      // Optional draggable/zoomable photo for Content slides
      const slidePhotoEl = document.createElement('img');
      slidePhotoEl.className = 'editorial-carousel-photo';
      slidePhotoEl.setAttribute('data-export-img', '');
      slidePhotoEl.setAttribute('draggable', 'false');
      slidePhotoEl.alt = '';
      slidePhotoEl.style.cssText =
        'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);' +
        'max-width:74%;max-height:60%;width:auto;height:auto;object-fit:contain;' +
        'display:none;z-index:2;cursor:grab;user-select:none;touch-action:none;';
      frame.appendChild(slidePhotoEl);

      // Full-bleed overlay container for vector lines, frames, and text
      const overlayEl = document.createElement('div');
      overlayEl.className = 'editorial-carousel-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:3;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      container.innerHTML = '';

      let latestState = null;
      const slideExitYs = {};

      function applyPhotoTransform() {
        const photoData = latestState?.slidePhoto;
        if (!photoData) {
          slidePhotoEl.style.transform = 'translate(-50%, -50%)';
          return;
        }
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        const zoom = photoData.zoom || 1;
        const px = (photoData.panX || 0) * fw;
        const py = (photoData.panY || 0) * fh;
        slidePhotoEl.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px)) scale(${zoom})`;
      }

      let photoDrag = null;
      slidePhotoEl.addEventListener('pointerdown', (e) => {
        if (!latestState) return;
        const isContentSlide =
          (latestState.activeSlide || 'main') !== 'main' &&
          (latestState.slideType || 'Content') === 'Content';
        if (!isContentSlide || !latestState.slidePhoto) return;
        e.preventDefault();
        e.stopPropagation();
        photoDrag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.slidePhoto.panX || 0,
          origY: latestState.slidePhoto.panY || 0,
        };
        slidePhotoEl.style.cursor = 'grabbing';
        slidePhotoEl.setPointerCapture(e.pointerId);
      });

      slidePhotoEl.addEventListener('pointermove', (e) => {
        if (!photoDrag || e.pointerId !== photoDrag.id || !latestState?.slidePhoto) return;
        e.stopPropagation();
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        latestState.slidePhoto.panX = photoDrag.origX + (e.clientX - photoDrag.startX) / fw;
        latestState.slidePhoto.panY = photoDrag.origY + (e.clientY - photoDrag.startY) / fh;
        applyPhotoTransform();
      });

      const endPhotoDrag = (e) => {
        if (!photoDrag || e.pointerId !== photoDrag.id) return;
        e.stopPropagation();
        photoDrag = null;
        slidePhotoEl.style.cursor = 'grab';
      };
      slidePhotoEl.addEventListener('pointerup', endPhotoDrag);
      slidePhotoEl.addEventListener('pointercancel', endPhotoDrag);

      function appendCornerLoopFrame(fw, fh, redW) {
        const inset = Math.round(Math.min(fw, fh) * 0.068);
        const cornerSz = Math.round(inset * 0.48);
        const cornerOff = inset - cornerSz + redW;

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

        return inset;
      }

      function createCenteredKicker(text, minDim, isLandscape, redW) {
        const row = document.createElement('div');
        row.style.cssText =
          `display:flex;align-items:center;justify-content:center;gap:${Math.round(minDim * 0.024)}px;` +
          `width:100%;margin-bottom:${Math.round(minDim * 0.036)}px;`;

        const leftLine = document.createElement('span');
        leftLine.setAttribute('data-export-rect', '');
        leftLine.style.cssText = `flex:1;height:${redW}px;background:${COLORS.red};`;

        const tag = document.createElement('span');
        tag.setAttribute('data-export-text', '');
        tag.textContent = text;
        tag.style.cssText =
          `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
          `font-size:${Math.round(minDim * (isLandscape ? 0.044 : 0.037))}px;` +
          `line-height:1.1;letter-spacing:0.04em;text-align:center;white-space:nowrap;` +
          `color:${COLORS.red};`;

        const rightLine = document.createElement('span');
        rightLine.setAttribute('data-export-rect', '');
        rightLine.style.cssText = `flex:1;height:${redW}px;background:${COLORS.red};`;

        row.appendChild(leftLine);
        row.appendChild(tag);
        row.appendChild(rightLine);
        return row;
      }

      function createDisplayHeadlineWithSquare(text, maxWidthPx, maxHeightPx, startSizePx, minSizePx) {
        const row = document.createElement('div');
        row.style.cssText =
          `display:flex;align-items:baseline;justify-content:center;width:100%;` +
          `gap:${Math.round(startSizePx * 0.14)}px;`;

        const heading = document.createElement('div');
        heading.className = 'slide-body-line';
        heading.setAttribute('data-export-text', '');
        heading.textContent = text;
        heading.style.cssText =
          `font-family:'Archivo','Arial Narrow',Arial,sans-serif;font-weight:800;` +
          `font-size:${Math.round(startSizePx)}px;line-height:0.95;letter-spacing:-0.025em;` +
          `text-align:center;color:${COLORS.paper};white-space:pre-wrap;word-break:break-word;` +
          `max-width:${Math.max(40, Math.round(maxWidthPx - startSizePx * 0.34))}px;`;

        const sq = document.createElement('span');
        sq.setAttribute('data-export-rect', '');
        const initSq = Math.max(6, Math.round(startSizePx * 0.2));
        sq.style.cssText =
          `display:inline-block;flex-shrink:0;width:${initSq}px;height:${initSq}px;` +
          `background:${COLORS.red};`;

        row.appendChild(heading);
        row.appendChild(sq);

        return {
          row,
          fit() {
            const fitted = fitHeadlineSize(
              heading,
              row,
              maxWidthPx,
              maxHeightPx,
              startSizePx,
              minSizePx,
              startSizePx * 0.34
            );
            const sqSz = Math.max(6, Math.round(fitted * 0.2));
            sq.style.width = `${sqSz}px`;
            sq.style.height = `${sqSz}px`;
            row.style.gap = `${Math.max(4, Math.round(fitted * 0.14))}px`;
          },
        };
      }

      function appendFooterBar(fw, fh, padX, padY, minDim, isLandscape, redW, leftText, rightText) {
        if (!leftText && !rightText) return;
        const footerTop = fh - padY - Math.round(minDim * 0.068);
        const fRule = document.createElement('div');
        fRule.setAttribute('data-export-rect', '');
        fRule.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop}px;` +
          `height:${Math.max(1, Math.round(redW * 0.65))}px;background:${COLORS.red};opacity:0.75;`;
        overlayEl.appendChild(fRule);

        const fRow = document.createElement('div');
        fRow.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;` +
          `top:${footerTop + Math.round(minDim * 0.018)}px;` +
          'display:flex;align-items:center;justify-content:space-between;gap:12px;';

        const fSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.025 : 0.023)));

        const leftEl = document.createElement('span');
        leftEl.className = 'slide-body-line';
        leftEl.setAttribute('data-export-text', '');
        leftEl.textContent = leftText;
        leftEl.style.cssText =
          `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${fSize}px;` +
          `line-height:1.1;letter-spacing:0.08em;color:${COLORS.paper};white-space:nowrap;text-align:left;`;
        fRow.appendChild(leftEl);

        if (rightText) {
          const rightEl = document.createElement('span');
          rightEl.setAttribute('data-export-text', '');
          rightEl.textContent = rightText;
          rightEl.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:400;font-size:${fSize}px;` +
            `line-height:1.1;color:${COLORS.cream};white-space:nowrap;text-align:right;`;
          fRow.appendChild(rightEl);
        }
        overlayEl.appendChild(fRow);
      }

      function renderCover(state, fw, fh, baseSizeRef, redW) {
        const minDim = Math.min(fw, fh);
        const isLandscape = fw / fh > 1.15;
        const padX = Math.round(fw * (isLandscape ? 0.095 : 0.11));
        const padY = Math.round(fh * (isLandscape ? 0.105 : 0.095));

        if (state.showRedFrame !== false) {
          appendCornerLoopFrame(fw, fh, redW);
        }

        const kicker = (state.coverKicker || '').trim().toUpperCase();
        const title = (state.coverTitle || '').trim().toUpperCase();
        const sub = (state.coverSubheadline || '').trim();
        const footerLeft = (state.footerLeft || '').trim().toUpperCase();
        const footerRight = (state.footerRight || '').trim();

        const footerReserve = footerLeft || footerRight ? Math.round(minDim * 0.11) : 0;
        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padY}px;bottom:${padY + footerReserve}px;` +
          'display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;';
        overlayEl.appendChild(inner);

        const innerW = Math.max(80, fw - padX * 2);

        if (kicker) {
          inner.appendChild(createCenteredKicker(kicker, minDim, isLandscape, redW));
        }

        let headlineCtrl = null;
        if (title) {
          const startSize = minDim * (isLandscape ? 0.14 : 0.135);
          const minSize = Math.round(minDim * 0.052);
          headlineCtrl = createDisplayHeadlineWithSquare(
            title,
            innerW,
            Math.max(80, (fh - padY * 2 - footerReserve) * 0.5),
            startSize,
            minSize
          );
          headlineCtrl.row.style.marginBottom = `${Math.round(minDim * 0.032)}px`;
          inner.appendChild(headlineCtrl.row);
        }

        if (sub) {
          const subEl = document.createElement('div');
          subEl.className = 'slide-body-line';
          subEl.setAttribute('data-export-text', '');
          subEl.textContent = sub;
          subEl.style.cssText =
            `font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;` +
            `font-size:${Math.round(minDim * (isLandscape ? 0.054 : 0.048))}px;` +
            `line-height:1.28;letter-spacing:0.005em;text-align:center;color:${COLORS.cream};` +
            `white-space:pre-wrap;word-break:break-word;max-width:${isLandscape ? '80%' : '88%'};`;
          inner.appendChild(subEl);
        }

        if (headlineCtrl) headlineCtrl.fit();

        appendFooterBar(fw, fh, padX, padY, minDim, isLandscape, redW, footerLeft, footerRight);
      }

      function renderContentSlide(state, fw, fh, baseSizeRef, redW, activeId) {
        const slides = Array.isArray(state.slides) ? state.slides : [];
        const activeIdx = slides.findIndex((s) => s.id === activeId);
        const isFirstSlide = activeIdx === 0;
        const isLastSlide = slides.length > 0 && activeIdx === slides.length - 1;
        const prevSlideId = activeIdx > 0 ? slides[activeIdx - 1].id : null;
        const isBottom = (state.slideBodyAlign || 'Top') === 'Bottom';

        const xCorner = fw * 0.08;
        const yTop = fw * 0.08;
        const xRight = fw - fw * 0.08;
        const yBottom = fh - fw * 0.08;
        const bodyGap = fw * 0.05;

        // Render body first to measure frame height
        const rawBody = (state.slideBody || '').replace(/\r\n/g, '\n');
        const hasBody = Boolean(rawBody.trim());

        const bodyEl = document.createElement('div');
        bodyEl.className = 'slide-body-wrap';
        bodyEl.style.zIndex = '4';
        overlayEl.appendChild(bodyEl);

        if (!hasBody) {
          bodyEl.style.display = 'none';
        } else {
          const bodyFontSize = Math.max(9, Math.min(fw * 0.025, fh * 0.021));
          bodyEl.style.left = `${xCorner + bodyGap}px`;
          bodyEl.style.right = `${fw - xRight + bodyGap}px`;
          bodyEl.style.top = `${yTop + bodyGap}px`;
          bodyEl.style.bottom = `${fh - yBottom + bodyGap}px`;
          bodyEl.style.fontSize = `${bodyFontSize}px`;
          bodyEl.style.justifyContent = isBottom ? 'flex-end' : 'flex-start';
          bodyEl.style.display = 'flex';
          bodyEl.innerHTML = renderMarkdownBodyHtml(rawBody);
        }

        // Dynamic box top/bottom wrapping around body text
        let yFrameTop = yTop;
        let yFrameBottom = yBottom;
        if (isBottom) {
          if (hasBody && bodyEl.firstElementChild) {
            const frameRect = frame.getBoundingClientRect();
            const firstLineRect = bodyEl.firstElementChild.getBoundingClientRect();
            const bodyTop = firstLineRect.top - frameRect.top;
            yFrameTop = Math.max(yTop, Math.min(yBottom - fw * 0.08, bodyTop - bodyGap));
          } else {
            yFrameTop = Math.max(yTop, yBottom - fw * 0.25);
          }
        } else {
          if (hasBody && bodyEl.lastElementChild) {
            const frameRect = frame.getBoundingClientRect();
            const lastLineRect = bodyEl.lastElementChild.getBoundingClientRect();
            const bodyBottom = lastLineRect.bottom - frameRect.top;
            yFrameBottom = Math.min(yBottom, Math.max(yTop + fw * 0.08, bodyBottom + bodyGap));
          } else {
            yFrameBottom = Math.min(yBottom, yTop + fw * 0.25);
          }
        }

        // Entry height from left edge: Slide 2 enters at fh - fw * 0.08; Slide 3+ uses prev yOut
        let yIn = fh - fw * 0.08;
        if (!isFirstSlide) {
          yIn =
            prevSlideId && typeof slideExitYs[prevSlideId] === 'number'
              ? slideExitYs[prevSlideId]
              : yTop;
        }

        // Exit height to right edge: corner farthest vertically from yIn
        const yOut =
          Math.abs(yIn - yFrameTop) >= Math.abs(yIn - yFrameBottom) ? yFrameTop : yFrameBottom;

        if (activeId && activeId !== 'main') {
          slideExitYs[activeId] = yOut;
        }

        const makeSeg = (left, top, width, height) => {
          const seg = document.createElement('div');
          seg.setAttribute('data-export-rect', '');
          seg.style.cssText =
            `position:absolute;background:${COLORS.red};` +
            `left:${left}px;top:${top}px;width:${width}px;height:${height}px;`;
          overlayEl.insertBefore(seg, bodyEl);
          return seg;
        };

        // Entry segment from left edge to xCorner
        makeSeg(0, yIn - redW / 2, xCorner + redW / 2, redW);

        // Left vertical segment connecting yIn to [yFrameTop, yFrameBottom]
        const vTop = Math.min(yFrameTop, yIn);
        const vBottom = Math.max(yFrameBottom, yIn);
        makeSeg(xCorner - redW / 2, vTop - redW / 2, redW, Math.max(0, vBottom - vTop) + redW);

        // Right vertical segment closing the frame
        makeSeg(xRight - redW / 2, yFrameTop - redW / 2, redW, Math.max(0, yFrameBottom - yFrameTop) + redW);

        // Bottom horizontal segment
        makeSeg(xCorner - redW / 2, yFrameBottom - redW / 2, Math.max(0, xRight - xCorner) + redW, redW);

        // Exit segment to right edge (hidden on last slide)
        if (!isLastSlide) {
          makeSeg(xRight - redW / 2, yOut - redW / 2, Math.max(0, fw - xRight) + redW / 2 + 2, redW);
        }

        // Top horizontal segment interrupted by right-aligned italic slideHeader
        const headerText = (state.slideHeader || '').trim();
        if (!headerText) {
          makeSeg(xCorner - redW / 2, yFrameTop - redW / 2, Math.max(0, xRight - xCorner) + redW, redW);
        } else {
          const headerFontSize = baseSizeRef * 0.56;
          const headerEl = document.createElement('span');
          headerEl.className = 'role-tag';
          headerEl.setAttribute('data-export-text', '');
          headerEl.textContent = headerText;
          const rightMargin = fw - xRight + headerFontSize * 0.5;
          const textGap = headerFontSize * 0.3;
          headerEl.style.cssText =
            `position:absolute;right:${rightMargin}px;left:auto;` +
            `top:${yFrameTop - headerFontSize * 0.5 - headerFontSize * (0.1 / 0.72)}px;` +
            `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
            `font-size:${headerFontSize}px;line-height:1;letter-spacing:-0.015em;` +
            `color:${COLORS.red};white-space:nowrap;text-align:right;`;
          overlayEl.insertBefore(headerEl, bodyEl);

          const textW =
            headerEl.getBoundingClientRect().width || headerFontSize * headerText.length * 0.55;
          const textRight = fw - rightMargin;
          const textLeft = textRight - textW;

          // Top segment before header
          makeSeg(
            xCorner - redW / 2,
            yFrameTop - redW / 2,
            Math.max(0, textLeft - textGap - (xCorner - redW / 2)),
            redW
          );

          // Top segment after header to xRight
          makeSeg(
            textRight + textGap,
            yFrameTop - redW / 2,
            Math.max(0, xRight - (textRight + textGap)) + redW / 2,
            redW
          );
        }
      }

      function renderStatCalloutSlide(state, fw, fh, baseSizeRef, redW, activeId) {
        const minDim = Math.min(fw, fh);
        const isLandscape = fw / fh > 1.15;
        const inset = appendCornerLoopFrame(fw, fh, redW);
        const padX = Math.round(inset + minDim * (isLandscape ? 0.06 : 0.065));
        const padY = Math.round(inset + minDim * (isLandscape ? 0.06 : 0.065));

        if (activeId && activeId !== 'main') {
          slideExitYs[activeId] = fw * 0.08;
        }

        const headerText = (state.slideHeader || '').trim();
        const statText = (state.slideStat || '').trim().toUpperCase();
        const rawBody = (state.slideBody || '').replace(/\r\n/g, '\n');
        const hasBody = Boolean(rawBody.trim());

        const headerH = headerText ? Math.round(baseSizeRef * 0.62) : 0;
        const innerTop = padY + headerH;
        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${innerTop}px;bottom:${padY}px;` +
          'display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;';
        overlayEl.appendChild(inner);

        const innerW = Math.max(80, fw - padX * 2);
        const innerH = Math.max(80, fh - innerTop - padY);

        // Top right-aligned italic slideHeader with red rule
        if (headerText) {
          const hRow = document.createElement('div');
          hRow.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;top:${padY}px;` +
            `display:flex;align-items:center;gap:${Math.round(minDim * 0.022)}px;`;

          const rule = document.createElement('span');
          rule.setAttribute('data-export-rect', '');
          rule.style.cssText = `flex:1;height:${redW}px;background:${COLORS.red};`;

          const tag = document.createElement('span');
          tag.setAttribute('data-export-text', '');
          tag.textContent = headerText;
          tag.style.cssText =
            `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
            `font-size:${Math.round(baseSizeRef * 0.5)}px;line-height:1.1;letter-spacing:-0.015em;` +
            `color:${COLORS.red};white-space:nowrap;text-align:right;`;

          hRow.appendChild(rule);
          hRow.appendChild(tag);
          overlayEl.appendChild(hRow);
        }

        let statCtrl = null;
        if (statText) {
          const startSize = minDim * (isLandscape ? 0.19 : 0.18);
          const minSize = Math.round(minDim * 0.06);
          statCtrl = createDisplayHeadlineWithSquare(
            statText,
            innerW,
            Math.max(80, innerH * 0.44),
            startSize,
            minSize
          );
          statCtrl.row.style.marginBottom = hasBody ? `${Math.round(minDim * 0.04)}px` : '0px';
          inner.appendChild(statCtrl.row);
        }

        if (hasBody) {
          const divider = document.createElement('div');
          divider.setAttribute('data-export-rect', '');
          divider.style.cssText =
            `width:${Math.round(minDim * 0.16)}px;height:${redW}px;background:${COLORS.red};` +
            `margin-bottom:${Math.round(minDim * 0.036)}px;`;
          inner.appendChild(divider);

          const bodyFontSize = Math.max(10, Math.min(fw * 0.026, fh * 0.022));
          const bodyWrap = document.createElement('div');
          bodyWrap.style.cssText =
            `display:flex;flex-direction:column;gap:${Math.round(bodyFontSize * 0.45)}px;` +
            `width:100%;max-width:${isLandscape ? '86%' : '94%'};` +
            `font-family:'Work Sans',sans-serif;font-weight:400;font-size:${bodyFontSize}px;` +
            `line-height:1.42;color:${COLORS.paper};`;
          bodyWrap.innerHTML = renderMarkdownBodyHtml(rawBody);
          inner.appendChild(bodyWrap);
        }

        if (statCtrl) statCtrl.fit();
      }

      function renderCtaEndSlide(state, fw, fh, baseSizeRef, redW, activeId) {
        const minDim = Math.min(fw, fh);
        const isLandscape = fw / fh > 1.15;
        const inset = appendCornerLoopFrame(fw, fh, redW);
        const padX = Math.round(inset + minDim * (isLandscape ? 0.06 : 0.065));
        const padY = Math.round(inset + minDim * (isLandscape ? 0.06 : 0.065));

        if (activeId && activeId !== 'main') {
          slideExitYs[activeId] = fw * 0.08;
        }

        const kicker = (state.footerLeft || 'FORGE PARIS 2027').trim().toUpperCase();
        const headline = (state.ctaHeadline || '').trim().toUpperCase();
        const btnText = (state.ctaButton || '').trim();
        const footerRight = (state.footerRight || '').trim();

        const footerReserve = footerRight ? Math.round(minDim * 0.1) : 0;
        const inner = document.createElement('div');
        inner.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padY}px;bottom:${padY + footerReserve}px;` +
          'display:flex;flex-direction:column;justify-content:center;align-items:center;box-sizing:border-box;';
        overlayEl.appendChild(inner);

        const innerW = Math.max(80, fw - padX * 2);

        if (kicker) {
          inner.appendChild(createCenteredKicker(kicker, minDim, isLandscape, redW));
        }

        let headlineCtrl = null;
        if (headline) {
          const startSize = minDim * (isLandscape ? 0.145 : 0.135);
          const minSize = Math.round(minDim * 0.052);
          headlineCtrl = createDisplayHeadlineWithSquare(
            headline,
            innerW,
            Math.max(80, (fh - padY * 2 - footerReserve) * 0.48),
            startSize,
            minSize
          );
          headlineCtrl.row.style.marginBottom = btnText ? `${Math.round(minDim * 0.055)}px` : '0px';
          inner.appendChild(headlineCtrl.row);
        }

        if (btnText) {
          const btnFontSize = Math.max(10, Math.round(minDim * (isLandscape ? 0.032 : 0.029)));
          const btnBox = document.createElement('div');
          btnBox.setAttribute('data-export-box', '');
          btnBox.style.cssText =
            `display:inline-flex;align-items:center;justify-content:center;` +
            `border:${redW}px solid ${COLORS.red};` +
            `padding:${Math.round(btnFontSize * 0.65)}px ${Math.round(btnFontSize * 1.35)}px;` +
            `box-sizing:border-box;max-width:100%;`;

          const btnLabel = document.createElement('span');
          btnLabel.className = 'slide-body-line';
          btnLabel.setAttribute('data-export-text', '');
          btnLabel.textContent = btnText;
          btnLabel.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${btnFontSize}px;` +
            `line-height:1.1;letter-spacing:0.06em;color:${COLORS.paper};` +
            `text-align:center;white-space:nowrap;`;

          btnBox.appendChild(btnLabel);
          inner.appendChild(btnBox);
        }

        if (headlineCtrl) headlineCtrl.fit();

        if (footerRight) {
          const footerTop = fh - padY - Math.round(minDim * 0.052);
          const fRule = document.createElement('div');
          fRule.setAttribute('data-export-rect', '');
          fRule.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop}px;` +
            `height:${Math.max(1, Math.round(redW * 0.65))}px;background:${COLORS.red};opacity:0.75;`;
          overlayEl.appendChild(fRule);

          const fEl = document.createElement('div');
          fEl.setAttribute('data-export-text', '');
          fEl.textContent = footerRight;
          const fSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.025 : 0.023)));
          fEl.style.cssText =
            `position:absolute;left:${padX}px;right:${padX}px;top:${footerTop + Math.round(minDim * 0.018)}px;` +
            `font-family:'Work Sans',sans-serif;font-weight:400;font-size:${fSize}px;` +
            `line-height:1.1;color:${COLORS.cream};text-align:center;white-space:nowrap;`;
          overlayEl.appendChild(fEl);
        }
      }

      function getActiveBgConfig(state) {
        const isCover = (state.activeSlide || 'main') === 'main';
        if (isCover) {
          return {
            mode: state.coverBgMode || 'FORGE Neon (generated)',
            neonSeed: state.coverNeonSeed || '4242',
            imgObj: state.coverBgImage,
            showNeonBorder: Boolean(state.coverShowNeonBorder),
            neonBorderSeed: state.coverNeonBorderSeed || '4242',
          };
        }
        return {
          mode: state.slideBgMode || 'FORGE Neon (generated)',
          neonSeed: state.bgNeonSeed || '4242',
          imgObj: state.slideBgImage,
          showNeonBorder: Boolean(state.showNeonBorder),
          neonBorderSeed: state.neonBorderSeed || '4242',
        };
      }

      function renderOverlay() {
        const state = latestState;
        if (!state) return;

        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;

        const bgCfg = getActiveBgConfig(state);
        if (bgCfg.mode === 'FORGE Neon (generated)' && window.FORGE.renderNeonBackground) {
          neonCanvas.width = Math.max(1, Math.round(fw));
          neonCanvas.height = Math.max(1, Math.round(fh));
          window.FORGE.renderNeonBackground(neonCanvas, parseSeed(bgCfg.neonSeed));
        }

        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);

        overlayEl.innerHTML = '';

        const activeId = state.activeSlide || 'main';
        if (activeId === 'main') {
          renderCover(state, fw, fh, baseSizeRef, redW);
        } else {
          const slideType = state.slideType || 'Content';
          if (slideType === 'Stat Callout') {
            renderStatCalloutSlide(state, fw, fh, baseSizeRef, redW, activeId);
          } else if (slideType === 'CTA End') {
            renderCtaEndSlide(state, fw, fh, baseSizeRef, redW, activeId);
          } else {
            renderContentSlide(state, fw, fh, baseSizeRef, redW, activeId);
          }
        }
      }

      return {
        update(state) {
          latestState = state;
          const activeId = state.activeSlide || 'main';
          const bgCfg = getActiveBgConfig(state);

          if (bgCfg.mode === 'FORGE Neon (generated)') {
            const seedVal = parseSeed(bgCfg.neonSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.62)';
            frame._templateBg = { neonSeed: seedVal, overlay: 'rgba(12, 8, 9, 0.62)' };
          } else if (bgCfg.mode === 'Uploaded image' && bgCfg.imgObj && bgCfg.imgObj.url) {
            const nbSeed = parseSeed(bgCfg.neonBorderSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${bgCfg.imgObj.url}")`;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.72)';
            frame._templateBg = {
              img: bgCfg.imgObj.img,
              overlay: 'rgba(12, 8, 9, 0.72)',
              neonBorder: bgCfg.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            bgEl.style.display = 'none';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          }

          const showPhoto =
            activeId !== 'main' &&
            (state.slideType || 'Content') === 'Content' &&
            Boolean(state.slidePhoto && state.slidePhoto.url);
          if (showPhoto) {
            if (slidePhotoEl.getAttribute('src') !== state.slidePhoto.url) {
              slidePhotoEl.src = state.slidePhoto.url;
            }
            slidePhotoEl.style.display = 'block';
            applyPhotoTransform();
          } else {
            slidePhotoEl.style.display = 'none';
            slidePhotoEl.removeAttribute('src');
          }

          renderOverlay();
          window.FORGE.syncNeonBorderOverlay?.(frame);
        },
        rerender() {
          renderOverlay();
          applyPhotoTransform();
          window.FORGE.syncNeonBorderOverlay?.(frame);
        },
        destroy() {
          slidePhotoEl.remove();
          overlayEl.remove();
          bgEl.remove();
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
