// Modèle "Neon border" : génère des néons FORGE directement sur les 4 bordures (partiellement hors cadre),
// sur fond 100 % transparent ou par-dessus une photo optionnelle déplaçable / redimensionnable.
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const THICKNESS_MAP = {
    'Thin (10%)': 0.1,
    'Medium (18%)': 0.18,
    'Thick (28%)': 0.28,
    'Extra thick (38%)': 0.38,
  };

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function formatSeed(raw) {
    return String(raw || '4242').replace(/\D/g, '').padStart(4, '0').slice(0, 4);
  }

  const template = {
    id: 'neon-border',
    label: 'Neon border',
    category: 'resource',

    defaultState() {
      return {
        borderPhoto: null,
        bgNeonSeed: '4242',
        borderThickness: 'Medium (18%)',
        showRedHairline: false,
        previewCheckerboard: true,
      };
    },

    fields: [
      {
        key: 'borderPhoto',
        label: 'Image (optional)',
        type: 'image',
        adjustable: true,
      },
      {
        key: 'bgNeonSeed',
        label: 'Neon pattern (seed)',
        type: 'seed',
        buttonLabel: 'Generate new border',
      },
      {
        key: 'borderThickness',
        label: 'Border reach',
        type: 'select',
        options: ['Thin (10%)', 'Medium (18%)', 'Thick (28%)', 'Extra thick (38%)'],
      },
      {
        key: 'showRedHairline',
        label: 'Show crisp red inner frame',
        type: 'checkbox',
      },
      {
        key: 'previewCheckerboard',
        label: 'Checkerboard preview',
        type: 'checkbox',
      },
    ],

    getFilename(state, formatId) {
      const seed = formatSeed(state.bgNeonSeed);
      return `FORGE_NeonBorder_${seed}_${formatId}.png`;
    },

    mount(container, frameEl) {
      const frame = frameEl || container;
      frame.classList.add('no-edge-fade');
      frame._disableEdgeFade = true;
      frame._templateBg = null;

      const overlayLayer = frame.querySelector('#bg-overlay-layer');
      if (overlayLayer && overlayLayer.getContext) {
        const octx = overlayLayer.getContext('2d');
        octx.clearRect(0, 0, overlayLayer.width, overlayLayer.height);
      }

      container.innerHTML = '';

      const canvas = document.createElement('canvas');
      canvas.className = 'neon-border-canvas';
      canvas.style.position = 'absolute';
      canvas.style.display = 'block';
      container.appendChild(canvas);

      const neonCanvas = document.createElement('canvas');

      let latestState = template.defaultState();
      let lastScale = 1;
      let dragState = null;

      function applyCheckerboard() {
        const hasPhoto = Boolean(latestState?.borderPhoto?.img);
        const useChecker = !hasPhoto && Boolean(latestState && latestState.previewCheckerboard);
        frame.classList.toggle('is-transparent', useChecker);
      }

      function positionCanvas() {
        const frameRect = frame.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        if (!frameRect.width || !frameRect.height) return null;

        canvas.style.left = `${frameRect.left - containerRect.left}px`;
        canvas.style.top = `${frameRect.top - containerRect.top}px`;
        canvas.style.width = `${frameRect.width}px`;
        canvas.style.height = `${frameRect.height}px`;
        return { w: frameRect.width, h: frameRect.height };
      }

      function render(renderScale) {
        const dims = positionCanvas();
        if (!dims) return;

        applyCheckerboard();
        frame._templateBg = null;

        const scale = Math.max(1, Math.min(2.5, Number(renderScale) || lastScale || 1));
        lastScale = scale;

        const w = Math.max(1, Math.round(dims.w * scale));
        const h = Math.max(1, Math.round(dims.h * scale));

        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        if (neonCanvas.width !== w || neonCanvas.height !== h) {
          neonCanvas.width = w;
          neonCanvas.height = h;
        }

        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, w, h);

        // 1. Optional photo drawn underneath the transparent neon border
        const photoData = latestState?.borderPhoto;
        const img = photoData?.img;
        canvas.style.cursor = img ? (dragState ? 'grabbing' : 'grab') : 'default';
        canvas.style.pointerEvents = img ? 'auto' : 'none';

        if (img && img.naturalWidth && img.naturalHeight) {
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const zoom = photoData.zoom || 1;
          const panX = photoData.panX || 0;
          const panY = photoData.panY || 0;
          const coverScale = Math.max(w / iw, h / ih);
          const dw = iw * coverScale * zoom;
          const dh = ih * coverScale * zoom;
          const dx = (w - dw) / 2 + panX * w;
          const dy = (h - dh) / 2 + panY * h;
          ctx.drawImage(img, dx, dy, dw, dh);
        }

        // 2. Native WebGL2 neon border rendered cleanly on top
        const seedVal = parseSeed(latestState.bgNeonSeed);
        const thicknessPct = THICKNESS_MAP[latestState.borderThickness] ?? 0.18;

        if (window.FORGE.renderNeonBorder) {
          window.FORGE.renderNeonBorder(neonCanvas, seedVal, thicknessPct);
          ctx.drawImage(neonCanvas, 0, 0, w, h);
        }

        // 3. Optional crisp FORGE red inner frame hairline
        if (latestState.showRedHairline) {
          const minDim = Math.min(w, h);
          const borderPx = Math.max(1, Math.round(minDim * thicknessPct));
          const innerW = Math.max(0, w - borderPx * 2);
          const innerH = Math.max(0, h - borderPx * 2);
          if (innerW > 0 && innerH > 0) {
            ctx.save();
            const lw = Math.max(1, Math.round(1.5 * scale));
            ctx.strokeStyle = '#ff2b06';
            ctx.lineWidth = lw;
            const half = lw / 2;
            ctx.strokeRect(borderPx - half, borderPx - half, innerW + lw, innerH + lw);
            ctx.restore();
          }
        }
      }

      canvas.addEventListener('pointerdown', (e) => {
        if (!latestState?.borderPhoto?.img) return;
        e.preventDefault();
        e.stopPropagation();
        dragState = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          origX: latestState.borderPhoto.panX || 0,
          origY: latestState.borderPhoto.panY || 0,
        };
        canvas.style.cursor = 'grabbing';
        canvas.setPointerCapture(e.pointerId);
      });

      canvas.addEventListener('pointermove', (e) => {
        if (!dragState || e.pointerId !== dragState.id || !latestState?.borderPhoto) return;
        e.stopPropagation();
        const fw = frame.clientWidth || 1;
        const fh = frame.clientHeight || 1;
        latestState.borderPhoto.panX = dragState.origX + (e.clientX - dragState.startX) / fw;
        latestState.borderPhoto.panY = dragState.origY + (e.clientY - dragState.startY) / fh;
        render(1);
      });

      const endDrag = (e) => {
        if (!dragState || e.pointerId !== dragState.id) return;
        e.stopPropagation();
        dragState = null;
        canvas.style.cursor = latestState?.borderPhoto?.img ? 'grab' : 'default';
      };
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);

      return {
        update(state, renderScale) {
          latestState = state || template.defaultState();
          render(renderScale || 1);
        },
        rerender(renderScale) {
          render(renderScale || 1);
        },
        destroy() {
          canvas.remove();
          frame._templateBg = null;
          frame.classList.remove('no-edge-fade', 'is-transparent');
          frame._disableEdgeFade = false;
        },
      };
    },
  };

  window.FORGE.templates.push(template);
})();
