// Modèle "Sponsors" : Logo au premier plan, Background derrière calque noir 95%, Texte centré, Statut + box & barre rouge.
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const template = {
    id: 'sponsors',
    label: 'Company',

    defaultState() {
      return {
        logoImage: null,
        showPhotoBorder: false,
        bgMode: 'FORGE Neon (generated)',
        bgImage: null,
        showNeonBorder: false,
        neonBorderSeed: '4242',
        bgNeonSeed: '4242',
        sponsorText: '',
        statusMode: 'Sponsor',
        customStatus: '',
        showLine: true,
      };
    },

    fields: [
      { key: 'logoImage', label: 'Logo', type: 'image', adjustable: true },
      {
        key: 'showPhotoBorder',
        label: 'Red border around image',
        type: 'checkbox',
        visibleWhen: (state) => Boolean(state.logoImage?.url),
      },
      {
        key: 'bgMode',
        label: 'Background',
        type: 'select',
        options: ['FORGE Neon (generated)', 'Uploaded image'],
      },
      {
        key: 'bgImage',
        label: 'Background image',
        type: 'image',
        visibleWhen: (state) => state.bgMode !== 'FORGE Neon (generated)',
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
        key: 'bgNeonSeed',
        label: 'Neon background (seed)',
        type: 'seed',
        buttonLabel: 'Generate new background',
        visibleWhen: (state) => state.bgMode === 'FORGE Neon (generated)',
      },
      { key: 'sponsorText', label: 'Text', type: 'text', placeholder: 'SPONSOR NAME' },
      {
        key: 'statusMode',
        label: 'Status',
        type: 'select',
        options: ['Sponsor', 'Community', 'Partner', 'Gold', 'Fondateur', 'Custom'],
      },
      {
        key: 'customStatus',
        label: 'Custom status',
        type: 'text',
        placeholder: 'e.g. Gold Partner...',
        visibleWhen: (state) => state.statusMode === 'Custom',
      },
      {
        key: 'showLine',
        label: 'Show red line',
        type: 'checkbox',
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
          .replace(/[^a-zA-Z0-9_-]/g, '') || 'Sponsor';
      const role = clean(this.getStatusText(state));
      const text = clean(state.sponsorText);
      return `FORGE_${role}_${text}_${formatId}.png`;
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

      // Calque Background + calque noir 95% propres au modèle Sponsors
      const sponsorBgEl = document.createElement('div');
      sponsorBgEl.className = 'sponsor-bg-layer';
      sponsorBgEl.innerHTML = '<canvas class="sponsor-neon-bg"></canvas><div class="sponsor-bg-shade"></div>';
      frame.insertBefore(sponsorBgEl, frame.firstChild);
      const sponsorNeonCanvas = sponsorBgEl.querySelector('.sponsor-neon-bg');
      const sponsorShadeEl = sponsorBgEl.querySelector('.sponsor-bg-shade');

      const logoEl = document.createElement('img');
      logoEl.className = 'sponsor-logo';
      logoEl.setAttribute('data-export-img', '');
      logoEl.setAttribute('draggable', 'false');
      logoEl.alt = '';
      logoEl.style.display = 'none';
      frame.appendChild(logoEl);

      container.innerHTML = `
        <div class="sponsor-stage">
          <span data-hero="mark" class="mark-wrap mark-wrap-centered">
            <span class="sponsor-title" data-export-text></span>
            <span class="role-row role-row-centered">
              <span class="role-line role-line-flex" data-export-rect aria-hidden="true"></span>
              <span class="sponsor-box" data-export-box>
                <span class="role-tag" data-export-text></span>
              </span>
              <span class="role-line role-line-flex" data-export-rect aria-hidden="true"></span>
            </span>
          </span>
        </div>
      `;
      const mark = container.querySelector('[data-hero="mark"]');
      const titleEl = container.querySelector('.sponsor-title');
      const roleRow = container.querySelector('.role-row');
      const roleLines = container.querySelectorAll('.role-line');
      const sponsorBox = container.querySelector('.sponsor-box');
      const roleTag = container.querySelector('.role-tag');

      const stripAccents = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      let latestState = null;

      function applyLogoTransform() {
        const logoData = latestState?.logoImage;
        if (!logoData) {
          logoEl.style.transform = 'translate(-50%, -50%)';
          return;
        }
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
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

      let logoDrag = null;
      logoEl.addEventListener('pointerdown', (e) => {
        if (!latestState?.logoImage) return;
        e.preventDefault();
        e.stopPropagation();
        logoDrag = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.logoImage.panX || 0,
          origY: latestState.logoImage.panY || 0,
        };
        logoEl.classList.add('is-dragging');
        logoEl.setPointerCapture(e.pointerId);
      });

      logoEl.addEventListener('pointermove', (e) => {
        if (!logoDrag || e.pointerId !== logoDrag.id || !latestState?.logoImage) return;
        e.stopPropagation();
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        latestState.logoImage.panX = logoDrag.origX + (e.clientX - logoDrag.startX) / fw;
        latestState.logoImage.panY = logoDrag.origY + (e.clientY - logoDrag.startY) / fh;
        applyLogoTransform();
      });

      const endLogoDrag = (e) => {
        if (!logoDrag || e.pointerId !== logoDrag.id) return;
        e.stopPropagation();
        logoDrag = null;
        logoEl.classList.remove('is-dragging');
      };
      logoEl.addEventListener('pointerup', endLogoDrag);
      logoEl.addEventListener('pointercancel', endLogoDrag);

      function layout() {
        const frameW = frame.clientWidth;
        const frameH = frame.clientHeight;
        if (!frameW || !frameH) return;

        const baseSize = Math.max(12, Math.min(frameW * 0.125, frameH * 0.1875));
        mark.style.fontSize = `${baseSize}px`;
        titleEl.style.fontSize = '1em';

        // Réduit uniquement le titre s'il dépasse la largeur disponible sur une ligne
        const availW = mark.clientWidth || frameW * 0.95;
        if (titleEl.style.display !== 'none') {
          const tw = titleEl.getBoundingClientRect().width;
          if (tw > availW && tw > 0) {
            titleEl.style.fontSize = `${availW / tw}em`;
          }
        }

        const frameRect = frame.getBoundingClientRect();
        const markRect = mark.getBoundingClientRect();
        const leftExt = markRect.left - frameRect.left;
        roleRow.style.left = `${-leftExt - 2}px`;
        roleRow.style.right = 'auto';
        roleRow.style.width = `${frameRect.width + 4}px`;
        // Met à jour le fond néon si actif
        if (latestState?.bgMode === 'FORGE Neon (generated)' && window.FORGE.renderNeonBackground) {
          sponsorNeonCanvas.width = Math.max(1, Math.round(frameW));
          sponsorNeonCanvas.height = Math.max(1, Math.round(frameH));
          const seedVal = parseInt(String(latestState.bgNeonSeed || '4242').replace(/\D/g, ''), 10) || 4242;
          window.FORGE.renderNeonBackground(sponsorNeonCanvas, seedVal);
        }
        applyLogoTransform();
      }

      return {
        update(state) {
          latestState = state;
          // Background : soit Néons FORGE générés (+ calque #0c0809 à 80%), soit Image importée (+ calque #0c0809 à 95%)
          if (state.bgMode === 'FORGE Neon (generated)') {
            const seedVal = parseInt(String(state.bgNeonSeed || '4242').replace(/\D/g, ''), 10) || 4242;
            sponsorBgEl.style.display = 'block';
            sponsorBgEl.style.backgroundImage = '';
            sponsorNeonCanvas.style.display = 'block';
            sponsorShadeEl.style.display = 'block';
            sponsorShadeEl.style.background = 'rgba(12, 8, 9, 0.6)';
            frame._templateBg = { neonSeed: seedVal, overlay: 'rgba(12, 8, 9, 0.6)' };
          } else if (state.bgImage && state.bgImage.url) {
            sponsorBgEl.style.display = 'block';
            sponsorBgEl.style.backgroundImage = `url("${state.bgImage.url}")`;
            sponsorNeonCanvas.style.display = 'none';
            sponsorShadeEl.style.display = 'block';
            sponsorShadeEl.style.background = 'rgba(12, 8, 9, 0.95)';
            const nbSeed = parseInt(String(state.neonBorderSeed || '4242').replace(/\D/g, ''), 10) || 4242;
            frame._templateBg = {
              img: state.bgImage.img,
              overlay: 'rgba(12, 8, 9, 0.95)',
              neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            sponsorBgEl.style.display = 'none';
            sponsorBgEl.style.backgroundImage = '';
            sponsorNeonCanvas.style.display = 'none';
            frame._templateBg = null;
          }

          // Logo au premier plan
          if (state.logoImage && state.logoImage.url) {
            logoEl.src = state.logoImage.url;
            logoEl.style.display = 'block';
          } else {
            logoEl.removeAttribute('src');
            logoEl.style.display = 'none';
          }

          const title = stripAccents(state.sponsorText).toUpperCase();
          window.FORGE.syncNeonBorderOverlay?.(frame);
          const hasTitle = Boolean(title.trim());
          titleEl.textContent = title;
          titleEl.style.display = hasTitle ? 'block' : 'none';

          const status = template.getStatusText(state);
          const showLine = state.showLine !== false;

          roleTag.textContent = status;
          roleTag.style.display = status ? '' : 'none';
          sponsorBox.style.display = status ? 'inline-flex' : 'none';
          sponsorBox.style.borderColor = showLine ? '#ff2b06' : 'transparent';
          for (const line of roleLines) {
            line.style.display = showLine ? '' : 'none';
          }
          roleRow.style.display = status || showLine ? 'flex' : 'none';

          layout();
        },
        rerender() {
          layout();
        },
        destroy() {
          logoEl.remove();
          sponsorBgEl.remove();
          frame._templateBg = null;
          frame.classList.remove('no-edge-fade');
          frame._disableEdgeFade = false;
        },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
