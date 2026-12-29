// Model "Participant badge" : Shareable badge templates for Kit 6 (Startups) & Kit 7 (Builders).
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const BADGE_OPTIONS = [
    "I'm pitching at FORGE",
    'Accepted at FORGE',
    "I'll be there",
  ];

  const STATUS_PILL_MAP = {
    "I'm pitching at FORGE": 'Pitch Fire · Top 30',
    'Accepted at FORGE': 'Builder · Selected',
    "I'll be there": 'Attendee',
  };

  const BG_OPTIONS = [
    'FORGE Neon (generated)',
    'Dark (#0c0809)',
    'Uploaded image',
  ];

  const template = {
    id: 'badges',
    label: 'Participant badge',

    defaultState() {
      return {
        badgeType: "I'm pitching at FORGE",
        bgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        bgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        badgePhoto: null,
        showPhotoBorder: false,
        displayName: 'YOUR NAME',
        subtitle: 'Founder @ Startup',
        eventMeta: 'APRIL 24–25, 2027 · PARIS',
        showRedFrame: true,
      };
    },

    fields: [
      {
        key: 'badgeType',
        label: 'Badge type',
        type: 'select',
        options: BADGE_OPTIONS,
      },
      {
        key: 'bgMode',
        label: 'Background',
        type: 'select',
        options: BG_OPTIONS,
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
        key: 'badgePhoto',
        label: 'Photo or Logo',
        type: 'image',
        adjustable: true,
      },
      {
        key: 'showPhotoBorder',
        label: 'Red border around image',
        type: 'checkbox',
        visibleWhen: (s) => Boolean(s.badgePhoto?.url),
      },
      {
        key: 'displayName',
        label: 'Name / Startup',
        type: 'text',
        placeholder: 'e.g. MISTRAL AI or JANE DOE',
      },
      {
        key: 'subtitle',
        label: 'Role / School / Tagline',
        type: 'text',
        placeholder: 'e.g. Founder & CEO',
      },
      {
        key: 'eventMeta',
        label: 'Event line',
        type: 'text',
        placeholder: 'APRIL 24–25, 2027 · PARIS',
      },
      {
        key: 'showRedFrame',
        label: 'Show red frame',
        type: 'checkbox',
      },
    ],

    getFilename(state, formatId) {
      const clean = (s) =>
        (s || '')
          .trim()
          .replace(/\s+/g, '_')
          .replace(/[^a-zA-Z0-9_-]/g, '') || 'Badge';
      const type = clean(state.badgeType);
      const name = clean(state.displayName);
      return `FORGE_Badge_${type}_${name}_${formatId}.png`;
    },

    mount(container, frameEl) {
      const frame = frameEl || container;
      frame.classList.add('no-edge-fade');
      frame._disableEdgeFade = true;

      const overlayLayer = frame.querySelector('#bg-overlay-layer');
      if (overlayLayer && overlayLayer.getContext) {
        const octx = overlayLayer.getContext('2d');
        octx.clearRect(0, 0, overlayLayer.width, overlayLayer.height);
      }

      container.innerHTML = '';

      // Background layer (neon canvas or uploaded image + dark shade)
      const bgEl = document.createElement('div');
      bgEl.className = 'sponsor-bg-layer';
      bgEl.innerHTML =
        '<canvas class="sponsor-neon-bg"></canvas><div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);
      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      // Full-bleed badge overlay inside frame
      const stageEl = document.createElement('div');
      stageEl.style.cssText = [
        'position: absolute',
        'inset: 0',
        'z-index: 2',
        'pointer-events: none',
        'overflow: hidden',
        'user-select: none',
      ].join(';');

      // Optional red outer frame + 4 looping corner squares
      const redFrameEl = document.createElement('div');
      redFrameEl.setAttribute('data-export-box', '');
      redFrameEl.style.cssText = [
        'position: absolute',
        'border-style: solid',
        'border-color: #ff2b06',
        'box-sizing: border-box',
        'pointer-events: none',
      ].join(';');
      stageEl.appendChild(redFrameEl);

      const cornerEls = ['tl', 'tr', 'bl', 'br'].map(() => {
        const c = document.createElement('div');
        c.setAttribute('data-export-box', '');
        c.style.cssText = [
          'position: absolute',
          'border-style: solid',
          'border-color: #ff2b06',
          'box-sizing: border-box',
          'pointer-events: none',
        ].join(';');
        stageEl.appendChild(c);
        return c;
      });

      // Top status pill
      const pillWrap = document.createElement('div');
      pillWrap.style.cssText = [
        'position: absolute',
        'left: 0',
        'right: 0',
        'display: flex',
        'justify-content: center',
        'pointer-events: none',
      ].join(';');

      const pillBox = document.createElement('div');
      pillBox.setAttribute('data-export-box', '');
      pillBox.style.cssText = [
        'display: inline-flex',
        'align-items: center',
        'justify-content: center',
        'border-style: solid',
        'border-color: #ff2b06',
        'box-sizing: border-box',
      ].join(';');

      const pillText = document.createElement('span');
      pillText.setAttribute('data-export-text', '');
      pillText.style.cssText = [
        "font-family: 'Work Sans', Arial, sans-serif",
        'font-weight: 700',
        'color: #fffef9',
        'text-align: center',
        'white-space: nowrap',
        'line-height: 1',
        'letter-spacing: 0.14em',
      ].join(';');

      pillBox.appendChild(pillText);
      pillWrap.appendChild(pillBox);
      stageEl.appendChild(pillWrap);

      // Middle draggable photo/logo
      const photoEl = document.createElement('img');
      photoEl.setAttribute('data-export-img', '');
      photoEl.setAttribute('draggable', 'false');
      photoEl.alt = '';
      photoEl.style.cssText = [
        'position: absolute',
        'left: 50%',
        'top: 40%',
        'transform: translate(-50%, -50%)',
        'max-width: 48%',
        'max-height: 30%',
        'width: auto',
        'height: auto',
        'object-fit: contain',
        'display: none',
        'cursor: grab',
        'pointer-events: auto',
        'touch-action: none',
        'user-select: none',
        'z-index: 3',
      ].join(';');
      stageEl.appendChild(photoEl);

      // Lower typography block
      const lowerEl = document.createElement('div');
      lowerEl.style.cssText = [
        'position: absolute',
        'left: 0',
        'right: 0',
        'display: flex',
        'flex-direction: column',
        'align-items: center',
        'pointer-events: none',
      ].join(';');

      // Display name + red accent square
      const nameRow = document.createElement('div');
      nameRow.style.cssText = [
        'display: flex',
        'align-items: baseline',
        'justify-content: center',
        'max-width: 88%',
      ].join(';');

      const nameEl = document.createElement('span');
      nameEl.setAttribute('data-export-text', '');
      nameEl.style.cssText = [
        "font-family: 'Archivo', 'Arial Narrow', Arial, sans-serif",
        'font-weight: 800',
        'color: #fffef9',
        'text-align: center',
        'white-space: nowrap',
        'line-height: 0.92',
        'letter-spacing: -0.03em',
      ].join(';');

      const squareEl = document.createElement('span');
      squareEl.setAttribute('data-export-rect', '');
      squareEl.style.cssText = [
        'display: inline-block',
        'flex-shrink: 0',
        'background-color: #ff2b06',
      ].join(';');

      nameRow.appendChild(nameEl);
      nameRow.appendChild(squareEl);
      lowerEl.appendChild(nameRow);

      // Badge type row with horizontal red lines
      const typeRow = document.createElement('div');
      typeRow.style.cssText = [
        'width: 100%',
        'display: flex',
        'align-items: center',
        'justify-content: center',
      ].join(';');

      const lineLeft = document.createElement('span');
      lineLeft.setAttribute('data-export-rect', '');
      lineLeft.setAttribute('data-behind-img', '');
      lineLeft.style.cssText = [
        'flex: 1',
        'background-color: #ff2b06',
      ].join(';');
      photoEl.style.zIndex = '4';

      const typeText = document.createElement('span');
      typeText.setAttribute('data-export-text', '');
      typeText.style.cssText = [
        "font-family: 'Playfair Display', Georgia, serif",
        'font-style: italic',
        'font-weight: 900',
        'color: #ff2b06',
        'text-align: center',
        'white-space: nowrap',
        'line-height: 1.05',
        'letter-spacing: -0.015em',
        'flex-shrink: 0',
      ].join(';');

      const lineRight = document.createElement('span');
      lineRight.setAttribute('data-export-rect', '');
      lineRight.style.cssText = [
        'flex: 1',
        'background-color: #ff2b06',
      ].join(';');

      typeRow.appendChild(lineLeft);
      typeRow.appendChild(typeText);
      typeRow.appendChild(lineRight);
      lowerEl.appendChild(typeRow);

      // Subtitle / role / tagline
      const subtitleEl = document.createElement('div');
      subtitleEl.setAttribute('data-export-text', '');
      subtitleEl.style.cssText = [
        "font-family: 'Cormorant Garamond', Georgia, serif",
        'font-weight: 400',
        'color: #edece4',
        'text-align: center',
        'white-space: nowrap',
        'line-height: 1.15',
        'letter-spacing: 0.02em',
        'max-width: 86%',
      ].join(';');
      lowerEl.appendChild(subtitleEl);

      stageEl.appendChild(lowerEl);

      // Bottom footer
      const footerEl = document.createElement('div');
      footerEl.style.cssText = [
        'position: absolute',
        'left: 0',
        'right: 0',
        'display: flex',
        'flex-direction: column',
        'align-items: center',
        'pointer-events: none',
      ].join(';');

      const brandFooterEl = document.createElement('span');
      brandFooterEl.setAttribute('data-export-text', '');
      brandFooterEl.textContent = 'FORGE PARIS 2027';
      brandFooterEl.style.cssText = [
        "font-family: 'Work Sans', Arial, sans-serif",
        'font-weight: 700',
        'color: #fffef9',
        'text-align: center',
        'white-space: nowrap',
        'line-height: 1.1',
        'letter-spacing: 0.16em',
      ].join(';');

      const metaFooterEl = document.createElement('span');
      metaFooterEl.setAttribute('data-export-text', '');
      metaFooterEl.style.cssText = [
        "font-family: 'Work Sans', Arial, sans-serif",
        'font-weight: 400',
        'color: #edece4',
        'text-align: center',
        'white-space: nowrap',
        'line-height: 1.1',
        'letter-spacing: 0.12em',
      ].join(';');

      footerEl.appendChild(brandFooterEl);
      footerEl.appendChild(metaFooterEl);
      stageEl.appendChild(footerEl);

      frame.appendChild(stageEl);

      const stripAccents = (s) =>
        (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      let latestState = null;

      function applyPhotoTransform() {
        const photoData = latestState?.badgePhoto;
        if (!photoData) {
          photoEl.style.transform = 'translate(-50%, -50%)';
          return;
        }
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        const zoom = photoData.zoom || 1;
        const px = (photoData.panX || 0) * fw;
        const py = (photoData.panY || 0) * fh;
        photoEl.style.transform = `translate(calc(-50% + ${px}px), calc(-50% + ${py}px)) scale(${zoom})`;
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);
        if (latestState?.showPhotoBorder) {
          photoEl.style.border = `${redW / zoom}px solid #ff2b06`;
          photoEl.style.boxSizing = 'border-box';
          photoEl.dataset.exportBorderWidth = String(redW);
        } else {
          photoEl.style.border = 'none';
          delete photoEl.dataset.exportBorderWidth;
        }
      }

      let photoDrag = null;
      photoEl.addEventListener('pointerdown', (e) => {
        if (!latestState?.badgePhoto) return;
        e.preventDefault();
        e.stopPropagation();
        photoDrag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.badgePhoto.panX || 0,
          origY: latestState.badgePhoto.panY || 0,
        };
        photoEl.style.cursor = 'grabbing';
        photoEl.setPointerCapture(e.pointerId);
      });

      photoEl.addEventListener('pointermove', (e) => {
        if (!photoDrag || e.pointerId !== photoDrag.id || !latestState?.badgePhoto) {
          return;
        }
        e.stopPropagation();
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        latestState.badgePhoto.panX =
          photoDrag.origX + (e.clientX - photoDrag.startX) / fw;
        latestState.badgePhoto.panY =
          photoDrag.origY + (e.clientY - photoDrag.startY) / fh;
        applyPhotoTransform();
      });

      const endPhotoDrag = (e) => {
        if (!photoDrag || e.pointerId !== photoDrag.id) return;
        e.stopPropagation();
        photoDrag = null;
        photoEl.style.cursor = 'grab';
      };
      photoEl.addEventListener('pointerup', endPhotoDrag);
      photoEl.addEventListener('pointercancel', endPhotoDrag);

      function layout() {
        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;

        const minDim = Math.min(fw, fh);
        const unit = Math.max(10, minDim * 0.01);
        const hasPhoto = Boolean(latestState?.badgePhoto?.url);

        // Reference red stroke thickness identical to Individual & Company (0.035 * baseSize)
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redStrokeW = Math.max(2, baseSizeRef * 0.035);

        // Optional red frame — exact same inset & corner-square proportions as Editorial / Carousel
        const inset = Math.round(minDim * 0.068);
        const borderW = redStrokeW;
        const cornerSz = Math.round(inset * 0.48);
        const cornerOff = inset - cornerSz + borderW;
        redFrameEl.style.left = `${inset}px`;
        redFrameEl.style.top = `${inset}px`;
        redFrameEl.style.right = `${inset}px`;
        redFrameEl.style.bottom = `${inset}px`;
        redFrameEl.style.borderWidth = `${borderW}px`;

        const cornerCoords = [
          { left: `${cornerOff}px`, top: `${cornerOff}px`, right: 'auto', bottom: 'auto' },
          { right: `${cornerOff}px`, top: `${cornerOff}px`, left: 'auto', bottom: 'auto' },
          { left: `${cornerOff}px`, bottom: `${cornerOff}px`, right: 'auto', top: 'auto' },
          { right: `${cornerOff}px`, bottom: `${cornerOff}px`, left: 'auto', top: 'auto' },
        ];
        cornerEls.forEach((c, i) => {
          c.style.width = `${cornerSz}px`;
          c.style.height = `${cornerSz}px`;
          c.style.borderWidth = `${borderW}px`;
          c.style.left = cornerCoords[i].left;
          c.style.right = cornerCoords[i].right;
          c.style.top = cornerCoords[i].top;
          c.style.bottom = cornerCoords[i].bottom;
        });

        // Top pill
        const isLandscape = fw / fh > 1.15;
        const sideBySide = isLandscape && hasPhoto;

        pillBox.style.borderWidth = `${redStrokeW}px`;
        pillBox.style.padding = `${unit * 1.15}px ${unit * 2.6}px`;
        pillText.style.fontSize = `${unit * 2.15}px`;

        if (sideBySide) {
          // Landscape side-by-side: photo on left, pill + text block on right
          const leftCenter = inset + (fw - inset * 2) * 0.22;
          photoEl.style.left = `${leftCenter}px`;
          photoEl.style.top = `${fh * 0.46}px`;
          photoEl.style.maxWidth = `${(fw - inset * 2) * 0.36}px`;
          photoEl.style.maxHeight = `${fh * 0.52}px`;

          const rightLeft = inset + (fw - inset * 2) * 0.42;
          pillWrap.style.left = `${rightLeft}px`;
          pillWrap.style.right = `${inset}px`;
          pillWrap.style.top = `${inset + unit * 4.5}px`;

          lowerEl.style.left = `${rightLeft}px`;
          lowerEl.style.right = `${inset}px`;
          lowerEl.style.bottom = `${fh * 0.25}px`;
          lowerEl.style.gap = `${unit * 1.6}px`;
        } else {
          // Portrait / Square (or landscape without photo): centered stacked layout
          photoEl.style.left = '50%';
          photoEl.style.top = `${fh * 0.395}px`;
          photoEl.style.maxWidth = `${fw * 0.46}px`;
          photoEl.style.maxHeight = `${fh * 0.29}px`;

          pillWrap.style.left = '0';
          pillWrap.style.right = '0';
          pillWrap.style.top = `${inset + unit * 4.5}px`;

          lowerEl.style.left = '0';
          lowerEl.style.right = '0';
          const bottomAnchor = inset + unit * 12.5;
          lowerEl.style.bottom = `${hasPhoto ? bottomAnchor : fh * 0.28}px`;
          lowerEl.style.gap = `${unit * 1.8}px`;
        }

        // Available text width inside the active text region
        const availW = sideBySide ? (fw - inset * 2) * 0.54 : fw;

        // Display name sizing (auto-fit width)
        const baseNameSize = Math.max(
          16,
          Math.min(availW * (sideBySide ? 0.145 : 0.105), fh * 0.125)
        );
        nameEl.style.fontSize = `${baseNameSize}px`;
        squareEl.style.width = `${baseNameSize * 0.2}px`;
        squareEl.style.height = `${baseNameSize * 0.2}px`;
        squareEl.style.marginLeft = `${baseNameSize * 0.08}px`;

        const maxNameW = sideBySide ? availW * 0.88 : fw * 0.8;
        if (nameEl.style.display !== 'none') {
          const nw = nameEl.getBoundingClientRect().width;
          if (nw > maxNameW && nw > 0) {
            const fitted = baseNameSize * (maxNameW / nw);
            nameEl.style.fontSize = `${fitted}px`;
            squareEl.style.width = `${fitted * 0.2}px`;
            squareEl.style.height = `${fitted * 0.2}px`;
            squareEl.style.marginLeft = `${fitted * 0.08}px`;
          }
        }

        // Badge type + horizontal red rules (auto-fit width)
        // Ensure lines run edge-to-edge between left red border (inset) and right red border (fw - inset),
        // passing behind the photo/logo in side-by-side landscape mode.
        if (sideBySide) {
          const rightLeftVal = inset + (fw - inset * 2) * 0.42;
          lineLeft.style.marginLeft = `${-(rightLeftVal - inset)}px`;
        } else {
          lineLeft.style.marginLeft = '0px';
          lowerEl.style.left = `${inset}px`;
          lowerEl.style.right = `${inset}px`;
        }
        const baseTypeSize = Math.max(
          13,
          Math.min(availW * (sideBySide ? 0.085 : 0.062), fh * 0.072)
        );
        const lineH = redStrokeW;
        lineLeft.style.height = `${lineH}px`;
        lineRight.style.height = `${lineH}px`;
        typeRow.style.gap = `${unit * 2.0}px`;
        typeText.style.fontSize = `${baseTypeSize}px`;

        const maxTypeW = sideBySide ? availW * 0.82 : fw * 0.72;
        if (typeText.style.display !== 'none') {
          const tw = typeText.getBoundingClientRect().width;
          if (tw > maxTypeW && tw > 0) {
            typeText.style.fontSize = `${baseTypeSize * (maxTypeW / tw)}px`;
          }
        }

        // Subtitle sizing
        const subSize = Math.max(12, unit * 3.4);
        subtitleEl.style.fontSize = `${subSize}px`;
        const maxSubW = sideBySide ? availW * 0.88 : fw * 0.82;
        if (subtitleEl.style.display !== 'none') {
          const sw = subtitleEl.getBoundingClientRect().width;
          if (sw > maxSubW && sw > 0) {
            subtitleEl.style.fontSize = `${subSize * (maxSubW / sw)}px`;
          }
        }

        // Bottom footer
        footerEl.style.bottom = `${inset + unit * 3.6}px`;
        footerEl.style.gap = `${unit * 0.75}px`;
        brandFooterEl.style.fontSize = `${Math.max(10, unit * 2.0)}px`;
        metaFooterEl.style.fontSize = `${Math.max(9, unit * 1.75)}px`;

        // Render generated neon background if active
        if (
          latestState?.bgMode === 'FORGE Neon (generated)' &&
          window.FORGE.renderNeonBackground
        ) {
          neonCanvas.width = Math.max(1, Math.round(fw));
          neonCanvas.height = Math.max(1, Math.round(fh));
          const seedVal =
            parseInt(
              String(latestState.bgNeonSeed || '4242').replace(/\D/g, ''),
              10
            ) || 4242;
          window.FORGE.renderNeonBackground(neonCanvas, seedVal);
        }

        applyPhotoTransform();
      }

      return {
        update(state) {
          latestState = state;

          // Background mode handling
          if (state.bgMode === 'FORGE Neon (generated)') {
            const seedVal =
              parseInt(
                String(state.bgNeonSeed || '4242').replace(/\D/g, ''),
                10
              ) || 4242;
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.58)';
            frame._templateBg = {
              neonSeed: seedVal,
              overlay: 'rgba(12, 8, 9, 0.58)',
            };
          } else if (
            state.bgMode === 'Uploaded image' &&
            state.bgImage &&
            state.bgImage.url
          ) {
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = `url("${state.bgImage.url}")`;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.72)';
            const nbSeed = parseInt(String(state.neonBorderSeed || '4242').replace(/\D/g, ''), 10) || 4242;
            frame._templateBg = {
              img: state.bgImage.img,
              overlay: 'rgba(12, 8, 9, 0.72)',
              neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            // Dark (#0c0809) or Uploaded image without file yet
            bgEl.style.display = 'none';
            bgEl.style.backgroundImage = '';
            neonCanvas.style.display = 'none';
            frame._templateBg = null;
          }

          // Optional red outer frame + looping corners
          window.FORGE.syncNeonBorderOverlay?.(frame);
          const showFrame = state.showRedFrame !== false;
          redFrameEl.style.display = showFrame ? 'block' : 'none';
          cornerEls.forEach((c) => {
            c.style.display = showFrame ? 'block' : 'none';
          });

          // Status pill
          const badgeType = state.badgeType || "I'm pitching at FORGE";
          const pillLabel = STATUS_PILL_MAP[badgeType] || 'Participant';
          pillText.textContent = pillLabel;

          // Photo / logo
          if (state.badgePhoto && state.badgePhoto.url) {
            photoEl.src = state.badgePhoto.url;
            photoEl.style.display = 'block';
          } else {
            photoEl.removeAttribute('src');
            photoEl.style.display = 'none';
          }

          // Display name
          const displayName = stripAccents(state.displayName || '').toUpperCase().trim();
          nameEl.textContent = displayName;
          nameEl.style.display = displayName ? 'inline-block' : 'none';
          squareEl.style.display = displayName ? 'inline-block' : 'none';
          nameRow.style.display = displayName ? 'flex' : 'none';

          // Badge type
          typeText.textContent = badgeType;
          typeText.style.display = badgeType ? 'inline-block' : 'none';

          // Subtitle
          const subtitle = (state.subtitle || '').trim();
          subtitleEl.textContent = subtitle;
          subtitleEl.style.display = subtitle ? 'block' : 'none';

          // Event meta
          const eventMeta = (state.eventMeta || '').trim();
          metaFooterEl.textContent = eventMeta;
          metaFooterEl.style.display = eventMeta ? 'inline-block' : 'none';

          layout();
        },
        rerender() {
          layout();
        },
        destroy() {
          stageEl.remove();
          bgEl.remove();
          frame._templateBg = null;
          frame.classList.remove('no-edge-fade');
          frame._disableEdgeFade = false;
        },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
