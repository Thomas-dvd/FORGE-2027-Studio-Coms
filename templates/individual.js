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
        slideBgImage: null,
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
      return `FORGE_${role}_${first}_${last}_${formatId}.png`;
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

      // Ligne rouge continue de carrousel sur les slides (gauche bas -> angle droit haut -> sortie droite haut)
      const slidePathEl = document.createElement('div');
      slidePathEl.className = 'slide-red-path';
      slidePathEl.style.display = 'none';
      slidePathEl.innerHTML =
        '<div class="slide-seg slide-seg-bl" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-v" data-export-rect></div>' +
        '<div class="slide-seg slide-seg-tr" data-export-rect></div>';
      frame.appendChild(slidePathEl);
      const segBL = slidePathEl.querySelector('.slide-seg-bl');
      const segV = slidePathEl.querySelector('.slide-seg-v');
      const segTR = slidePathEl.querySelector('.slide-seg-tr');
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
      let currentBgNeonSeed = 4242;

      function renderSlideBg() {
        const fw = frame.clientWidth;
        const fh = frame.clientHeight;
        if (!fw || !fh) return;
        if (window.FORGE.renderNeonBackground && slideNeonCanvas.style.display !== 'none') {
          slideNeonCanvas.width = Math.max(1, Math.round(fw));
          slideNeonCanvas.height = Math.max(1, Math.round(fh));
          window.FORGE.renderNeonBackground(slideNeonCanvas, currentBgNeonSeed);
        }

        // Aligne la ligne rouge sur la hauteur exacte de la barre de Main
        const baseSize = Math.max(12, Math.min(fw * 0.125, fh * 0.1875));
        const t = Math.max(2, baseSize * 0.035);
        const yBottom = fh - (fw * 0.07 - baseSize * 0.057);
        const xCorner = fw * 0.08;
        const yTop = fw * 0.08;
        const isFirstSlide = currentIsFirstSlide;

        if (isFirstSlide) {
          segBL.style.display = 'block';
          segV.style.display = 'block';
          segBL.style.left = '0px';
          segBL.style.top = `${yBottom - t / 2}px`;
          segBL.style.width = `${xCorner + t / 2}px`;
          segBL.style.height = `${t}px`;

          segV.style.left = `${xCorner - t / 2}px`;
          segV.style.top = `${yTop - t / 2}px`;
          segV.style.width = `${t}px`;
          segV.style.height = `${Math.max(0, yBottom - yTop) + t}px`;

          segTR.style.left = `${xCorner - t / 2}px`;
          segTR.style.top = `${yTop - t / 2}px`;
          segTR.style.width = `${fw - xCorner + t / 2 + 2}px`;
          segTR.style.height = `${t}px`;
        } else {
          // À partir de la slide 2 : ligne rouge uniquement en haut, bord à bord
          segBL.style.display = 'none';
          segV.style.display = 'none';
          segTR.style.left = '0px';
          segTR.style.top = `${yTop - t / 2}px`;
          segTR.style.width = `${fw + 2}px`;
          segTR.style.height = `${t}px`;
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
          const activeId = state.activeSlide || 'main';
          currentVariant = activeId === 'main' ? 'Main' : 'Secondary';
          const slides = Array.isArray(state.slides) ? state.slides : [];
          currentIsFirstSlide = slides.length > 0 && slides[0].id === activeId;
          if (currentVariant === 'Secondary') {
            mark.style.display = 'none';
            if (overlayLayer && overlayLayer.getContext) {
              const octx = overlayLayer.getContext('2d');
              octx.clearRect(0, 0, overlayLayer.width, overlayLayer.height);
            }
            currentBgNeonSeed =
              parseInt(String(state.bgNeonSeed || '4242').replace(/\D/g, ''), 10) || 4242;
            slideBgEl.style.display = 'block';
            slideBgEl.style.zIndex = '1';
            slidePathEl.style.display = 'block';
            if (state.slideBgMode === 'Uploaded image' && state.slideBgImage && state.slideBgImage.url) {
              slideNeonCanvas.style.display = 'none';
              slideBgEl.style.backgroundImage = `url("${state.slideBgImage.url}")`;
              frame._templateBg = {
                img: state.slideBgImage.img,
                overlay: 'rgba(12, 8, 9, 0.6)',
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
            return;
          }
          slideBgEl.style.display = 'none';
          slidePathEl.style.display = 'none';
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
            return;
          }
          fitFontSize();
          engine.render(renderScale, currentNeonOpts);
        },
        destroy() {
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
