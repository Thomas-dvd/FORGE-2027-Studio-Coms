// Modèle "Meet the 30 / Showcase" : carrousel multi-slides (Wave Cover + cartes startups / co-organisateurs).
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

  const PER_SLIDE_KEYS = [
    'cardBgMode',
    'bgNeonSeed',
    'cardBgImage',
    'showNeonBorder',
    'neonBorderSeed',
    'counterOverride',
    'sectorTag',
    'cardLogo',
    'showPhotoBorder',
    'startupName',
    'oneLinePitch',
    'founders',
  ];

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

  function stripAccents(raw) {
    return (raw || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function fitTitleRow(rowEl, textEl, squareEl, initialPx, availW, minPx) {
    if (!rowEl || !textEl || !availW || availW <= 0) return initialPx;
    let size = initialPx;
    const gap = (px) => Math.max(4, Math.round(px * 0.14));
    const sqSize = (px) => Math.max(6, Math.round(px * 0.19));

    const apply = (px) => {
      textEl.style.fontSize = `${px}px`;
      rowEl.style.gap = `${gap(px)}px`;
      if (squareEl) {
        const s = sqSize(px);
        squareEl.style.width = `${s}px`;
        squareEl.style.height = `${s}px`;
      }
    };

    apply(size);
    const measuredW = rowEl.scrollWidth || rowEl.getBoundingClientRect().width;
    if (measuredW > availW && measuredW > 0) {
      size = Math.max(minPx || 16, Math.floor(size * (availW / measuredW) * 0.98));
      apply(size);
      // Deuxième passe si les arrondis de font/kerning dépassent encore légèrement
      const recheckW = rowEl.scrollWidth || rowEl.getBoundingClientRect().width;
      if (recheckW > availW && recheckW > 0 && size > (minPx || 16)) {
        size = Math.max(minPx || 16, Math.floor(size * (availW / recheckW) * 0.98));
        apply(size);
      }
    }
    return size;
  }

  const template = {
    id: 'startup-showcase',
    label: 'Meet the 30 / Showcase',
    perSlideKeys: PER_SLIDE_KEYS,

    defaultSlideState() {
      return {
        cardBgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        cardBgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        counterOverride: '',
        sectorTag: '',
        cardLogo: null,
        showPhotoBorder: false,
        startupName: '',
        oneLinePitch: '',
        founders: '',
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
          waveKicker: '',
          waveTitle: '',
          waveSubtitle: '',
          showRedFrame: true,
        },
        this.defaultSlideState()
      );
    },

    fields: [
      {
        key: 'activeSlide',
        type: 'slides',
        mainLabel: 'Wave Cover',
        slideLabelPrefix: 'Card',
        maxSlides: 12,
        addLabel: '+ Add card',
      },
      // Cover fields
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
          (s.activeSlide || 'main') === 'main' &&
          s.coverBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'coverBgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' &&
          s.coverBgMode === 'Uploaded image',
      },
      {
        key: 'coverShowNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' &&
          s.coverBgMode === 'Uploaded image',
      },
      {
        key: 'coverNeonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') === 'main' &&
          s.coverBgMode === 'Uploaded image' &&
          Boolean(s.coverShowNeonBorder),
      },
      {
        key: 'waveKicker',
        label: 'Wave kicker',
        type: 'text',
        placeholder: 'e.g. PITCH FIRE 2027',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'waveTitle',
        label: 'Wave title',
        type: 'text',
        placeholder: 'e.g. MEET THE 30 · WAVE 1/3',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'waveSubtitle',
        label: 'Subtitle',
        type: 'text',
        placeholder: 'e.g. 10 selected European AI startups pitching in Paris.',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      {
        key: 'showRedFrame',
        label: 'Show corner-loop frame',
        type: 'checkbox',
        visibleWhen: (s) => (s.activeSlide || 'main') === 'main',
      },
      // Card fields
      {
        key: 'cardBgMode',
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
          (s.activeSlide || 'main') !== 'main' &&
          s.cardBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'cardBgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' &&
          s.cardBgMode === 'Uploaded image',
      },
      {
        key: 'showNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' &&
          s.cardBgMode === 'Uploaded image',
      },
      {
        key: 'neonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (s) =>
          (s.activeSlide || 'main') !== 'main' &&
          s.cardBgMode === 'Uploaded image' &&
          Boolean(s.showNeonBorder),
      },
      {
        key: 'cardLogo',
        label: 'Startup / Co-org logo',
        type: 'image',
        adjustable: true,
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'showPhotoBorder',
        label: 'Red border around image',
        type: 'checkbox',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main' && Boolean(s.cardLogo?.url),
      },
      {
        key: 'startupName',
        label: 'Startup / Org name',
        type: 'text',
        placeholder: 'e.g. NEURA LABS',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'oneLinePitch',
        label: '1-line AI pitch',
        type: 'text',
        placeholder: 'e.g. Real-time robotic foundation models for factories.',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'founders',
        label: 'Founders / Team',
        type: 'text',
        placeholder: 'e.g. Alice Martin & Lucas Dupont',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'sectorTag',
        label: 'Sector / Tag',
        type: 'text',
        placeholder: 'e.g. AI INFRA, ROBOTICS, CO-ORG',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
      {
        key: 'counterOverride',
        label: 'Counter override (optional)',
        type: 'text',
        placeholder: 'Auto e.g. 01/10',
        visibleWhen: (s) => (s.activeSlide || 'main') !== 'main',
      },
    ],

    getFilename(state, formatId) {
      const activeId = state.activeSlide || 'main';
      if (activeId === 'main') {
        const name = cleanFilename(state.waveTitle, 'Wave').slice(0, 32);
        return `FORGE_Showcase_${name}_main_${formatId}.png`;
      }
      const slides = Array.isArray(state.slides) ? state.slides : [];
      const idx = slides.findIndex((s) => s.id === activeId);
      const slideLabel =
        idx >= 0 ? `card_${String(idx + 1).padStart(2, '0')}` : 'card_01';
      const name = cleanFilename(state.startupName || state.waveTitle, 'Startup').slice(0, 32);
      return `FORGE_Showcase_${name}_${slideLabel}_${formatId}.png`;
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

      // Logo draggable / zoomable placé sous overlayEl (même z-order que exporter.js)
      const logoEl = document.createElement('img');
      logoEl.className = 'sponsor-logo showcase-card-logo';
      logoEl.setAttribute('data-export-img', '');
      logoEl.setAttribute('draggable', 'false');
      logoEl.alt = '';
      logoEl.style.cssText =
        'position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);' +
        'width:auto;height:auto;max-width:58%;max-height:24%;object-fit:contain;' +
        'display:none;cursor:grab;user-select:none;touch-action:none;pointer-events:auto;z-index:2;';
      frame.appendChild(logoEl);

      const overlayEl = document.createElement('div');
      overlayEl.className = 'showcase-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:3;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      container.innerHTML = '';

      let latestState = null;
      let currentNeonSeed = 4242;
      let showNeonBg = false;
      let logoDrag = null;

      function applyLogoTransform() {
        const logoData = latestState?.cardLogo;
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        if (!logoData) {
          logoEl.style.transform = 'translate(-50%, -50%)';
          return;
        }
        const zoom = logoData.zoom || 1;
        const px = (logoData.panX || 0) * fw;
        const py = (logoData.panY || 0) * fh;
        logoEl.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px)) scale(${zoom})`;
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);
        if (latestState?.showPhotoBorder) {
          logoEl.style.border = `${redW / zoom}px solid #ff2b06`;
          logoEl.style.boxSizing = 'border-box';
          logoEl.dataset.exportBorderWidth = String(redW);
        } else {
          logoEl.style.border = 'none';
          delete logoEl.dataset.exportBorderWidth;
        }
      }

      logoEl.addEventListener('pointerdown', (e) => {
        if (!latestState || (latestState.activeSlide || 'main') === 'main') return;
        if (!latestState.cardLogo) return;
        e.preventDefault();
        e.stopPropagation();
        logoDrag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.cardLogo.panX || 0,
          origY: latestState.cardLogo.panY || 0,
        };
        logoEl.classList.add('is-dragging');
        logoEl.style.cursor = 'grabbing';
        logoEl.setPointerCapture(e.pointerId);
      });

      logoEl.addEventListener('pointermove', (e) => {
        if (!logoDrag || e.pointerId !== logoDrag.id || !latestState?.cardLogo) return;
        e.stopPropagation();
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        latestState.cardLogo.panX = logoDrag.origX + (e.clientX - logoDrag.startX) / fw;
        latestState.cardLogo.panY = logoDrag.origY + (e.clientY - logoDrag.startY) / fh;
        applyLogoTransform();
      });

      const endLogoDrag = (e) => {
        if (!logoDrag || e.pointerId !== logoDrag.id) return;
        e.stopPropagation();
        logoDrag = null;
        logoEl.classList.remove('is-dragging');
        logoEl.style.cursor = 'grab';
      };
      logoEl.addEventListener('pointerup', endLogoDrag);
      logoEl.addEventListener('pointercancel', endLogoDrag);

      function renderCornerFrame(fw, fh, redW, inset, cornerSz, cornerOff) {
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

      function renderBottomSignature(padX, padBot, minDim, isLandscape) {
        const sigSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.025 : 0.023)));
        const sig = document.createElement('div');
        sig.setAttribute('data-export-text', '');
        sig.textContent = 'FORGE PARIS 2027 · APRIL 24–25';
        sig.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;bottom:${padBot}px;` +
          `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${sigSize}px;` +
          `line-height:1.1;letter-spacing:0.12em;color:${COLORS.cream};` +
          `text-align:center;white-space:nowrap;`;
        overlayEl.appendChild(sig);
        return Math.round(sigSize * 1.1);
      }

      function renderWaveCover(state, metrics) {
        const { fw, fh, minDim, isLandscape, redW, padX, padTop, padBot } = metrics;
        const innerW = Math.max(100, fw - padX * 2);
        const footerH = renderBottomSignature(padX, padBot, minDim, isLandscape);
        const footerGap = Math.round(minDim * 0.03);

        const body = document.createElement('div');
        body.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padTop}px;` +
          `bottom:${padBot + footerH + footerGap}px;` +
          'display:flex;flex-direction:column;align-items:center;justify-content:center;';
        overlayEl.appendChild(body);

        // Kicker italique Playfair flanqué de filets rouges
        const kicker = (state.waveKicker || '').trim();
        if (kicker) {
          const kRow = document.createElement('div');
          kRow.style.cssText =
            `width:100%;max-width:${Math.round(innerW * (isLandscape ? 0.8 : 0.9))}px;` +
            `display:flex;align-items:center;gap:${Math.round(minDim * 0.022)}px;` +
            `margin-bottom:${Math.round(minDim * (isLandscape ? 0.042 : 0.048))}px;`;

          const leftRule = document.createElement('div');
          leftRule.setAttribute('data-export-rect', '');
          leftRule.style.cssText =
            `flex:1;height:${Math.max(2, Math.round(redW * 0.9))}px;background:${COLORS.red};`;

          const kEl = document.createElement('span');
          kEl.setAttribute('data-export-text', '');
          kEl.textContent = kicker;
          const kSize = Math.max(12, Math.round(minDim * (isLandscape ? 0.046 : 0.04)));
          kEl.style.cssText =
            `font-family:'Playfair Display',Georgia,serif;font-style:italic;font-weight:900;` +
            `font-size:${kSize}px;line-height:1.1;color:${COLORS.red};` +
            `white-space:nowrap;flex-shrink:0;text-align:center;`;

          const rightRule = document.createElement('div');
          rightRule.setAttribute('data-export-rect', '');
          rightRule.style.cssText =
            `flex:1;height:${Math.max(2, Math.round(redW * 0.9))}px;background:${COLORS.red};`;

          kRow.appendChild(leftRule);
          kRow.appendChild(kEl);
          kRow.appendChild(rightRule);
          body.appendChild(kRow);
        }

        // Titre Archivo 800 auto-ajusté + carré rouge
        const rawTitle = stripAccents(state.waveTitle).trim().toUpperCase();
        if (rawTitle) {
          const titleRow = document.createElement('div');
          titleRow.style.cssText =
            'display:inline-flex;align-items:baseline;justify-content:center;' +
            'max-width:100%;flex-shrink:0;';

          const titleEl = document.createElement('span');
          titleEl.setAttribute('data-export-text', '');
          titleEl.textContent = rawTitle;
          titleEl.style.cssText =
            `font-family:'Archivo',Arial,sans-serif;font-weight:800;line-height:0.95;` +
            `letter-spacing:-0.025em;color:${COLORS.paper};white-space:nowrap;text-align:center;`;

          const sq = document.createElement('span');
          sq.setAttribute('data-export-rect', '');
          sq.style.cssText =
            `display:inline-block;flex-shrink:0;background:${COLORS.red};`;

          titleRow.appendChild(titleEl);
          titleRow.appendChild(sq);
          body.appendChild(titleRow);

          const startSize = Math.round(minDim * (isLandscape ? 0.115 : 0.105));
          const fitted = fitTitleRow(titleRow, titleEl, sq, startSize, innerW * 0.96, 20);
          titleRow.style.marginBottom = `${Math.round(Math.max(12, fitted * 0.38))}px`;
        }

        // Sous-titre Cormorant Garamond
        const subtitle = (state.waveSubtitle || '').trim();
        if (subtitle) {
          const subRule = document.createElement('div');
          subRule.setAttribute('data-export-rect', '');
          subRule.style.cssText =
            `width:${Math.round(minDim * 0.1)}px;height:${Math.max(2, Math.round(redW * 0.85))}px;` +
            `background:${COLORS.red};margin-bottom:${Math.round(minDim * 0.032)}px;flex-shrink:0;`;
          body.appendChild(subRule);

          const subEl = document.createElement('div');
          subEl.className = 'slide-body-line';
          subEl.setAttribute('data-export-text', '');
          subEl.textContent = subtitle;
          const subSize = Math.max(13, Math.round(minDim * (isLandscape ? 0.048 : 0.044)));
          subEl.style.cssText =
            `max-width:${Math.round(innerW * (isLandscape ? 0.78 : 0.88))}px;` +
            `font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:400;` +
            `font-size:${subSize}px;line-height:1.28;color:${COLORS.cream};` +
            `text-align:center;white-space:normal;`;
          body.appendChild(subEl);
        }
      }

      function renderCardSlide(state, metrics) {
        const { fw, fh, minDim, isLandscape, redW, padX, padTop, padBot } = metrics;
        const innerW = Math.max(100, fw - padX * 2);
        const slides = Array.isArray(state.slides) ? state.slides : [];
        const activeId = state.activeSlide || 'main';
        const idx = slides.findIndex((s) => s.id === activeId);
        const autoCounter =
          idx >= 0
            ? `${String(idx + 1).padStart(2, '0')}/${String(slides.length).padStart(2, '0')}`
            : '01/01';
        const counterText = (state.counterOverride || '').trim() || autoCounter;
        const sectorText = stripAccents(state.sectorTag).trim().toUpperCase();
        const hasLogo = Boolean(state.cardLogo && state.cardLogo.url);

        // Top bar inside frame: counter pill (left) + red-bordered sector pill (right)
        const topRow = document.createElement('div');
        topRow.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padTop}px;` +
          'display:flex;align-items:center;justify-content:space-between;gap:12px;';

        const pillFontSize = Math.max(9, Math.round(minDim * (isLandscape ? 0.025 : 0.022)));
        const pillBorderW = Math.max(1.5, Math.round(redW * 0.75));
        const pillPadY = Math.max(3, Math.round(pillFontSize * 0.36));
        const pillPadX = Math.max(7, Math.round(pillFontSize * 0.75));

        const counterBox = document.createElement('div');
        counterBox.setAttribute('data-export-box', '');
        counterBox.style.cssText =
          `flex-shrink:0;border:${pillBorderW}px solid rgba(237, 236, 228, 0.55);` +
          `padding:${pillPadY}px ${pillPadX}px;box-sizing:border-box;`;
        const counterEl = document.createElement('span');
        counterEl.setAttribute('data-export-text', '');
        counterEl.textContent = counterText;
        counterEl.style.cssText =
          `display:block;font-family:'Work Sans',sans-serif;font-weight:700;` +
          `font-size:${pillFontSize}px;line-height:1;letter-spacing:0.1em;` +
          `font-variant-numeric:tabular-nums;color:${COLORS.paper};` +
          `white-space:nowrap;text-align:center;`;
        counterBox.appendChild(counterEl);
        topRow.appendChild(counterBox);

        if (sectorText) {
          const sectorBox = document.createElement('div');
          sectorBox.setAttribute('data-export-box', '');
          sectorBox.style.cssText =
            `flex-shrink:0;border:${pillBorderW}px solid ${COLORS.red};` +
            `padding:${pillPadY}px ${pillPadX}px;box-sizing:border-box;`;
          const sectorEl = document.createElement('span');
          sectorEl.setAttribute('data-export-text', '');
          sectorEl.textContent = sectorText;
          sectorEl.style.cssText =
            `display:block;font-family:'Work Sans',sans-serif;font-weight:700;` +
            `font-size:${pillFontSize}px;line-height:1;letter-spacing:0.09em;` +
            `color:${COLORS.red};white-space:nowrap;text-align:center;`;
          sectorBox.appendChild(sectorEl);
          topRow.appendChild(sectorBox);
        }
        overlayEl.appendChild(topRow);

        const topBarH = Math.round(pillFontSize + pillPadY * 2 + pillBorderW * 2);
        const footerH = renderBottomSignature(padX, padBot, minDim, isLandscape);

        // Positioning for logo & text stack (portrait stacked vs landscape 2-column split)
        const contentTop = padTop + topBarH + Math.round(minDim * 0.032);
        const contentBot = padBot + footerH + Math.round(minDim * 0.03);
        const availH = Math.max(80, fh - contentTop - contentBot);

        const useSideBySide = isLandscape && hasLogo;

        let textBoxLeft = padX;
        let textBoxWidth = innerW;
        let textBoxTop = contentTop;
        let textBoxHeight = availH;
        let textAlign = 'center';
        let flexAlign = 'center';

        if (hasLogo) {
          if (useSideBySide) {
            const logoZoneW = Math.round(innerW * 0.34);
            const colGap = Math.round(innerW * 0.055);
            const logoCenterX = padX + logoZoneW / 2;
            const logoCenterY = contentTop + availH / 2;

            logoEl.style.left = `${logoCenterX}px`;
            logoEl.style.top = `${logoCenterY}px`;
            logoEl.style.maxWidth = `${Math.round(logoZoneW * 0.88)}px`;
            logoEl.style.maxHeight = `${Math.round(availH * 0.82)}px`;
            logoEl.style.display = 'block';

            textBoxLeft = padX + logoZoneW + colGap;
            textBoxWidth = Math.max(120, innerW - logoZoneW - colGap);
            textBoxTop = contentTop;
            textBoxHeight = availH;
            textAlign = 'left';
            flexAlign = 'flex-start';

            // Séparateur vertical subtil entre logo et texte
            const vDiv = document.createElement('div');
            vDiv.setAttribute('data-export-rect', '');
            vDiv.style.cssText =
              `position:absolute;left:${padX + logoZoneW + Math.round(colGap / 2)}px;` +
              `top:${Math.round(contentTop + availH * 0.14)}px;` +
              `width:${Math.max(1, Math.round(redW * 0.55))}px;` +
              `height:${Math.round(availH * 0.72)}px;background:rgba(255, 43, 6, 0.55);`;
            overlayEl.appendChild(vDiv);
          } else {
            // Portrait: logo dans la zone haute, texte centré dessous
            const logoZoneH = Math.round(availH * 0.44);
            const logoCenterX = fw / 2;
            const logoCenterY = contentTop + logoZoneH / 2;

            logoEl.style.left = `${logoCenterX}px`;
            logoEl.style.top = `${logoCenterY}px`;
            logoEl.style.maxWidth = `${Math.round(innerW * 0.68)}px`;
            logoEl.style.maxHeight = `${Math.round(logoZoneH * 0.84)}px`;
            logoEl.style.display = 'block';

            textBoxTop = contentTop + logoZoneH + Math.round(minDim * 0.024);
            textBoxHeight = Math.max(60, fh - contentBot - textBoxTop);
          }
          applyLogoTransform();
        } else {
          logoEl.style.display = 'none';
        }

        const textWrap = document.createElement('div');
        textWrap.style.cssText =
          `position:absolute;left:${textBoxLeft}px;top:${textBoxTop}px;` +
          `width:${textBoxWidth}px;height:${textBoxHeight}px;` +
          `display:flex;flex-direction:column;align-items:${flexAlign};justify-content:center;`;
        overlayEl.appendChild(textWrap);

        // Startup / Org name (Archivo 800 auto-fit) + carré rouge
        const rawName = stripAccents(state.startupName).trim().toUpperCase();
        if (rawName) {
          const nameRow = document.createElement('div');
          nameRow.style.cssText =
            `display:inline-flex;align-items:baseline;justify-content:${flexAlign};` +
            'max-width:100%;flex-shrink:0;';

          const nameEl = document.createElement('span');
          nameEl.setAttribute('data-export-text', '');
          nameEl.textContent = rawName;
          nameEl.style.cssText =
            `font-family:'Archivo',Arial,sans-serif;font-weight:800;line-height:0.95;` +
            `letter-spacing:-0.025em;color:${COLORS.paper};white-space:nowrap;text-align:${textAlign};`;

          const sq = document.createElement('span');
          sq.setAttribute('data-export-rect', '');
          sq.style.cssText = `display:inline-block;flex-shrink:0;background:${COLORS.red};`;

          nameRow.appendChild(nameEl);
          nameRow.appendChild(sq);
          textWrap.appendChild(nameRow);

          const targetPx = Math.round(
            minDim * (isLandscape ? (useSideBySide ? 0.1 : 0.115) : 0.088)
          );
          const fitted = fitTitleRow(nameRow, nameEl, sq, targetPx, textBoxWidth * 0.98, 18);
          nameRow.style.marginBottom = `${Math.round(Math.max(8, fitted * 0.28))}px`;
        }

        // 1-line AI pitch (Work Sans 400, multi-ligne safe via .slide-body-line)
        const pitch = (state.oneLinePitch || '').trim();
        if (pitch) {
          const pitchEl = document.createElement('div');
          pitchEl.className = 'slide-body-line';
          pitchEl.setAttribute('data-export-text', '');
          pitchEl.textContent = pitch;
          const pitchSize = Math.max(
            12,
            Math.round(minDim * (isLandscape ? 0.036 : 0.032))
          );
          pitchEl.style.cssText =
            `max-width:${useSideBySide ? '100%' : `${Math.round(textBoxWidth * 0.9)}px`};` +
            `font-family:'Work Sans',sans-serif;font-weight:400;font-size:${pitchSize}px;` +
            `line-height:1.36;color:${COLORS.paper};text-align:${textAlign};` +
            `white-space:normal;flex-shrink:0;`;
          textWrap.appendChild(pitchEl);
        }

        // Founders / Team (Cormorant Garamond 400)
        const founders = (state.founders || '').trim();
        if (founders) {
          const rule = document.createElement('div');
          rule.setAttribute('data-export-rect', '');
          rule.style.cssText =
            `width:${Math.round(minDim * 0.085)}px;height:${Math.max(2, Math.round(redW * 0.78))}px;` +
            `background:${COLORS.red};flex-shrink:0;` +
            `margin-top:${Math.round(minDim * 0.026)}px;margin-bottom:${Math.round(minDim * 0.02)}px;`;
          textWrap.appendChild(rule);

          const fEl = document.createElement('div');
          fEl.className = 'slide-body-line';
          fEl.setAttribute('data-export-text', '');
          fEl.textContent = founders;
          const fSize = Math.max(
            12,
            Math.round(minDim * (isLandscape ? 0.038 : 0.034))
          );
          fEl.style.cssText =
            `max-width:${useSideBySide ? '100%' : `${Math.round(textBoxWidth * 0.9)}px`};` +
            `font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:400;` +
            `font-size:${fSize}px;line-height:1.22;color:${COLORS.cream};` +
            `text-align:${textAlign};white-space:normal;flex-shrink:0;`;
          textWrap.appendChild(fEl);
        }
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
        const inset = Math.round(minDim * 0.068);
        const cornerSz = Math.round(inset * 0.48);
        const cornerOff = inset - cornerSz + redW;

        const padX = Math.round(inset + minDim * (isLandscape ? 0.052 : 0.055));
        const padTop = Math.round(inset + minDim * (isLandscape ? 0.048 : 0.052));
        const padBot = Math.round(inset + minDim * (isLandscape ? 0.042 : 0.046));

        const metrics = { fw, fh, minDim, isLandscape, redW, inset, cornerSz, cornerOff, padX, padTop, padBot };

        overlayEl.innerHTML = '';

        if (state.showRedFrame !== false) {
          renderCornerFrame(fw, fh, redW, inset, cornerSz, cornerOff);
        }

        const isCover = (state.activeSlide || 'main') === 'main';
        if (isCover) {
          logoEl.style.display = 'none';
          renderWaveCover(state, metrics);
        } else {
          renderCardSlide(state, metrics);
        }
      }

      function layout() {
        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;
        if (showNeonBg && window.FORGE.renderNeonBackground) {
          neonCanvas.width = Math.max(1, Math.round(fw));
          neonCanvas.height = Math.max(1, Math.round(fh));
          window.FORGE.renderNeonBackground(neonCanvas, currentNeonSeed);
        }
        renderOverlay();
      }

      return {
        update(state) {
          latestState = state;
          const isCover = (state.activeSlide || 'main') === 'main';

          const mode = isCover
            ? state.coverBgMode || 'FORGE Neon (generated)'
            : state.cardBgMode || 'FORGE Neon (generated)';
          const rawSeed = isCover ? state.coverNeonSeed : state.bgNeonSeed;
          const imgObj = isCover ? state.coverBgImage : state.cardBgImage;
          const useBorder = isCover ? Boolean(state.coverShowNeonBorder) : Boolean(state.showNeonBorder);
          const rawBorderSeed = isCover ? state.coverNeonBorderSeed : state.neonBorderSeed;

          if (mode === 'FORGE Neon (generated)') {
            showNeonBg = true;
            currentNeonSeed = parseSeed(rawSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.6)';
            frame._templateBg = { neonSeed: currentNeonSeed, overlay: 'rgba(12, 8, 9, 0.6)' };
          } else if (mode === 'Uploaded image' && imgObj && imgObj.url) {
            showNeonBg = false;
            const nbSeed = parseSeed(rawBorderSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${imgObj.url}")`;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.72)';
            frame._templateBg = {
              img: imgObj.img,
              overlay: 'rgba(12, 8, 9, 0.72)',
              neonBorder: useBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            showNeonBg = false;
            bgEl.style.display = 'none';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = null;
          }

          if (!isCover && state.cardLogo && state.cardLogo.url) {
            if (logoEl.getAttribute('src') !== state.cardLogo.url) {
              logoEl.src = state.cardLogo.url;
            }
          } else {
            logoEl.removeAttribute('src');
            logoEl.style.display = 'none';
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
          logoEl.remove();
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
