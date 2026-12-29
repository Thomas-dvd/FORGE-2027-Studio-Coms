// Exporteur PNG haute résolution (Canvas 2D + WebGL2 + éléments DOM).
// Exposé sur window.FORGE.exportFrameToPng (compatible file:// sans serveur).
(function () {
  window.FORGE = window.FORGE || {};

  function splitTopLevel(str, sep) {
    const out = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (ch === sep && depth === 0) {
        const part = str.slice(start, i).trim();
        if (part) out.push(part);
        start = i + 1;
      }
    }
    const tail = str.slice(start).trim();
    if (tail) out.push(tail);
    return out;
  }

  function parseSingleShadow(raw) {
    const s = (raw || '').trim();
    if (!s || s === 'none') return null;
    // Extract color token (rgb/rgba/hsl/hsla/#hex or named keyword)
    let color = 'rgba(12, 8, 9, 1)';
    let rest = s;
    const fnColor = s.match(/(?:rgba?|hsla?)\([^)]*\)|#[0-9a-fA-F]{3,8}/);
    if (fnColor) {
      color = fnColor[0];
      rest = (s.slice(0, fnColor.index) + ' ' + s.slice(fnColor.index + fnColor[0].length)).trim();
    }
    const nums = rest.match(/-?\d*\.?\d+px|-?\d*\.?\d+/g) || [];
    if (nums.length < 2) return null;
    const ox = parseFloat(nums[0]) || 0;
    const oy = parseFloat(nums[1]) || 0;
    const blur = nums.length >= 3 ? Math.max(0, parseFloat(nums[2]) || 0) : 0;
    return { color, ox, oy, blur };
  }

  function parseCssTextShadows(raw) {
    if (!raw || raw === 'none') return [];
    return splitTopLevel(raw, ',').map(parseSingleShadow).filter(Boolean);
  }

  function parseCssDropShadows(filterStr) {
    if (!filterStr || filterStr === 'none' || !filterStr.includes('drop-shadow(')) return [];
    const shadows = [];
    const marker = 'drop-shadow(';
    let idx = 0;
    while ((idx = filterStr.indexOf(marker, idx)) !== -1) {
      let i = idx + marker.length;
      let depth = 1;
      const start = i;
      while (i < filterStr.length && depth > 0) {
        if (filterStr[i] === '(') depth++;
        else if (filterStr[i] === ')') depth--;
        i++;
      }
      const parsed = parseSingleShadow(filterStr.slice(start, i - 1));
      if (parsed) shadows.push(parsed);
      idx = i;
    }
    return shadows;
  }

  function drawWithShadows(ctx, shadows, sx, sy, offDist, drawFn) {
    if (!shadows || !shadows.length) {
      drawFn(0, 0);
      return;
    }
    const sAvg = (sx + sy) / 2;
    // CSS draws the first shadow on top of subsequent shadows; draw back-to-front
    for (let i = shadows.length - 1; i >= 0; i--) {
      const sh = shadows[i];
      ctx.shadowColor = sh.color;
      ctx.shadowBlur = sh.blur * sAvg;
      ctx.shadowOffsetX = sh.ox * sx + offDist;
      ctx.shadowOffsetY = sh.oy * sy;
      drawFn(-offDist, 0);
    }
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    drawFn(0, 0);
  }

  async function exportFrameToPng({ frameEl, width, height, background, backgroundImage, bgTransform, filename, onBeforeDraw }) {
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d');

    if (background && background !== 'transparent') {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, width, height);
    }

    if (backgroundImage && backgroundImage.naturalWidth && backgroundImage.naturalHeight) {
      const iw = backgroundImage.naturalWidth;
      const ih = backgroundImage.naturalHeight;
      const zoom = bgTransform?.zoom || 1;
      const panX = bgTransform?.panX || 0;
      const panY = bgTransform?.panY || 0;
      const scale = Math.max(width / iw, height / ih);
      const dw = iw * scale * zoom;
      const dh = ih * scale * zoom;
      const dx = (width - dw) / 2 + panX * width;
      const dy = (height - dh) / 2 + panY * height;
      ctx.drawImage(backgroundImage, dx, dy, dw, dh);

      // Fondu au noir (#0c0809) rapide sur les 4 bordures (6%), sauf si désactivé par le modèle
      if (!frameEl._disableEdgeFade) {
        const edge = 0.06;
        const borders = [
          [0, 0, 0, height * edge],
          [0, height, 0, height * (1 - edge)],
          [0, 0, width * edge, 0],
          [width, 0, width * (1 - edge), 0],
        ];
        for (const [x0, y0, x1, y1] of borders) {
          const g = ctx.createLinearGradient(x0, y0, x1, y1);
          g.addColorStop(0, '#0c0809');
          g.addColorStop(1, 'rgba(12, 8, 9, 0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
        }
      }

      // Bordure néon optionnelle sur l'image de fond globale (derrière le calque noir)
      if (frameEl._bgNeonBorder && window.FORGE.renderNeonBorder) {
        const nbCanvas = document.createElement('canvas');
        nbCanvas.width = width;
        nbCanvas.height = height;
        await window.FORGE.renderNeonBorder(
          nbCanvas,
          frameEl._bgNeonBorder.seed || 4242,
          frameEl._bgNeonBorder.thickness || 0.18
        );
        ctx.drawImage(nbCanvas, 0, 0, width, height);
      }

      // Calque noir (#0c0809) flouté suivant la frontière du texte (au-dessus de la bordure néon)
      const overlayCanvas = frameEl.querySelector('#bg-overlay-layer');
      if (overlayCanvas && overlayCanvas.width && overlayCanvas.height) {
        ctx.drawImage(overlayCanvas, 0, 0, width, height);
      }
    }

    // Background spécifique du modèle (ex. Sponsors : néons générés ou image derrière calque noir 95%)
    if (frameEl._templateBg) {
      if (frameEl._templateBg.neonSeed && window.FORGE.renderNeonBackground) {
        const bgCanvas = document.createElement('canvas');
        bgCanvas.width = width;
        bgCanvas.height = height;
        await window.FORGE.renderNeonBackground(bgCanvas, frameEl._templateBg.neonSeed);
        ctx.drawImage(bgCanvas, 0, 0, width, height);
        if (frameEl._templateBg.overlay) {
          ctx.fillStyle = frameEl._templateBg.overlay;
          ctx.fillRect(0, 0, width, height);
        }
      } else if (frameEl._templateBg.img) {
        const tImg = frameEl._templateBg.img;
        const iw = tImg.naturalWidth || tImg.width;
        const ih = tImg.naturalHeight || tImg.height;
        if (iw && ih) {
          const scale = Math.max(width / iw, height / ih);
          const dw = iw * scale;
          const dh = ih * scale;
          ctx.save();
          if (frameEl._templateBg.filter) {
            ctx.filter = frameEl._templateBg.filter;
          }
          ctx.drawImage(tImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
          ctx.restore();
          // Bordure néon dessinée AVANT le calque noir (donc derrière lui)
          if (frameEl._templateBg.neonBorder && window.FORGE.renderNeonBorder) {
            const nbCanvas = document.createElement('canvas');
            nbCanvas.width = width;
            nbCanvas.height = height;
            await window.FORGE.renderNeonBorder(
              nbCanvas,
              frameEl._templateBg.neonBorder.seed || 4242,
              frameEl._templateBg.neonBorder.thickness || 0.18
            );
            ctx.drawImage(nbCanvas, 0, 0, width, height);
          }
          ctx.fillStyle = frameEl._templateBg.overlay || 'rgba(12, 8, 9, 0.95)';
          ctx.fillRect(0, 0, width, height);
        }
      }
    }

    const frameRect = frameEl.getBoundingClientRect();
    const sx = width / frameRect.width;
    const sy = height / frameRect.height;
    const shadowOffDist = Math.max(width, height) + 2000;

    if (onBeforeDraw) {
      await onBeforeDraw(Math.max(2, sx));
    }

    // 1. Dessine les canvas WebGL2 (néons) uniquement (pas le calque de fond déjà dessiné)
    for (const glCanvas of frameEl.querySelectorAll('#template-root canvas')) {
      const r = glCanvas.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      ctx.drawImage(
        glCanvas,
        (r.left - frameRect.left) * sx,
        (r.top - frameRect.top) * sy,
        r.width * sx,
        r.height * sy
      );
    }

    // 1a. Dessine les rectangles vectoriels explicitement marqués derrière les images (data-behind-img)
    for (const rectEl of frameEl.querySelectorAll('[data-export-rect][data-behind-img]')) {
      const style = getComputedStyle(rectEl);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
      const r = rectEl.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      ctx.fillStyle = style.backgroundColor;
      ctx.fillRect(
        (r.left - frameRect.left) * sx,
        (r.top - frameRect.top) * sy,
        r.width * sx,
        r.height * sy
      );
    }

    // 1b. Dessine les images au premier plan (ex. Logo Sponsor, watermark, photo avec bordure rouge optionnelle)
    for (const imgEl of frameEl.querySelectorAll('[data-export-img]')) {
      const style = getComputedStyle(imgEl);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
      if (!imgEl.complete || !imgEl.naturalWidth) continue;
      const r = imgEl.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      const ix = (r.left - frameRect.left) * sx;
      const iy = (r.top - frameRect.top) * sy;
      const iw = r.width * sx;
      const ih = r.height * sy;
      ctx.save();
      const alpha = parseFloat(style.opacity);
      if (Number.isFinite(alpha) && alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
      // Preserve every PNG-contour drop-shadow layer defined in CSS filter
      const imgShadows = parseCssDropShadows(style.filter);
      drawWithShadows(ctx, imgShadows, sx, sy, shadowOffDist, (dx, dy) => {
        ctx.drawImage(imgEl, ix + dx, iy + dy, iw, ih);
      });
      const customBw = parseFloat(imgEl.dataset.exportBorderWidth);
      const cssBw = parseFloat(style.borderTopWidth) || 0;
      const bwPx = Number.isFinite(customBw) && customBw > 0 ? customBw : cssBw;
      if (bwPx > 0 && style.borderTopColor !== 'rgba(0, 0, 0, 0)' && style.borderTopColor !== 'transparent') {
        const lw = bwPx * ((sx + sy) / 2);
        ctx.strokeStyle = style.borderTopColor;
        ctx.lineWidth = lw;
        ctx.strokeRect(ix + lw / 2, iy + lw / 2, Math.max(0, iw - lw), Math.max(0, ih - lw));
      }
      ctx.restore();
    }

    // 2. Dessine les rectangles vectoriels déclarés (ex. carré rouge, trait rouge)
    for (const rectEl of frameEl.querySelectorAll('[data-export-rect]:not([data-behind-img])')) {
      const style = getComputedStyle(rectEl);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
      const r = rectEl.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      ctx.fillStyle = style.backgroundColor;
      ctx.fillRect(
        (r.left - frameRect.left) * sx,
        (r.top - frameRect.top) * sy,
        r.width * sx,
        r.height * sy
      );
    }

    // 2b. Dessine les cadres vectoriels déclarés (ex. box/parenthèses autour de Sponsor)
    for (const boxEl of frameEl.querySelectorAll('[data-export-box]')) {
      const style = getComputedStyle(boxEl);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;
      const r = boxEl.getBoundingClientRect();
      if (!r.width || !r.height) continue;

      const x = (r.left - frameRect.left) * sx;
      const y = (r.top - frameRect.top) * sy;
      const bwTop = parseFloat(style.borderTopWidth) || 0;
      const bwBot = parseFloat(style.borderBottomWidth) || 0;
      const bwLeft = parseFloat(style.borderLeftWidth) || 0;
      const bwRight = parseFloat(style.borderRightWidth) || 0;
      const w = r.width * sx;
      const h = r.height * sy;

      ctx.save();
      if (bwTop > 0 && style.borderTopColor !== 'rgba(0, 0, 0, 0)' && style.borderTopColor !== 'transparent') {
        ctx.fillStyle = style.borderTopColor;
        ctx.fillRect(x, y, w, bwTop * sy);
      }
      if (bwBot > 0 && style.borderBottomColor !== 'rgba(0, 0, 0, 0)' && style.borderBottomColor !== 'transparent') {
        ctx.fillStyle = style.borderBottomColor;
        ctx.fillRect(x, y + h - bwBot * sy, w, bwBot * sy);
      }
      if (bwLeft > 0 && style.borderLeftColor !== 'rgba(0, 0, 0, 0)' && style.borderLeftColor !== 'transparent') {
        ctx.fillStyle = style.borderLeftColor;
        ctx.fillRect(x, y, bwLeft * sx, h);
      }
      if (bwRight > 0 && style.borderRightColor !== 'rgba(0, 0, 0, 0)' && style.borderRightColor !== 'transparent') {
        ctx.fillStyle = style.borderRightColor;
        ctx.fillRect(x + w - bwRight * sx, y, bwRight * sx, h);
      }
      ctx.restore();
    }

    // 3. Dessine les textes déclarés (ex. "Speaker", "Organizer", etc.)
    for (const textEl of frameEl.querySelectorAll('[data-export-text]')) {
      const text = textEl.textContent.trim();
      if (!text) continue;
      const style = getComputedStyle(textEl);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') continue;

      const r = textEl.getBoundingClientRect();
      const fontSize = parseFloat(style.fontSize) * sy;
      ctx.save();

      // Pour les paragraphes multi-lignes (retour à la ligne, justification, gras/italique, puces)
      if (textEl.classList.contains('slide-body-line')) {
        const walker = document.createTreeWalker(textEl, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        const textNodes = [];
        let node;
        while ((node = walker.nextNode())) {
          if (node.nodeValue) textNodes.push(node);
        }
        ctx.textBaseline = 'alphabetic';
        ctx.textAlign = 'left';

        for (const tNode of textNodes) {
          const parentEl = tNode.parentElement || textEl;
          const pStyle = getComputedStyle(parentEl);
          const pFontSize = parseFloat(pStyle.fontSize) * sy;
          ctx.font = `${pStyle.fontStyle} ${pStyle.fontWeight} ${pFontSize}px ${pStyle.fontFamily}`;
          if ('letterSpacing' in ctx) {
            const ls = pStyle.letterSpacing && pStyle.letterSpacing !== 'normal' ? parseFloat(pStyle.letterSpacing) : 0;
            ctx.letterSpacing = Number.isFinite(ls) ? `${ls * sx}px` : '0px';
          }
          const pAlpha = parseFloat(pStyle.opacity);
          ctx.globalAlpha = Number.isFinite(pAlpha) ? Math.max(0, Math.min(1, pAlpha)) : 1;
          ctx.fillStyle = pStyle.color;
          const pShadows = parseCssTextShadows(pStyle.textShadow);
          const metrics = ctx.measureText('Hg');
          const ascent = metrics.fontBoundingBoxAscent || pFontSize * 0.78;
          const descent = metrics.fontBoundingBoxDescent || pFontSize * 0.22;
          const boxH = ascent + descent;

          const val = tNode.nodeValue;
          const wordRe = /\S+/g;
          let m;
          while ((m = wordRe.exec(val)) !== null) {
            range.setStart(tNode, m.index);
            range.setEnd(tNode, m.index + m[0].length);
            const rects = range.getClientRects();
            if (!rects.length) continue;
            const wr = rects[0];
            const wx = (wr.left - frameRect.left) * sx;
            const lineH = wr.height * sy;
            const baselineY = (wr.top - frameRect.top) * sy + (lineH - boxH) / 2 + ascent;
            const word = m[0];
            drawWithShadows(ctx, pShadows, sx, sy, shadowOffDist, (dx, dy) => {
              ctx.fillText(word, wx + dx, baselineY + dy);
            });
          }
        }
        ctx.restore();
        continue;
      }

      ctx.font = `${style.fontStyle} ${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
      if (style.letterSpacing && style.letterSpacing !== 'normal' && 'letterSpacing' in ctx) {
        const ls = parseFloat(style.letterSpacing);
        if (Number.isFinite(ls)) ctx.letterSpacing = `${ls * sx}px`;
      }
      ctx.fillStyle = style.color;
      ctx.textBaseline = 'alphabetic';

      // Mesure précise de la ligne de base alphabétique via une sonde inline-block de hauteur 0
      const probe = document.createElement('i');
      probe.style.display = 'inline-block';
      probe.style.width = '0';
      probe.style.height = '0';
      probe.style.verticalAlign = 'baseline';
      textEl.appendChild(probe);
      const baselineY = (probe.getBoundingClientRect().bottom - frameRect.top) * sy;
      probe.remove();

      const tShadows = parseCssTextShadows(style.textShadow);
      if (style.textAlign === 'center') {
        ctx.textAlign = 'center';
        const centerX = ((r.left + r.right) / 2 - frameRect.left) * sx;
        drawWithShadows(ctx, tShadows, sx, sy, shadowOffDist, (dx, dy) => {
          ctx.fillText(text, centerX + dx, baselineY + dy);
        });
      } else if (style.textAlign === 'left' || style.textAlign === 'start') {
        ctx.textAlign = 'left';
        const leftX = (r.left - frameRect.left) * sx;
        drawWithShadows(ctx, tShadows, sx, sy, shadowOffDist, (dx, dy) => {
          ctx.fillText(text, leftX + dx, baselineY + dy);
        });
      } else {
        ctx.textAlign = 'right';
        const rightX = (r.right - frameRect.left) * sx;
        drawWithShadows(ctx, tShadows, sx, sy, shadowOffDist, (dx, dy) => {
          ctx.fillText(text, rightX + dx, baselineY + dy);
        });
      }
      ctx.restore();
    }

    return new Promise((resolve) => {
      out.toBlob((blob) => {
        if (!blob) return resolve();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        resolve();
      }, 'image/png');
    });
  }

  window.FORGE.exportFrameToPng = exportFrameToPng;
})();
