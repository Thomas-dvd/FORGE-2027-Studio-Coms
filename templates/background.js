// Modèle "Background" : génère et exporte uniquement le fond néon FORGE (identique au background de Sponsors) dans les différents formats.
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.templates = window.FORGE.templates || [];

  const template = {
    id: 'background',
    label: 'Background generator',
    category: 'resource',

    defaultState() {
      return {
        bgNeonSeed: '4242',
        showOverlay: false,
      };
    },

    fields: [
      {
        key: 'bgNeonSeed',
        label: 'Neon background (seed)',
        type: 'seed',
        buttonLabel: 'Generate new background',
      },
      {
        key: 'showOverlay',
        label: 'Add dark overlay (60%)',
        type: 'checkbox',
      },
    ],

    getFilename(state, formatId) {
      const seed = String(state.bgNeonSeed || '4242').replace(/\D/g, '').padStart(4, '0').slice(0, 4);
      return `FORGE_Background_${seed}_${formatId}.png`;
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

      const bgEl = document.createElement('div');
      bgEl.className = 'sponsor-bg-layer';
      bgEl.style.display = 'block';
      bgEl.innerHTML = '<canvas class="sponsor-neon-bg" style="display: block;"></canvas><div class="sponsor-bg-shade" style="display: block; background: rgba(12, 8, 9, 0.6);"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');
      container.innerHTML = '';

      let latestState = null;

      function layout() {
        const frameW = frame.clientWidth;
        const frameH = frame.clientHeight;
        if (!frameW || !frameH) return;

        if (window.FORGE.renderNeonBackground) {
          neonCanvas.width = Math.max(1, Math.round(frameW));
          neonCanvas.height = Math.max(1, Math.round(frameH));
          const seedVal = parseInt(String(latestState?.bgNeonSeed || '4242').replace(/\D/g, ''), 10) || 4242;
          window.FORGE.renderNeonBackground(neonCanvas, seedVal);
        }
      }

      return {
        update(state) {
          latestState = state;
          const seedVal = parseInt(String(state.bgNeonSeed || '4242').replace(/\D/g, ''), 10) || 4242;
          const useOverlay = Boolean(state.showOverlay);
          shadeEl.style.display = useOverlay ? 'block' : 'none';
          frame._templateBg = {
            neonSeed: seedVal,
            overlay: useOverlay ? 'rgba(12, 8, 9, 0.6)' : null,
          };
          layout();
        },
        rerender() {
          layout();
        },
        destroy() {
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
