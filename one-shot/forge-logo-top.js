// One-shot "FORGE Paris Logo" : logo vectoriel officiel FORGE + Paris dessous (tracé exact du site forgeparis.com)
// + tagline exacte du Hero ("Forging Europe’s next AI founders").
(function () {
  window.FORGE = window.FORGE || {};
  window.FORGE.oneShotTemplates = window.FORGE.oneShotTemplates || [];

  const COLORS = {
    dark: '#0c0809',
    red: '#ff2b06',
    paper: '#fffef9',
    cream: '#edece4',
  };

  const BG_MODES = ['FORGE Neon (generated)', 'Dark (#0c0809)', 'Transparent', 'Uploaded image'];

  // Tracés vectoriels exacts extraits de forge-paris_04_principal_transparent.svg (Drive commun ASES France)
  const FORGE_D =
    'm 272.37886,232.112 h 292.456 v 86.79 h -176.21 v 62.068 h 151.488 v 83.108 h -151.488 V 594 h -116.246 z M 784.71278,225.8 q 93.628,0 144.65,47.866 51.022,47.866 51.022,139.39 0,91.524 -51.022,139.39 -51.022,47.866 -144.65,47.866 -93.628,0 -144.65,-47.34 -50.496,-47.866 -50.496,-139.916 0,-92.05 50.496,-139.39 51.022,-47.866 144.65,-47.866 z m 0,86.79 q -37.346,0 -56.808,22.618 -19.462,22.618 -19.462,61.016 v 33.664 q 0,38.398 19.462,61.016 19.462,22.618 56.808,22.618 37.346,0 56.808,-22.618 19.988,-22.618 19.988,-61.016 v -33.664 q 0,-38.398 -19.988,-61.016 -19.462,-22.618 -56.808,-22.618 z m 583.34412,30.508 q 0,33.138 -17.884,59.964 -17.884,26.826 -52.074,39.45 L 1378.5769,594 h -130.448 l -64.172,-132.026 h -43.132 V 594 h -116.246 V 232.112 h 221.446 q 38.924,0 66.276,15.254 27.878,14.728 41.554,40.502 14.202,25.248 14.202,55.23 z m -118.35,4.734 q 0,-14.202 -9.468,-23.67 -9.468,-9.468 -23.144,-9.468 h -76.27 v 66.802 h 76.27 q 13.676,0 23.144,-9.468 9.468,-9.994 9.468,-24.196 z M 1587.935,225.8 q 52.074,0 93.628,15.78 41.554,15.78 65.75,46.814 24.722,30.508 24.722,74.692 h -110.986 q 0,-22.618 -19.988,-36.294 -19.988,-14.202 -48.392,-14.202 -41.028,0 -62.068,22.092 -21.04,21.566 -21.04,61.542 v 33.664 q 0,39.976 21.04,62.068 21.04,21.566 62.068,21.566 28.404,0 48.392,-13.15 19.988,-13.676 19.988,-34.716 h -82.056 v -73.64 h 193.042 V 594 h -59.964 l -11.572,-35.768 q -49.444,42.08 -129.396,42.08 -89.946,0 -135.182,-46.814 -45.236,-47.34 -45.236,-140.442 0,-92.05 51.022,-139.39 51.548,-47.866 146.228,-47.866 z m 237.7621,6.312 h 312.97 v 86.79 h -196.724 v 49.97 h 168.32 v 83.108 h -168.32 v 55.23 h 200.406 V 594 h -316.652 z';

  const PARIS_D =
    'm 336.048,720.816 2.38,-9.52 h 21.42 q 29.036,0 48.552,-12.852 19.992,-12.852 31.892,-32.844 11.9,-20.468 17.136,-43.316 5.236,-23.324 5.236,-43.792 0,-23.8 -8.568,-36.652 -8.568,-13.328 -28.084,-13.328 -6.664,0 -9.996,3.332 -2.856,3.332 -4.76,12.376 -1.904,8.568 -6.188,25.228 l -62.832,236.096 q -3.332,13.328 -2.856,22.372 0.476,8.568 7.616,13.328 7.616,4.284 23.324,5.236 l -1.904,9.52 q -16.184,-0.952 -37.604,-0.952 -21.42,-0.476 -45.22,-0.476 -27.132,0 -51.884,0.476 -24.276,0 -38.556,0.952 l 1.904,-9.52 q 16.184,-0.952 25.228,-3.808 9.044,-2.856 14.28,-11.424 5.236,-8.568 9.52,-25.704 l 62.832,-236.096 q 2.856,-14.28 2.856,-22.848 0.476,-8.568 -6.188,-12.852 -6.664,-4.284 -24.752,-5.236 l 2.38,-9.52 q 13.804,0.476 38.08,0.952 24.752,0.476 49.028,0.476 17.136,0 34.272,-0.476 17.612,-0.476 35.224,-0.476 62.832,0 92.82,17.612 30.464,17.612 30.464,54.264 0,37.128 -26.18,66.64 -26.18,29.036 -73.304,46.172 -46.648,16.66 -108.528,16.66 z m 283.21997,109.48 q 4.76,0 9.996,-3.808 5.236,-3.808 10.948,-12.852 5.712,-9.52 12.376,-26.18 6.664,-16.66 14.28,-42.84 l -12.376,51.884 q -7.616,25.228 -19.516,39.984 -11.424,14.28 -26.18,19.992 -14.28,6.188 -30.94,6.188 -29.988,0 -44.744,-15.232 -14.28,-15.708 -14.28,-44.268 0,-27.608 9.044,-56.168 9.52,-28.56 25.228,-54.264 16.184,-26.18 35.7,-46.172 19.992,-20.468 41.412,-32.368 21.42,-11.9 41.412,-11.9 15.232,0 23.324,9.52 8.568,9.52 6.188,33.796 l -5.236,2.856 q 2.38,-11.9 0,-17.136 -2.38,-5.712 -8.092,-5.712 -8.092,0 -18.564,10.472 -9.996,9.996 -20.944,28.084 -10.472,17.612 -19.992,40.936 -9.044,22.848 -14.756,48.552 -5.236,25.704 -5.236,51.408 0,13.328 2.38,19.516 2.38,5.712 8.568,5.712 z m 88.06,-220.864 q 26.18,-0.476 46.172,-1.904 20.468,-1.904 39.984,-5.236 l -64.26,213.248 q -2.38,7.616 -2.38,12.376 0.476,4.284 2.38,6.188 2.38,1.428 5.712,1.428 4.284,0 10.948,-4.76 6.664,-5.236 14.28,-25.228 l 9.996,-26.656 h 9.044 l -11.9,34.748 q -6.664,19.992 -18.088,30.464 -10.948,10.472 -24.276,14.28 -12.852,4.284 -25.704,4.284 -29.036,0 -41.412,-16.66 -7.14,-9.996 -8.092,-26.18 -0.476,-16.184 6.188,-39.032 z M 884.87629,856 h -84.252 l 58.072,-206.584 q 2.856,-10.948 1.904,-15.232 -0.952,-4.76 -6.188,-4.76 -7.14,0 -13.328,6.664 -6.188,6.188 -12.852,23.324 l -10.948,29.036 h -9.044 l 13.328,-37.128 q 6.664,-18.088 16.66,-28.56 10.472,-10.948 24.276,-15.708 13.804,-4.76 29.988,-4.76 16.184,0 25.704,6.188 9.52,5.712 13.804,15.708 4.284,9.996 4.284,21.896 0.476,11.424 -2.38,22.848 z M 1006.2563,611.812 q -9.04401,0 -19.51601,2.856 -9.996,2.856 -21.42,14.756 -10.948,11.424 -23.8,37.128 -12.376,25.704 -26.656,71.4 -14.28,45.696 -29.988,116.62 l 9.996,-66.64 q 14.28,-55.692 26.18,-91.392 11.9,-36.176 23.8,-56.644 11.9,-20.944 26.18,-29.036 14.28,-8.568 33.32001,-8.568 22.372,0 34.272,13.328 11.9,13.328 11.9,32.844 0,15.708 -7.14,29.512 -6.664,13.328 -19.04,21.896 -11.9,8.092 -27.60801,8.092 -17.612,0 -26.656,-9.044 -9.044,-9.044 -9.044,-26.656 0,-14.28 7.14,-26.656 7.14,-12.376 19.04,-20.944 11.9,-9.044 25.70401,-11.424 -1.428,-0.476 -3.332,-0.952 -1.428,-0.476 -3.332,-0.476 z m 110.9083,-77.588 q 0,-25.704 16.66,-38.08 16.66,-12.376 41.412,-12.376 20.944,0 31.416,8.092 10.948,8.092 10.948,24.276 0,22.372 -17.136,36.176 -16.66,13.328 -41.412,13.328 -20.468,0 -31.416,-8.092 -10.472,-8.092 -10.472,-23.324 z m -19.992,115.192 q 6.664,-19.992 -4.284,-19.992 -7.14,0 -13.328,6.664 -6.188,6.188 -12.852,23.324 l -10.948,29.036 h -9.044 l 13.328,-37.128 q 6.664,-18.088 16.66,-28.56 10.472,-10.948 24.276,-15.708 13.804,-4.76 29.988,-4.76 18.088,0 29.036,6.188 10.948,6.188 15.708,16.184 4.76,9.52 4.76,21.42 0,11.424 -3.808,22.848 l -49.504,146.608 q -3.808,11.9 -1.428,16.184 2.38,3.808 7.14,3.808 4.284,0 10.948,-4.76 6.664,-5.236 14.28,-25.228 l 9.996,-26.656 h 9.044 l -11.9,34.748 q -7.14,19.992 -18.088,30.464 -10.948,10.472 -24.276,14.28 -12.852,4.284 -25.704,4.284 -20.944,0 -34.272,-8.568 -12.852,-9.044 -15.708,-27.132 -2.856,-18.564 6.188,-46.172 z m 139.4682,199.92 q 3.808,1.904 7.616,2.856 4.284,0.476 9.044,0.476 14.756,0 24.276,-9.52 9.996,-9.996 9.996,-26.656 0,-16.184 -7.616,-33.796 -7.616,-17.612 -19.992,-37.128 -11.424,-18.564 -19.992,-34.748 -8.568,-16.66 -8.568,-36.652 0,-20.468 10.472,-36.652 10.472,-16.184 31.416,-25.704 20.944,-9.52 52.836,-9.52 19.992,0 38.556,4.76 19.04,4.76 30.94,16.66 12.376,11.424 12.376,33.32 0,9.52 -3.808,19.516 -3.808,9.996 -11.424,16.66 -7.14,6.188 -18.564,6.188 -14.28,0 -22.372,-10.948 -8.092,-11.424 -8.092,-29.036 0,-15.232 4.76,-27.132 5.236,-11.9 10.472,-17.612 -3.808,-1.904 -11.9,-1.904 -16.66,0 -25.228,9.52 -8.092,9.52 -8.568,27.608 0,10.472 3.808,21.42 4.284,10.472 10.948,21.42 6.664,10.472 13.328,21.896 15.708,26.656 21.896,43.792 6.664,16.66 6.664,32.844 0,19.516 -10.948,35.7 -10.472,16.184 -31.892,26.18 -20.944,9.52 -52.36,9.52 -22.372,0 -42.84,-5.712 -19.992,-5.236 -32.844,-18.564 -12.376,-13.328 -12.376,-36.652 0,-17.612 9.044,-29.988 8.568,-12.376 23.324,-12.376 13.804,0 22.372,11.424 8.568,11.424 8.568,30.464 0,15.232 -5.236,28.084 -4.76,12.852 -8.092,19.992 z';

  function buildLogoDataUri(forgeFill) {
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="180 200 2020 690" width="2020" height="690">' +
      `<path d="${FORGE_D}" fill="${forgeFill}"/>` +
      `<path d="${PARIS_D}" fill="#ff2b06"/>` +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const LOGO_LIGHT_URI = buildLogoDataUri('#fffef9');
  const LOGO_DARK_URI = buildLogoDataUri('#141311');

  function parseSeed(raw) {
    return parseInt(String(raw || '4242').replace(/\D/g, ''), 10) || 4242;
  }

  function formatTaglineHtml(raw) {
    return String(raw || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
  }

  const template = {
    id: 'forge-logo-top',
    label: 'FORGE Paris Logo (Top)',

    defaultState() {
      const A = window.FORGE.LAUNCH_ASSETS || {};
      return {
        bgMode: 'Uploaded image',
        bgNeonSeed: '4242',
        bgImage: { name: 'bg.png', url: A.bg || './assets/forge-launch/bg.png', img: null },
        bgSaturation: 100,
        bgBrightness: 100,
        showNeonBorder: true,
        neonBorderSeed: '4242',
        logoColor: 'Light (#fffef9)',
        tagline: 'Forging *Europe’s* next AI founders',
        dateLine: 'EARLY APPLICATION OPENING',
        showDateBox: true,
        showRedFrame: true,
        showBottomBand: true,
        showNeonDeco: false,
        neonDecoSeed: '2027',
        topLogos: [
          { name: 'ASES_France_Logo_WhiteText.png', url: A.ases || './assets/forge-launch/ases.png', scale: 0.7, img: null },
        ],
        bottomLogos: [
          { name: 'Prometheus_Logo_NoBlackBox.png', url: A.prometheus || './assets/forge-launch/prometheus.png', scale: 1.2, img: null },
          { name: 'logo-white.png', url: A.hec || './assets/forge-launch/hec.png', scale: 1.2, img: null },
          { name: 'Logo ESCP Entrepreneurship Society.png', url: A.escp || './assets/forge-launch/escp.png', scale: 0.5, img: null },
          { name: 'Logo Genius 1.png', url: A.genius || './assets/forge-launch/genius.png', scale: 0.8, img: null },
        ],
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
        key: 'bgSaturation',
        label: 'Background saturation',
        type: 'range',
        min: 0,
        max: 200,
        step: 1,
        unit: '%',
        visibleWhen: (s) => s.bgMode === 'Uploaded image',
      },
      {
        key: 'bgBrightness',
        label: 'Background brightness',
        type: 'range',
        min: 20,
        max: 200,
        step: 1,
        unit: '%',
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
        key: 'logoColor',
        label: 'Logo color',
        type: 'select',
        options: ['Light (#fffef9)', 'Dark (#141311)'],
      },
      {
        key: 'tagline',
        label: 'Hero tagline (*italic*)',
        type: 'text',
        placeholder: 'Forging *Europe’s* next AI founders',
      },
      {
        key: 'dateLine',
        label: 'Date / Location',
        type: 'text',
        placeholder: '24–25 April 2027 · Paris',
      },
      {
        key: 'showDateBox',
        label: 'Box around Date / Location',
        type: 'checkbox',
      },
      {
        key: 'showRedFrame',
        label: 'Show corner-loop frame',
        type: 'checkbox',
      },
      {
        key: 'showBottomBand',
        label: 'Dark bar behind partner logos',
        type: 'checkbox',
      },
      {
        key: 'showNeonDeco',
        label: 'Neon deco (skyline accent)',
        type: 'checkbox',
      },
      {
        key: 'neonDecoSeed',
        label: 'Neon deco (seed)',
        type: 'seed',
        buttonLabel: 'New deco',
        visibleWhen: (s) => s.showNeonDeco,
      },
      {
        key: 'topLogos',
        label: 'Top logos (above title)',
        type: 'logos',
      },
      {
        key: 'bottomLogos',
        label: 'Partner logos (single row)',
        type: 'logos',
      },
    ],

    getFilename(state, formatId) {
      return `FORGE_Paris_Logo_Top_${formatId}.png`;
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
        '<div class="sponsor-bg-img" style="position:absolute;inset:0;background-size:cover;background-position:center;pointer-events:none;display:none;"></div>' +
        '<canvas class="sponsor-neon-bg"></canvas><div class="sponsor-bg-shade"></div>';
      frame.insertBefore(bgEl, frame.firstChild);

      const bgImgEl = bgEl.querySelector('.sponsor-bg-img');
      const neonCanvas = bgEl.querySelector('.sponsor-neon-bg');
      const shadeEl = bgEl.querySelector('.sponsor-bg-shade');

      // Architectural neon deco canvas layer (behind logo/text, exported via #template-root canvas)
      const decoCanvas = document.createElement('canvas');
      decoCanvas.className = 'neon-deco-canvas';
      decoCanvas.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;z-index:1;';
      container.innerHTML = '';
      container.appendChild(decoCanvas);

      const overlayEl = document.createElement('div');
      overlayEl.className = 'forge-logo-overlay';
      overlayEl.style.cssText =
        'position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;user-select:none;';
      frame.appendChild(overlayEl);

      let latestState = null;

      function hydrateDefaultAsset(item, trimAlpha, onLoaded) {
        if (!item || !item.url || item.img || item._loading) return;
        item._loading = true;
        const img = new Image();
        img.onload = () => {
          item._loading = false;
          if (!trimAlpha) {
            item.img = img;
            onLoaded();
            return;
          }
          try {
            const iw = img.naturalWidth || img.width;
            const ih = img.naturalHeight || img.height;
            const c = document.createElement('canvas');
            c.width = iw;
            c.height = ih;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const data = ctx.getImageData(0, 0, iw, ih).data;
            let minX = iw, minY = ih, maxX = -1, maxY = -1;
            for (let y = 0; y < ih; y++) {
              const rowOff = y * iw * 4;
              for (let x = 0; x < iw; x++) {
                if (data[rowOff + x * 4 + 3] > 10) {
                  if (x < minX) minX = x;
                  if (x > maxX) maxX = x;
                  if (y < minY) minY = y;
                  if (y > maxY) maxY = y;
                }
              }
            }
            if (maxX >= minX && maxY >= minY && (maxX - minX + 1 < iw - 2 || maxY - minY + 1 < ih - 2)) {
              const cw = maxX - minX + 1;
              const ch = maxY - minY + 1;
              const out = document.createElement('canvas');
              out.width = cw;
              out.height = ch;
              out.getContext('2d').drawImage(c, minX, minY, cw, ch, 0, 0, cw, ch);
              const trimmedUrl = out.toDataURL('image/png');
              const tImg = new Image();
              tImg.onload = () => {
                item.img = tImg;
                item.url = trimmedUrl;
                onLoaded();
              };
              tImg.onerror = () => {
                item.img = img;
                onLoaded();
              };
              tImg.src = trimmedUrl;
              return;
            }
          } catch (_) {
            // Fallback gracefully on file:// if canvas read is tainted
          }
          item.img = img;
          onLoaded();
        };
        img.onerror = () => {
          item._loading = false;
        };
        img.src = item.url;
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

        overlayEl.innerHTML = '';

        // Pre-measure bottom logo strip so the red frame bottom edge sits cleanly above "CO-ORGANIZED BY"
        const validBottomLogos = Array.isArray(state.bottomLogos)
          ? state.bottomLogos.filter((l) => l && l.img && l.url)
          : [];
        const hasBottomLogos = validBottomLogos.length > 0;
        const bottomStripPadX = Math.round(fw * 0.05);
        const bottomStripBottom = Math.round(fh * 0.042);
        const bottomGapPx = Math.max(8, Math.round(minDim * 0.024));
        const bottomMaxRowH = Math.min(fh * 0.19, minDim * 0.18);
        const bottomLblSize = Math.max(9, Math.round(minDim * 0.02));
        const bottomLblGap = Math.max(5, Math.round(minDim * 0.015));

        let bottomRowH = 0;
        let bottomStripTotalH = 0;
        if (hasBottomLogos) {
          const bAvailW = Math.max(60, fw - bottomStripPadX * 2);
          const bAspects = validBottomLogos.map((l) => {
            const iw = l.img.naturalWidth || l.img.width || 1;
            const ih = l.img.naturalHeight || l.img.height || 1;
            return Math.max(0.25, Math.min(6, iw / ih));
          });
          const bScales = validBottomLogos.map((l) => {
            const s = Number(l.scale);
            return Number.isFinite(s) && s > 0 ? s : 1;
          });
          const bSumWeighted = bAspects.reduce((a, r, i) => a + r * bScales[i], 0);
          const bTotalGap = bottomGapPx * Math.max(0, validBottomLogos.length - 1);
          const bWidthLimitedH =
            bSumWeighted > 0 ? Math.max(10, (bAvailW - bTotalGap) / bSumWeighted) : bottomMaxRowH;
          bottomRowH = Math.max(10, Math.min(bottomMaxRowH, bWidthLimitedH));
          // Visual max height accounts for scaled logos (e.g. 120% scale)
          const bMaxScale = Math.max(1, ...bScales);
          bottomStripTotalH = Math.round(bottomRowH * bMaxScale) + bottomLblGap + bottomLblSize;
        }

        const bottomBandTopPad = Math.max(10, Math.round(fh * 0.018));
        const bottomBandH = hasBottomLogos
          ? Math.round(bottomStripBottom + bottomStripTotalH + bottomBandTopPad)
          : 0;
        const cornerOffBottom = hasBottomLogos
          ? state.showBottomBand
            ? Math.round(bottomBandH + Math.max(12, fh * 0.02))
            : Math.round(bottomStripBottom + bottomStripTotalH + Math.max(14, fh * 0.028))
          : cornerOff;
        const frameBottom = hasBottomLogos
          ? Math.round(cornerOffBottom + cornerSz - redW)
          : inset;

        // Full-width dark bar behind the CO-ORGANIZED BY + partner logos footer (behind images in export via data-behind-img)
        if (hasBottomLogos && state.showBottomBand) {
          const bandEl = document.createElement('div');
          bandEl.setAttribute('data-export-rect', '');
          bandEl.setAttribute('data-behind-img', '');
          bandEl.style.cssText =
            `position:absolute;left:0;right:0;bottom:0;height:${bottomBandH}px;` +
            `background-color:${COLORS.dark};`;
          overlayEl.appendChild(bandEl);
        }

        // Optional corner-loop frame (bottom edge raised above CO-ORGANIZED BY strip when present)
        if (state.showRedFrame) {
          const frameBox = document.createElement('div');
          frameBox.setAttribute('data-export-box', '');
          frameBox.style.cssText =
            `position:absolute;left:${inset}px;top:${inset}px;right:${inset}px;bottom:${frameBottom}px;` +
            `border:${redW}px solid ${COLORS.red};box-sizing:border-box;`;
          overlayEl.appendChild(frameBox);

          const corners = [
            `left:${cornerOff}px;top:${cornerOff}px;`,
            `right:${cornerOff}px;top:${cornerOff}px;`,
            `left:${cornerOff}px;bottom:${cornerOffBottom}px;`,
            `right:${cornerOff}px;bottom:${cornerOffBottom}px;`,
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

        const tagline = (state.tagline || '').trim();
        const dateLine = (state.dateLine || '').trim();
        const hasTagline = Boolean(tagline);
        const hasDate = Boolean(dateLine);

        // Leave only a slim breathing border at top/bottom/sides; boost size when optional bottom lines are absent
        const padX = Math.round(fw * (state.showRedFrame ? 0.095 : 0.035));
        const padY = Math.round(fh * (state.showRedFrame ? 0.095 : 0.04));
        const availW = Math.max(80, fw - padX * 2);
        const availH = Math.max(80, fh - padY * 2);

        const stack = document.createElement('div');
        stack.style.cssText =
          `position:absolute;left:${padX}px;right:${padX}px;top:${padY}px;bottom:${padY}px;` +
          'display:flex;flex-direction:column;align-items:center;justify-content:flex-start;' +
          `padding-top:${Math.round(availH * 0.14)}px;` +
          `gap:${Math.round(availH * (hasDate ? 0.05 : 0.065))}px;`;

        // Aspect ratio of viewBox "180 200 2020 690" is 2020 / 690
        const logoAspect = 2020 / 690;
        const maxLogoH = availH * (hasTagline && hasDate ? 0.62 : hasTagline || hasDate ? 0.76 : 0.94);
        const logoW = Math.round(Math.min(availW, maxLogoH * logoAspect));

        const logoImg = document.createElement('img');
        logoImg.setAttribute('data-export-img', '');
        logoImg.setAttribute('draggable', 'false');
        logoImg.alt = 'FORGE Paris';
        logoImg.src = state.logoColor === 'Dark (#141311)' ? LOGO_DARK_URI : LOGO_LIGHT_URI;
        logoImg.style.cssText =
          `display:block;width:${logoW}px;height:auto;max-width:100%;` +
          'filter:drop-shadow(0 6px 24px rgba(12, 8, 9, 0.8));';
        stack.appendChild(logoImg);

        if (hasTagline) {
          const boost = hasDate ? 1.0 : 1.15;
          const tagSize = Math.round(
            Math.min(availW * 0.088, availH * (isLandscape ? 0.15 : 0.112)) * boost
          );
          const tagEl = document.createElement('div');
          tagEl.className = 'slide-body-line';
          tagEl.setAttribute('data-export-text', '');
          tagEl.innerHTML = formatTaglineHtml(tagline);
          tagEl.style.cssText =
            `font-family:'Cormorant Garamond',Georgia,serif;font-weight:400;` +
            `font-size:${tagSize}px;` +
            `line-height:1.12;color:${COLORS.cream};text-align:center;max-width:86%;` +
            'text-shadow:0 4px 20px rgba(12, 8, 9, 1), 0 2px 8px rgba(12, 8, 9, 1), 0 0 14px rgba(12, 8, 9, 0.95), 0 1px 2px rgba(12, 8, 9, 1);';
          stack.appendChild(tagEl);
        }

        if (hasDate) {
          const dateSize = Math.max(
            12,
            Math.round(Math.min(availW * 0.036, availH * (isLandscape ? 0.056 : 0.04)))
          );
          const dateEl = document.createElement('div');
          dateEl.className = 'slide-body-line';
          dateEl.setAttribute('data-export-text', '');
          dateEl.textContent = dateLine.toUpperCase();
          dateEl.style.cssText =
            `font-family:'Work Sans',sans-serif;font-weight:700;` +
            `font-size:${dateSize}px;` +
            `line-height:1.1;letter-spacing:0.14em;color:${COLORS.cream};opacity:0.95;text-align:center;white-space:nowrap;` +
            'text-shadow:0 3px 16px rgba(12, 8, 9, 1), 0 1px 6px rgba(12, 8, 9, 1), 0 0 10px rgba(12, 8, 9, 0.95);';

          if (state.showDateBox) {
            const box = document.createElement('div');
            box.setAttribute('data-export-rect', '');
            box.setAttribute('data-export-box', '');
            box.style.cssText =
              `display:inline-flex;align-items:center;justify-content:center;` +
              `background-color:${COLORS.dark};` +
              `border:${Math.max(1.5, Math.round(redW * 0.65))}px solid ${COLORS.cream};` +
              `padding:${Math.max(5, Math.round(dateSize * 0.45))}px ${Math.max(12, Math.round(dateSize * 0.9))}px;` +
              `box-sizing:border-box;`;
            box.appendChild(dateEl);
            stack.appendChild(box);
          } else {
            stack.appendChild(dateEl);
          }
        }

        overlayEl.appendChild(stack);

        // Helper for single-row dynamic logo strips (reused for top & bottom)
        const renderLogoStrip = (rawLogos, opts) => {
          const valid = Array.isArray(rawLogos) ? rawLogos.filter((l) => l && l.img && l.url) : [];
          if (!valid.length) return;

          const stripPadX =
            opts.padX != null ? opts.padX : Math.round(fw * (state.showRedFrame ? 0.1 : 0.06));
          const stripAvailW = Math.max(60, fw - stripPadX * 2);
          const gapPx =
            opts.gapPx != null
              ? opts.gapPx
              : Math.max(10, Math.round(minDim * Math.max(0.025, 0.06 - valid.length * 0.005)));

          const aspects = valid.map((l) => {
            const iw = l.img.naturalWidth || l.img.width || 1;
            const ih = l.img.naturalHeight || l.img.height || 1;
            return Math.max(0.25, Math.min(6, iw / ih));
          });
          const scales = valid.map((l) => {
            const s = Number(l.scale);
            return Number.isFinite(s) && s > 0 ? s : 1;
          });
          const sumWeighted = aspects.reduce((a, r, i) => a + r * scales[i], 0);
          const totalGap = gapPx * Math.max(0, valid.length - 1);
          const widthLimitedH =
            sumWeighted > 0 ? Math.max(10, (stripAvailW - totalGap) / sumWeighted) : opts.maxRowH;
          const rowH = Math.max(10, Math.min(opts.maxRowH, widthLimitedH));

          const strip = document.createElement('div');
          strip.style.cssText =
            `position:absolute;left:${stripPadX}px;right:${stripPadX}px;${opts.posCss}` +
            `display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${Math.max(4, Math.round(minDim * 0.014))}px;`;

          if (opts.label) {
            const lbl = document.createElement('div');
            lbl.className = 'slide-body-line';
            lbl.setAttribute('data-export-text', '');
            lbl.textContent = opts.label;
            const lblSize = Math.max(9, Math.round(minDim * 0.02));
            lbl.style.cssText =
              `font-family:'Work Sans',sans-serif;font-weight:700;font-size:${lblSize}px;` +
              `line-height:1;letter-spacing:0.16em;color:${COLORS.cream};opacity:0.9;text-align:center;` +
              'white-space:nowrap;text-shadow:0 3px 14px rgba(12, 8, 9, 1), 0 1px 5px rgba(12, 8, 9, 1), 0 0 10px rgba(12, 8, 9, 0.95);';
            strip.appendChild(lbl);
          }

          const row = document.createElement('div');
          row.style.cssText =
            `width:100%;height:${Math.round(rowH)}px;` +
            `display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:${gapPx}px;`;

          if (opts.prefix) {
            const pfx = document.createElement('span');
            pfx.className = 'slide-body-line';
            pfx.setAttribute('data-export-text', '');
            pfx.textContent = opts.prefix;
            const pfxSize = Math.max(11, Math.round(rowH * 0.34));
            pfx.style.cssText =
              `flex:none;font-family:'Work Sans',sans-serif;font-weight:700;font-size:${pfxSize}px;` +
              `line-height:1;letter-spacing:0.06em;color:${COLORS.paper};white-space:nowrap;` +
              'text-shadow:0 2px 10px rgba(12, 8, 9, 0.95);';
            row.appendChild(pfx);
          }

          valid.forEach((l, i) => {
            const imgEl = document.createElement('img');
            imgEl.setAttribute('data-export-img', '');
            imgEl.setAttribute('draggable', 'false');
            imgEl.alt = l.name || `Logo ${i + 1}`;
            imgEl.src = l.url;
            const itemH = Math.round(rowH * scales[i]);
            const itemW = Math.round(itemH * aspects[i]);
            imgEl.style.cssText =
              `display:block;flex:none;width:${itemW}px;height:${itemH}px;object-fit:contain;` +
              'filter:drop-shadow(0 3px 12px rgba(12, 8, 9, 0.92)) drop-shadow(0 1px 4px rgba(12, 8, 9, 0.95));';
            row.appendChild(imgEl);
          });

          strip.appendChild(row);
          overlayEl.appendChild(strip);
        };

        // Top logo strip strictly between top red border (or edge) and the title stack (zero shift to stack)
        const topZoneStart = state.showRedFrame ? inset + redW + Math.round(fh * 0.015) : Math.round(fh * 0.025);
        const topZoneEnd = padY + Math.round(availH * 0.14) - Math.round(fh * 0.015);
        const topZoneH = Math.max(16, topZoneEnd - topZoneStart);
        renderLogoStrip(state.topLogos, {
          prefix: 'By',
          maxRowH: Math.min(topZoneH, minDim * 0.12),
          posCss: `top:${Math.round(topZoneStart + (topZoneH - Math.min(topZoneH, minDim * 0.12)) / 2)}px;`,
        });

        // Bottom logo strip below the raised red frame with "CO-ORGANIZED BY" label above
        if (hasBottomLogos) {
          renderLogoStrip(state.bottomLogos, {
            label: 'CO-ORGANIZED BY',
            padX: bottomStripPadX,
            gapPx: bottomGapPx,
            maxRowH: bottomMaxRowH,
            posCss: `bottom:${bottomStripBottom}px;`,
          });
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
        if (latestState?.showNeonDeco && window.FORGE.renderNeonDeco) {
          const fr = frame.getBoundingClientRect();
          const cr = container.getBoundingClientRect();
          decoCanvas.style.left = `${fr.left - cr.left}px`;
          decoCanvas.style.top = `${fr.top - cr.top}px`;
          decoCanvas.style.width = `${fr.width}px`;
          decoCanvas.style.height = `${fr.height}px`;
          decoCanvas.width = Math.max(1, Math.round(fw));
          decoCanvas.height = Math.max(1, Math.round(fh));
          decoCanvas.style.display = 'block';
          window.FORGE.renderNeonDeco(decoCanvas, parseSeed(latestState.neonDecoSeed));
        } else {
          decoCanvas.style.display = 'none';
        }
        renderOverlay();
      }

      return {
        update(state) {
          latestState = state;
          const refresh = () => {
            if (latestState === state) {
              layout();
              window.FORGE.syncNeonBorderOverlay?.(frame);
            }
          };
          if (state.bgImage && state.bgImage.url && !state.bgImage.img) {
            hydrateDefaultAsset(state.bgImage, false, () => {
              if (state.bgMode === 'Uploaded image' && state.bgImage.img) {
                const nbSeed = parseSeed(state.neonBorderSeed);
                const bgFilter = `saturate(${state.bgSaturation ?? 100}%) brightness(${state.bgBrightness ?? 100}%)`;
                frame._templateBg = {
                  img: state.bgImage.img,
                  overlay: 'rgba(12, 8, 9, 0)',
                  filter: bgFilter,
                  neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
                };
              }
              refresh();
            });
          }
          if (Array.isArray(state.topLogos)) {
            state.topLogos.forEach((l) => hydrateDefaultAsset(l, true, refresh));
          }
          if (Array.isArray(state.bottomLogos)) {
            state.bottomLogos.forEach((l) => hydrateDefaultAsset(l, true, refresh));
          }
          const mode = state.bgMode || 'FORGE Neon (generated)';
          frame.classList.toggle('is-transparent', mode === 'Transparent');
          if (mode === 'Transparent') {
            frame.style.backgroundColor = '';
          }

          if (mode === 'FORGE Neon (generated)') {
            const seedVal = parseSeed(state.bgNeonSeed);
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            bgEl.style.filter = '';
            bgImgEl.style.display = 'none';
            bgImgEl.style.backgroundImage = '';
            bgImgEl.style.filter = '';
            neonCanvas.style.display = 'block';
            shadeEl.style.display = 'block';
            shadeEl.style.background = 'rgba(12, 8, 9, 0.55)';
            frame._templateBg = { neonSeed: seedVal, overlay: 'rgba(12, 8, 9, 0.55)' };
          } else if (mode === 'Uploaded image' && state.bgImage && state.bgImage.url) {
            const nbSeed = parseSeed(state.neonBorderSeed);
            const bgFilter = `saturate(${state.bgSaturation ?? 100}%) brightness(${state.bgBrightness ?? 100}%)`;
            bgEl.style.display = 'block';
            bgEl.style.backgroundImage = '';
            bgEl.style.filter = '';
            bgImgEl.style.display = 'block';
            bgImgEl.style.backgroundImage = `url("${state.bgImage.url}")`;
            bgImgEl.style.filter = bgFilter;
            neonCanvas.style.display = 'none';
            shadeEl.style.display = 'none';
            frame._templateBg = {
              img: state.bgImage.img,
              overlay: 'rgba(12, 8, 9, 0)',
              filter: bgFilter,
              neonBorder: state.showNeonBorder ? { seed: nbSeed, thickness: 0.18 } : null,
            };
          } else {
            bgEl.style.display = 'none';
            bgEl.style.backgroundImage = '';
            bgEl.style.filter = '';
            bgImgEl.style.display = 'none';
            bgImgEl.style.backgroundImage = '';
            bgImgEl.style.filter = '';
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
          decoCanvas.remove();
          bgEl.remove();
          overlayEl.remove();
          frame._templateBg = null;
          frame.classList.remove('no-edge-fade', 'is-transparent');
          frame._disableEdgeFade = false;
        },
      };
    },
  };

  window.FORGE.oneShotTemplates.push(template);
})();
