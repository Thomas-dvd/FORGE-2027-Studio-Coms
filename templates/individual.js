// Modèle "Individu" : Prénom + carré rouge sur ligne 1, Nom décalé à droite + effet néon + Statut en Playfair Display.
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const template = {
    id: 'individual-legacy',
    label: 'Individual',

    defaultState() {
      return {
        activeSlide: 'main',
        slides: [],
        slideBgMode: 'FORGE Neon (generated)',
        bgNeonSeed: '4242',
        slideBgSeeds: {},
        slideBgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        slidePhoto: null,
        showPhotoBorder: false,
        slidePhotos: {},
        slideHeader: '',
        slideHeaders: {},
        slideBody: '',
        slideBodies: {},
        slideBodyAlign: 'Top',
        slideBodyAligns: {},
        firstName: '',
        lastName: '',
        neonPos: 'bottom-right',
        posSeed: '0099',
        statusMode: 'Speaker',
        customStatus: '',
        roleText: '',
        showLine: true,
      };
    },

    fields: [
      {
        key: 'activeSlide',
        type: 'slides',
        maxSlides: 10,
        addLabel: '+ Add slide',
      },
      {
        key: 'slideBgMode',
        label: 'Background',
        type: 'select',
        options: ['FORGE Neon (generated)', 'Uploaded image'],
        visibleWhen: (state) => state.activeSlide !== 'main',
      },
      {
        key: 'bgNeonSeed',
        label: 'Neon background (seed)',
        type: 'seed',
        buttonLabel: 'Generate new background',
        visibleWhen: (state) =>
          state.activeSlide !== 'main' && state.slideBgMode === 'FORGE Neon (generated)',
      },
      {
        key: 'slideBgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (state) =>
          state.activeSlide !== 'main' && state.slideBgMode === 'Uploaded image',
      },
      {
        key: 'showNeonBorder',
        label: 'Neon border',
        type: 'checkbox',
        visibleWhen: (state) =>
          state.activeSlide !== 'main' && state.slideBgMode === 'Uploaded image',
      },
      {
        key: 'neonBorderSeed',
        label: 'Neon border (seed)',
        type: 'seed',
        buttonLabel: 'New border',
        visibleWhen: (state) =>
          state.activeSlide !== 'main' && state.slideBgMode === 'Uploaded image' && state.showNeonBorder,
      },
      {
        key: 'slidePhoto',
        label: 'Photo',
        type: 'image',
        adjustable: true,
        visibleWhen: (state) => state.activeSlide !== 'main',
      },
      {
        key: 'showPhotoBorder',
        label: 'Red border around image',
        type: 'checkbox',
        visibleWhen: (state) => state.activeSlide !== 'main' && Boolean(state.slidePhoto?.url),
      },
      {
        key: 'slideHeader',
        label: 'Header text',
        type: 'text',
        placeholder: 'e.g. About, Bio, Talk...',
        visibleWhen: (state) => state.activeSlide !== 'main',
      },
      {
        key: 'slideBody',
        label: 'Body text',
        type: 'textarea',
        rows: 7,
        placeholder: 'Write your text here...\n• Bullet point 1\n• Bullet point 2',
        visibleWhen: (state) => state.activeSlide !== 'main',
      },
      {
        key: 'slideBodyAlign',
        label: 'Text alignment',
        type: 'segmented',
        options: ['Top', 'Bottom'],
        visibleWhen: (state) => state.activeSlide !== 'main',
      },
      {
        key: 'firstName',
        label: 'First name',
        type: 'text',
        placeholder: 'ALBUS',
        visibleWhen: (state) => state.activeSlide === 'main',
      },
      {
        key: 'lastName',
        label: 'Last name',
        type: 'text',
        placeholder: 'DUMBLEDORE',
        visibleWhen: (state) => state.activeSlide === 'main',
      },
      {
        key: 'neonPos',
        label: 'Neon position',
        type: 'quad',
        options: [
          { value: 'top-left', title: 'First name · Left' },
          { value: 'top-right', title: 'First name · Right' },
          { value: 'bottom-left', title: 'Last name · Left' },
          { value: 'bottom-right', title: 'Last name · Right' },
        ],
        visibleWhen: (state) => state.activeSlide === 'main',
      },
      {
        key: 'posSeed',
        label: 'Position (seed)',
        type: 'seed',
        buttonLabel: 'Change position',
        visibleWhen: (state) => state.activeSlide === 'main',
      },
      {
        key: 'statusMode',
        label: 'Status',
        type: 'select',
        options: ['Speaker', 'Organizer', 'Custom'],
        visibleWhen: (state) => state.activeSlide === 'main',
      },
      {
        key: 'customStatus',
        label: 'Custom status',
        type: 'text',
        placeholder: 'e.g. Partner, Keynote...',
        visibleWhen: (state) => state.activeSlide === 'main' && state.statusMode === 'Custom',
      },
      {
        key: 'roleText',
        label: 'Role',
        type: 'text',
        placeholder: 'Headmaster',
        visibleWhen: (state) => state.activeSlide === 'main',
      },
      {
        key: 'showLine',
        label: 'Show red line',
        type: 'checkbox',
        visibleWhen: (state) => state.activeSlide === 'main',
      },
    ],

    getStatusText(state) {
      if (state.statusMode === 'Custom') {
        return (state.customStatus || '').trim();
      }
      return state.statusMode || '';
    },

    getFilename(state, formatId) {
      const clean = (s) =>
        (s || '')
          .trim()
          .replace(/\s+/g, '_')
          .replace(/[^a-zA-Z0-9_-]/g, '') || 'SansNom';
      const first = clean(state.firstName);
      const last = clean(state.lastName);
      const role = clean(this.getStatusText(state));
      const activeId = state.activeSlide || 'main';
      let slideLabel = 'main';
      if (activeId !== 'main' && Array.isArray(state.slides)) {
        const idx = state.slides.findIndex((s) => s.id === activeId);
        if (idx >= 0) {
          slideLabel = `slide_${idx + 2}`;
        }
      }
      return `FORGE_${role}_${first}_${last}_${slideLabel}_${formatId}.png`;
    },

    mount(container, frameEl) {
      const frame = frameEl || container;
      const overlayLayer = frame.querySelector('#bg-overlay-layer');

      // Calque fond néon + voile noir 60% pour les slides
      const slideBgEl = document.createElement('div');
      slideBgEl.className = 'sponsor-bg-layer';
      slideBgEl.innerHTML =
        '<canvas class="sponsor-neon-bg" style="display: block;"></canvas><div class="sponsor-bg-shade" style="display: block; background: rgba(12, 8, 9, 0.6);"></div>';
      frame.insertBefore(slideBgEl, frame.firstChild);
      const slideNeonCanvas = slideBgEl.querySelector('.sponsor-neon-bg');

      // Photo optionnelle déplaçable / redimensionnable sur les slides secondaires
      const slidePhotoEl = document.createElement('img');
      slidePhotoEl.className = 'sponsor-logo-el slide-photo-el';
      slidePhotoEl.setAttribute('data-export-img', '');
      slidePhotoEl.setAttribute('draggable', 'false');
      slidePhotoEl.alt = '';
      slidePhotoEl.style.display = 'none';
      slidePhotoEl.style.zIndex = '2';
      frame.appendChild(slidePhotoEl);

      // Ligne rouge continue de carrousel sur les slides (gauche bas -> angle droit haut -> sortie droite haut)
      const slidePathEl = document.createElement('div');
      slidePathEl.className = 'slide-red-path';
      slidePathEl.style.display = 'none';
      slidePathEl.style.zIndex = '3';
      slidePathEl.innerHTML =
        '<div class="slide-seg slide-seg-bl" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-v" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-tr" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-tr-end" data-export-rect style="display:none;"></div>' +
        '<div class="slide-seg slide-seg-r" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-b" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-out-r" data-export-rect></div>' +
        '<span class="role-tag slide-header-tag" data-export-text style="display:none;"></span>' +
        '<div class="slide-body-wrap" style="display:none;"></div>';
      frame.appendChild(slidePathEl);
      const segBL = slidePathEl.querySelector('.slide-seg-bl');
      const segV = slidePathEl.querySelector('.slide-seg-v');
      const segTR = slidePathEl.querySelector('.slide-seg-tr');
      const segTREnd = slidePathEl.querySelector('.slide-seg-tr-end');
      const segR = slidePathEl.querySelector('.slide-seg-r');
      const segB = slidePathEl.querySelector('.slide-seg-b');
      const segOutR = slidePathEl.querySelector('.slide-seg-out-r');
      const slideHeaderEl = slidePathEl.querySelector('.slide-header-tag');
      const slideBodyEl = slidePathEl.querySelector('.slide-body-wrap');
      container.innerHTML = `
        <span data-hero="mark" class="mark-wrap">
          <span data-hero="fill"><span class="first-row"><span class="first-line"></span><i data-hero="square" data-export-rect aria-hidden="true"></i></span><span class="last-name"></span></span>
          <span class="role-row">
            <span class="role-line role-line-left" data-export-rect aria-hidden="true"></span>
            <span class="role-tag" data-export-text></span>
            <span class="role-line role-line-right" data-export-rect aria-hidden="true"></span>
          </span>
          <span class="person-role" data-export-text></span>
        </span>
      `;

      const mark = container.querySelector('[data-hero="mark"]');
      const fill = container.querySelector('[data-hero="fill"]');
      const firstRow = container.querySelector('.first-row');
      const firstEl = container.querySelector('.first-line');
      const squareEl = container.querySelector('[data-hero="square"]');
      const lastEl = container.querySelector('.last-name');
      const roleRow = container.querySelector('.role-row');
      const roleLineLeft = container.querySelector('.role-line-left');
      const roleLineRight = container.querySelector('.role-line-right');
      const roleTag = container.querySelector('.role-tag');
      const personRoleEl = container.querySelector('.person-role');

      const stripAccents = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

      const engine = window.FORGE.createNeonEngine(mark, fill, {
        neonSplit: 2 / 3,
        radiusFactor: 0.9,
        targetLine: 'last',
        neonSide: 'right',
      });

      let currentNeonOpts = { targetLine: 'last', neonSide: 'right' };
      let currentSeed = '0099';
      let currentVariant = 'Main';
      let currentIsFirstSlide = true;
      let currentIsLastSlide = false;
      let currentActiveId = 'main';
      let currentPrevSlideId = null;
      let currentSlideHeader = '';
      let currentSlideBody = '';
      let currentSlideBodyAlign = 'Top';
      let currentBgNeonSeed = 4242;
      let measuredMainLine = null;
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
        const baseSizeRef = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const redW = Math.max(2, baseSizeRef * 0.035);
        if (latestState?.showPhotoBorder) {
          slidePhotoEl.style.border = `${redW / zoom}px solid #ff2b06`;
          slidePhotoEl.style.boxSizing = 'border-box';
          slidePhotoEl.dataset.exportBorderWidth = String(redW);
        } else {
          slidePhotoEl.style.border = 'none';
          delete slidePhotoEl.dataset.exportBorderWidth;
        }
      }

      let photoDrag = null;
      slidePhotoEl.addEventListener('pointerdown', (e) => {
        if (!latestState?.slidePhoto || currentVariant !== 'Secondary') return;
        e.preventDefault();
        e.stopPropagation();
        photoDrag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.slidePhoto.panX || 0,
          origY: latestState.slidePhoto.panY || 0,
        };
        slidePhotoEl.classList.add('is-dragging');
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
        slidePhotoEl.classList.remove('is-dragging');
      };
      slidePhotoEl.addEventListener('pointerup', endPhotoDrag);
      slidePhotoEl.addEventListener('pointercancel', endPhotoDrag);

      function renderSlideBg() {
        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;
        if (window.FORGE.renderNeonBackground && slideNeonCanvas.style.display !== 'none') {
          slideNeonCanvas.width = Math.max(1, Math.round(fw));
          slideNeonCanvas.height = Math.max(1, Math.round(fh));
          window.FORGE.renderNeonBackground(slideNeonCanvas, currentBgNeonSeed);
        }

        // Hauteur exacte de la ligne rouge sur Main (pour l'entrée de la Slide 2)
        const baseSize = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const t = Math.max(2, baseSize * 0.035);
        const yMainLine =
          measuredMainLine &&
          Math.abs(measuredMainLine.fw - fw) < 1 &&
          Math.abs(measuredMainLine.fh - fh) < 1
            ? measuredMainLine.y
            : fh - (fw * 0.07 - baseSize * 0.057);
        const xCorner = fw * 0.08;
        const yTop = fw * 0.08;
        const xRight = fw - fw * 0.08;
        // Limite basse du carré rouge : même marge de 8% que les côtés gauche et droit
        const yBottom = fh - fw * 0.08;
        const bodyGap = fw * 0.05;
        const isFirstSlide = currentIsFirstSlide;
        const isBottom = currentSlideBodyAlign === 'Bottom';

        // Rend d'abord le corps de texte pour pouvoir mesurer sa position réelle si aligné en bas
        const rawBody = (currentSlideBody || '').replace(/\r\n/g, '\n');
        const hasBody = Boolean(rawBody.trim());
        if (!hasBody) {
          slideBodyEl.style.display = 'none';
          slideBodyEl.innerHTML = '';
        } else {
          const escapeHtml = (s) =>
            s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          const formatInline = (s) =>
            escapeHtml(s)
              .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
              .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
              .replace(/\*(.+?)\*/g, '<em>$1</em>');

          const bodyFontSize = Math.max(9, Math.min(fw * 0.024, fh * 0.020));
          slideBodyEl.style.left = `${xCorner + bodyGap}px`;
          slideBodyEl.style.right = `${fw - xRight + bodyGap}px`;
          slideBodyEl.style.top = `${yTop + bodyGap}px`;
          slideBodyEl.style.bottom = `${fh - yBottom + bodyGap}px`;
          slideBodyEl.style.fontSize = `${bodyFontSize}px`;
          slideBodyEl.style.justifyContent = isBottom ? 'flex-end' : 'flex-start';
          slideBodyEl.style.display = 'flex';

          const lines = rawBody.split('\n');
          slideBodyEl.innerHTML = lines
            .map((line) => {
              const trimmed = line.trimStart();
              if (!trimmed) {
                return '<span class="slide-body-line is-empty"></span>';
              }
              if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
                return `<span class="slide-body-line is-bullet" data-export-text>• ${formatInline(trimmed.slice(2))}</span>`;
              }
              return `<span class="slide-body-line" data-export-text>${formatInline(line)}</span>`;
            })
            .join('');
        }

        // Hauteurs du cadre rouge :
        // - Top : ligne du haut fixée à yTop, ligne du bas ajustée juste sous le texte
        // - Bottom : ligne du bas fixée à yBottom, ligne du haut ajustée juste au-dessus du texte
        let yFrameTop = yTop;
        let yFrameBottom = yBottom;
        if (isBottom) {
          if (hasBody && slideBodyEl.firstElementChild) {
            const frameRect = frame.getBoundingClientRect();
            const firstLineRect = slideBodyEl.firstElementChild.getBoundingClientRect();
            const bodyTop = firstLineRect.top - frameRect.top;
            yFrameTop = Math.max(yTop, Math.min(yBottom - fw * 0.08, bodyTop - bodyGap));
          } else {
            yFrameTop = Math.max(yTop, yBottom - fw * 0.25);
          }
        } else {
          if (hasBody && slideBodyEl.lastElementChild) {
            const frameRect = frame.getBoundingClientRect();
            const lastLineRect = slideBodyEl.lastElementChild.getBoundingClientRect();
            const bodyBottom = lastLineRect.bottom - frameRect.top;
            yFrameBottom = Math.min(yBottom, Math.max(yTop + fw * 0.08, bodyBottom + bodyGap));
          } else {
            yFrameBottom = Math.min(yBottom, yTop + fw * 0.25);
          }
        }

        // Hauteur d'entrée de la ligne rouge venant de la gauche :
        // - Slide 2 (depuis Main) : hauteur exacte mesurée sur Main (yMainLine)
        // - Slide 3+ (depuis la slide précédente) : hauteur de sortie droite (yOut) de la slide précédente
        let yIn = yMainLine;
        if (!isFirstSlide) {
          yIn =
            currentPrevSlideId && typeof slideExitYs[currentPrevSlideId] === 'number'
              ? slideExitYs[currentPrevSlideId]
              : yTop;
        }

        // Hauteur de sortie à droite : choisit le côté (haut ou bas du cadre) le plus éloigné verticalement de yIn
        const yOut =
          Math.abs(yIn - yFrameTop) >= Math.abs(yIn - yFrameBottom) ? yFrameTop : yFrameBottom;

        // Mémorise la hauteur de sortie droite de cette slide pour la slide suivante
        if (currentActiveId && currentActiveId !== 'main') {
          slideExitYs[currentActiveId] = yOut;
        }

        // Segment d'entrée horizontal depuis le bord gauche jusqu'au cadre (xCorner)
        segBL.style.display = 'block';
        segBL.style.left = '0px';
        segBL.style.top = `${yIn - t / 2}px`;
        segBL.style.width = `${xCorner + t / 2}px`;
        segBL.style.height = `${t}px`;

        // Segment gauche vertical (relie toujours l'entrée yIn au cadre [yFrameTop, yFrameBottom])
        const vTop = Math.min(yFrameTop, yIn);
        const vBottom = Math.max(yFrameBottom, yIn);
        segV.style.display = 'block';
        segV.style.left = `${xCorner - t / 2}px`;
        segV.style.top = `${vTop - t / 2}px`;
        segV.style.width = `${t}px`;
        segV.style.height = `${Math.max(0, vBottom - vTop) + t}px`;

        // Segment droit vertical (ferme l'encadrement à droite)
        segR.style.display = 'block';
        segR.style.left = `${xRight - t / 2}px`;
        segR.style.top = `${yFrameTop - t / 2}px`;
        segR.style.width = `${t}px`;
        segR.style.height = `${Math.max(0, yFrameBottom - yFrameTop) + t}px`;

        // Segment bas horizontal (ferme l'encadrement en bas entre xCorner et xRight)
        segB.style.display = 'block';
        segB.style.left = `${xCorner - t / 2}px`;
        segB.style.top = `${yFrameBottom - t / 2}px`;
        segB.style.width = `${Math.max(0, xRight - xCorner) + t}px`;
        segB.style.height = `${t}px`;

        // Segment de sortie vers le bord droit à la hauteur yOut (masqué sur la dernière slide)
        if (currentIsLastSlide) {
          segOutR.style.display = 'none';
        } else {
          segOutR.style.display = 'block';
          segOutR.style.left = `${xRight - t / 2}px`;
          segOutR.style.top = `${yOut - t / 2}px`;
          segOutR.style.width = `${Math.max(0, fw - xRight) + t / 2 + 2}px`;
          segOutR.style.height = `${t}px`;
        }

        const yLine = yFrameTop;

        const headerText = (currentSlideHeader || '').trim();
        if (!headerText) {
          slideHeaderEl.style.display = 'none';
          segTREnd.style.display = 'none';

          segTR.style.left = `${xCorner - t / 2}px`;
          segTR.style.top = `${yLine - t / 2}px`;
          segTR.style.width = `${Math.max(0, xRight - xCorner) + t}px`;
          segTR.style.height = `${t}px`;
        } else {
          const headerFontSize = baseSize * 0.56;
          slideHeaderEl.textContent = headerText;
          slideHeaderEl.style.position = 'absolute';
          slideHeaderEl.style.fontSize = `${headerFontSize}px`;
          slideHeaderEl.style.whiteSpace = 'nowrap';
          slideHeaderEl.style.display = 'block';

          const rightMargin = fw - xRight + headerFontSize * 0.5;
          const textGap = headerFontSize * 0.3;

          slideHeaderEl.style.right = `${rightMargin}px`;
          slideHeaderEl.style.left = 'auto';
          // Aligne proportionnellement à .role-line (transform: translateY(0.1em) pour 0.72em) sur Main et Company
          slideHeaderEl.style.top = `${yLine - headerFontSize * 0.5 - headerFontSize * (0.1 / 0.72)}px`;

          const textW = slideHeaderEl.getBoundingClientRect().width || headerFontSize * headerText.length * 0.55;
          const textRight = fw - rightMargin;
          const textLeft = textRight - textW;

          // Ligne haute avant le texte
          segTR.style.left = `${xCorner - t / 2}px`;
          segTR.style.top = `${yLine - t / 2}px`;
          segTR.style.width = `${Math.max(0, textLeft - textGap - (xCorner - t / 2))}px`;
          segTR.style.height = `${t}px`;

          // Ligne haute après le texte jusqu'à l'angle droit (xRight)
          segTREnd.style.display = 'block';
          segTREnd.style.left = `${textRight + textGap}px`;
          segTREnd.style.top = `${yLine - t / 2}px`;
          segTREnd.style.width = `${Math.max(0, xRight - (textRight + textGap)) + t / 2}px`;
          segTREnd.style.height = `${t}px`;
        }
      }

      function parseSeed(seedStr) {
        const digits = String(seedStr || '0099').replace(/\D/g, '').padStart(4, '0').slice(0, 4);
        const firstPct = Math.min(99, parseInt(digits.slice(0, 2), 10) || 0) / 100;
        const lastPct = Math.min(99, parseInt(digits.slice(2, 4), 10) || 0) / 100;
        return { firstPct, lastPct };
      }

      function fitFontSize() {
        const frameW = frame.clientWidth;
        const frameH = frame.clientHeight;
        if (!frameW || !frameH) return;

        // Réinitialise les décalages et tailles individuelles avant mesure
        firstRow.style.marginLeft = '0px';
        lastEl.style.marginLeft = '0px';
        firstRow.style.fontSize = '1em';
        lastEl.style.fontSize = '1em';
        personRoleEl.style.fontSize = '0.68em';

        const baseSize = Math.max(12, Math.min(frameW * 0.125, frameH * 0.1875));
        mark.style.fontSize = `${baseSize}px`;

        // Réduit uniquement le bloc qui dépasse la largeur disponible (hors marges)
        const availW = mark.clientWidth || frameW * 0.95;
        if (firstRow.style.display !== 'none') {
          const fw = firstRow.getBoundingClientRect().width;
          if (fw > availW && fw > 0) {
            firstRow.style.fontSize = `${availW / fw}em`;
          }
        }
        if (lastEl.style.display !== 'none') {
          const lw = lastEl.getBoundingClientRect().width;
          if (lw > availW && lw > 0) {
            lastEl.style.fontSize = `${availW / lw}em`;
          }
        }
        if (personRoleEl.style.display !== 'none') {
          const rw = personRoleEl.getBoundingClientRect().width;
          if (rw > availW && rw > 0) {
            personRoleEl.style.fontSize = `${0.68 * (availW / rw)}em`;
          }
        }

        // Applique les décalages en % de l'espace libre restant (hors marges) selon la seed AABB
        const { firstPct, lastPct } = parseSeed(currentSeed);
        const finalAvailW = mark.clientWidth || availW;
        if (firstRow.style.display !== 'none') {
          const freeFirst = Math.max(0, finalAvailW - firstRow.getBoundingClientRect().width);
          firstRow.style.marginLeft = `${freeFirst * firstPct}px`;
        }
        if (lastEl.style.display !== 'none') {
          const freeLast = Math.max(0, finalAvailW - lastEl.getBoundingClientRect().width);
          lastEl.style.marginLeft = `${freeLast * lastPct}px`;
        }

        // Étend les barres rouges exactement bord à bord jusqu'aux bords gauche et droit du cadre
        const frameRect = frame.getBoundingClientRect();
        const markRect = mark.getBoundingClientRect();
        const leftExt = markRect.left - frameRect.left;
        const rightExt = Math.max(0, frameRect.right - markRect.right);
        roleRow.style.left = `${-leftExt - 2}px`;
        roleRow.style.right = 'auto';
        roleRow.style.width = `${frameRect.width + 4}px`;
        roleRow.style.setProperty('--right-ext', `${rightExt + 2}px`);

        // Mémorise la position verticale exacte du centre de la ligne rouge sur Main
        if (roleLineLeft.style.display !== 'none') {
          const lineRect = roleLineLeft.getBoundingClientRect();
          if (lineRect.height > 0) {
            measuredMainLine = {
              fw: frameRect.width,
              fh: frameRect.height,
              y: (lineRect.top + lineRect.bottom) / 2 - frameRect.top,
            };
          }
        }

        // Centre verticalement le rôle entre la barre rouge et le bas du cadre
        if (personRoleEl.style.display !== 'none') {
          const refEl = roleLineLeft.style.display !== 'none' ? roleLineLeft : roleRow;
          const refRect = refEl.getBoundingClientRect();
          const midY = (refRect.bottom + frameRect.bottom) / 2;
          personRoleEl.style.top = `${midY - markRect.top}px`;
        }

        // Calque noir flouté qui épouse le prénom (quelle que soit sa position) et le bas du cadre
        if (overlayLayer && overlayLayer.getContext) {
          const hasFirst = firstRow.style.display !== 'none';
          const hasLast = lastEl.style.display !== 'none';
          const fw = Math.max(1, Math.round(frameRect.width));
          const fh = Math.max(1, Math.round(frameRect.height));
          overlayLayer.width = fw;
          overlayLayer.height = fh;
          const octx = overlayLayer.getContext('2d');
          octx.clearRect(0, 0, fw, fh);

          const fontSizePx = parseFloat(mark.style.fontSize) || 40;
          const letterW = fontSizePx * 0.65;
          const blurPx = Math.max(12, letterW * 1.65);
          const pad = blurPx * 3;
          const shift = blurPx * 1.5;

          if (hasFirst || hasLast) {
            octx.save();
            octx.filter = `blur(${blurPx}px)`;
            octx.fillStyle = 'rgba(12, 8, 9, 0.99)';

            if (hasLast) {
              const lRect = lastEl.getBoundingClientRect();
              const yLast = lRect.top - frameRect.top - shift;
              octx.fillRect(-pad, yLast, fw + pad * 2, fh + pad - yLast);
            }
            if (hasFirst) {
              const fRect = firstRow.getBoundingClientRect();
              const yFirst = fRect.top - frameRect.top - shift;
              const x0 = fRect.left - frameRect.left - shift;
              const x1 = fRect.right - frameRect.left + shift;
              octx.fillRect(x0, yFirst, x1 - x0, fh + pad - yFirst);
            }
            octx.restore();
          }
        }
      }

      return {
        update(state, renderScale) {
          latestState = state;
          const activeId = state.activeSlide || 'main';
          currentActiveId = activeId;
          currentVariant = activeId === 'main' ? 'Main' : 'Secondary';
          const slides = Array.isArray(state.slides) ? state.slides : [];
          const activeIdx = slides.findIndex((s) => s.id === activeId);
          currentIsFirstSlide = activeIdx === 0;
          currentIsLastSlide = slides.length > 0 && activeIdx === slides.length - 1;
          currentPrevSlideId = activeIdx > 0 ? slides[activeIdx - 1].id : null;
          if (currentVariant === 'Secondary') {
            mark.style.display = 'none';
            if (overlayLayer && overlayLayer.getContext) {
              const octx = overlayLayer.getContext('2d');
              octx.clearRect(0, 0, overlayLayer.width, overlayLayer.height);
            }
            state.slideBgSeeds = state.slideBgSeeds || {};
            state.slideBgSeeds[activeId] = state.bgNeonSeed || '4242';
            currentBgNeonSeed =
              parseInt(String(state.slideBgSeeds[activeId]).replace(/\D/g, ''), 10) || 4242;
            state.slideHeaders = state.slideHeaders || {};
            state.slideHeaders[activeId] = state.slideHeader || '';
            currentSlideHeader = state.slideHeaders[activeId];
            state.slideBodies = state.slideBodies || {};
            state.slideBodies[activeId] = state.slideBody || '';
            currentSlideBody = state.slideBodies[activeId];
            state.slideBodyAligns = state.slideBodyAligns || {};
            state.slideBodyAligns[activeId] = state.slideBodyAlign || 'Top';
            currentSlideBodyAlign = state.slideBodyAligns[activeId];
            state.slidePhotos = state.slidePhotos || {};
            state.slidePhotos[activeId] = state.slidePhoto || null;
            if (state.slidePhoto && state.slidePhoto.url) {
              if (slidePhotoEl.getAttribute('src') !== state.slidePhoto.url) {
                slidePhotoEl.src = state.slidePhoto.url;
              }
              slidePhotoEl.style.display = 'block';
              applyPhotoTransform();
            } else {
              slidePhotoEl.style.display = 'none';
              slidePhotoEl.removeAttribute('src');
            }
            slideBgEl.style.display = 'block';
            slideBgEl.style.zIndex = '1';
            slidePathEl.style.display = 'block';
            if (state.slideBgMode === 'Uploaded image' && state.slideBgImage && state.slideBgImage.url) {
              slideNeonCanvas.style.display = 'none';
              slideBgEl.style.backgroundImage = `url("${state.slideBgImage.url}")`;
              const nbSeed = parseInt(String(state.neonBorderSeed || '4242').replace(/\D/g, ''), 10) || 4242;
              frame._templateBg = {
                img: state.slideBgImage.img,
                overlay: 'rgba(12, 8, 9, 0.6)',
                neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
              };
            } else {
              slideBgEl.style.backgroundImage = '';
              slideNeonCanvas.style.display = 'block';
              frame._templateBg = {
                neonSeed: currentBgNeonSeed,
                overlay: 'rgba(12, 8, 9, 0.6)',
              };
            }
            renderSlideBg();
            window.FORGE.syncNeonBorderOverlay?.(frame);
            return;
          }
          slideBgEl.style.display = 'none';
          slidePathEl.style.display = 'none';
          slidePhotoEl.style.display = 'none';
          frame._templateBg = null;
          mark.style.display = 'flex';

          const first = stripAccents(state.firstName).toUpperCase();
          const last = stripAccents(state.lastName).toUpperCase();
          const status = template.getStatusText(state);
          const showLine = state.showLine !== false;
          const hasFirst = Boolean(first.trim());
          const hasLast = Boolean(last.trim());
          const hasText = hasFirst || hasLast;

          firstRow.style.display = hasFirst ? 'block' : 'none';
          firstEl.textContent = first;
          squareEl.style.display = hasFirst ? 'inline-block' : 'none';
          lastEl.textContent = last;
          lastEl.style.display = hasLast ? 'block' : 'none';
          roleTag.textContent = status;
          roleTag.style.display = status ? '' : 'none';
          roleLineLeft.style.display = showLine ? '' : 'none';
          roleLineRight.style.display = showLine && status ? '' : 'none';
          roleRow.style.gap = status && showLine ? '0.24em' : '0';
          roleRow.style.justifyContent = showLine ? '' : 'flex-end';
          roleRow.style.paddingRight = !showLine && status ? 'calc(0.65em + var(--right-ext, 0px))' : '0';
          roleRow.style.display = hasText && (status || showLine) ? 'flex' : 'none';

          const roleText = (state.roleText || '').trim();
          personRoleEl.textContent = roleText;
          personRoleEl.style.display = roleText ? 'block' : 'none';

          const pos = state.neonPos || 'bottom-right';
          currentNeonOpts = {
            targetLine: pos.startsWith('top') ? 'first' : 'last',
            neonSide: pos.endsWith('left') ? 'left' : 'right',
          };
          currentSeed = state.posSeed ?? '0099';

          fitFontSize();
          engine.render(renderScale, currentNeonOpts);
        },
        rerender(renderScale) {
          if (currentVariant === 'Secondary') {
            renderSlideBg();
            applyPhotoTransform();
            return;
          }
          fitFontSize();
          engine.render(renderScale, currentNeonOpts);
        },
        destroy() {
          slidePhotoEl.remove();
          slidePathEl.remove();
          slideBgEl.remove();
          frame._templateBg = null;
          engine.destroy();
        },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
