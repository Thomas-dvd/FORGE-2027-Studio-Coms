// Moteur WebGL2 réutilisable pour les textes néon FORGE.
// Exposé sur window.FORGE.createNeonEngine (compatible file:// sans serveur).
(function () {
  window.FORGE = window.FORGE || {};

  const RAMP =
    'AAAAAA8AAAIdAAAPKwAAHDkAAiU/BQcuSwUKNlMJDT1aDRFEZw0TTHAPFlJ2FBtYhBMcX40WIGaVGiNqoxglb6scKXK1Hix1wB8vdMcjM3PTIzVt2yY5aOYoPGLyKD9d/S1EWf8zSlX/OVFU/0FYU/9IYFb/UGdZ/1huWP9gdVf/aHxV/2+EU/93i07/f5JK/4aZRf+OoUH/lag+/5yvPP+ktjn/rL43/7PFMv+6zC7/wtQs/8nbKf/Q4yT/2Oof/9/yFv/p/A7///8H////AA==';

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mix = (a, b, k) => a + (b - a) * k;
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const fract = (x) => x - Math.floor(x);
  const hash = (i, k) => fract(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

  const ROD_VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec4 b;
uniform vec2 R; out vec4 r0, r1;
void main() {
  vec2 p = mix(vec2(a.x - a.y - 3.5*a.z, a.w - 3.5*b.y), vec2(a.x + a.y + 3.5*a.z, b.x + 3.5*b.y), vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = vec4(p / R * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); r0 = a; r1 = b;
}`;

  const ROD_FS = `#version 300 es
precision highp float;
in vec4 r0, r1; uniform vec2 R; out vec4 o;
float erf_(float x) {
  float t = 1. / (1. + .3275911 * abs(x));
  return sign(x) * (1. - (((((1.061405429*t - 1.453152027)*t + 1.421413741)*t - .284496736)*t + .254829592)*t) * exp(-x*x));
}
float box(float c, float l, float h, float b) { float s = .70710678 / b; return .5 * (erf_((c - l)*s) - erf_((c - h)*s)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  float c = box(p.x, r0.x - r0.y, r0.x + r0.y, r0.z) * box(p.y, r0.w, r1.x, r1.y);
  o = r1.z > 0. ? vec4(r1.z * c / 1024., 0., 0., 0.) : vec4(0., fract(r1.w) * 2.004 * c, floor(r1.w) / 127. * c, 0.);
}`;

  const SCR_VS = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID & 1)*4 - 1, (gl_VertexID & 2)*2 - 1), 0., 1.); }`;

  const SCR_FS = `#version 300 es
precision highp float;
uniform sampler2D E, M, C; uniform vec2 R, T, A; out vec4 o;
vec4 ramp(float e) { return texture(C, vec2((e / 15. + .5) / 52., .5)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  vec3 paper = vec3(1., 1., .976);
  float m = texelFetch(M, ivec2(p), 0).r;
  if (p.x < A.x || p.x > A.y) { o = vec4(paper * m, m); return; }
  vec4 t = texture(E, gl_FragCoord.xy / R);
  float e = clamp(t.r * 1024., 0., 765.);
  vec2 q = cos(3.14159265 / T.x * p);
  vec3 c = ramp(clamp(e + ramp(e).a * 255. * T.y * q.x * q.y, 0., 765.)).rgb * paper;
  float k = mix(1., m, clamp(t.b, 0., 1.)), so = m * min(1., t.g);
  o = vec4(mix(c * k, paper, so), mix(max(c.r, max(c.g, c.b)) * k, 1., so));
}`;

  function createNeonEngine(mark, fill, options) {
    const opts = Object.assign(
      { neonSplit: 2 / 3, radiusFactor: 0.9, targetLine: 'last', neonSide: 'right' },
      options
    );

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      depth: false,
      stencil: false,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });

    const makeProg = (vs, fs) => {
      if (!gl) return null;
      const p = gl.createProgram();
      for (const [type, src] of [
        [gl.VERTEX_SHADER, vs],
        [gl.FRAGMENT_SHADER, fs],
      ]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        gl.attachShader(p, s);
        gl.deleteShader(s);
      }
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    };

    const hasFloat =
      gl &&
      (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const pRod = hasFloat ? makeProg(ROD_VS, ROD_FS) : null;
    const pScr = hasFloat ? makeProg(SCR_VS, SCR_FS) : null;

    if (!gl || !pRod || !pScr) {
      mark.dataset.plain = '';
      return { canvas: null, render() {}, destroy() {} };
    }

    const uRodR = gl.getUniformLocation(pRod, 'R');
    const uScrR = gl.getUniformLocation(pScr, 'R');
    const uScrT = gl.getUniformLocation(pScr, 'T');
    const uScrA = gl.getUniformLocation(pScr, 'A');

    const makeTex = (unit, filter) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };

    const energyTex = makeTex(0, gl.LINEAR);
    const maskTex = makeTex(1, gl.NEAREST);
    makeTex(2, gl.LINEAR);
    const rampBytes = Uint8Array.from(atob(RAMP), (c) => c.charCodeAt(0));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 52, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, rampBytes);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    gl.useProgram(pScr);
    gl.uniform1i(gl.getUniformLocation(pScr, 'E'), 0);
    gl.uniform1i(gl.getUniformLocation(pScr, 'M'), 1);
    gl.uniform1i(gl.getUniformLocation(pScr, 'C'), 2);

    const fbo = gl.createFramebuffer();
    const vao = gl.createVertexArray();
    const instBuf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
    for (const i of [0, 1]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }

    mark.appendChild(canvas);
    mark.setAttribute('data-canvas', '');

    let stopped = false;

    function render(renderScale, runtimeOpts) {
      if (stopped) return;
      if (runtimeOpts) Object.assign(opts, runtimeOpts);
      const dpr = renderScale || Math.max(2, window.devicePixelRatio || 1);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;

      canvas.width = w;
      canvas.height = h;
      const fboScale = clamp(1200 / w, 0.5, 1);
      const ew = Math.max(1, Math.round(w * fboScale));
      const eh = Math.max(1, Math.round(h * fboScale));

      const box = canvas.getBoundingClientRect();
      const style = getComputedStyle(mark);
      const emFull = parseFloat(style.fontSize) * dpr;

      const lc = document.createElement('canvas');
      lc.width = w;
      lc.height = h;
      const lctx = lc.getContext('2d', { willReadFrequently: fboScale === 1 });
      lctx.fillStyle = '#000';
      lctx.fillRect(0, 0, w, h);
      lctx.fillStyle = '#fff';
      lctx.font = `800 ${emFull}px ${style.fontFamily}`;

      const range = document.createRange();
      const letters = [];
      const baselines = [];
      const lineEms = [];
      const walker = document.createTreeWalker(fill, NodeFilter.SHOW_TEXT);
      let textNode;
      let lineIdx = 0;

      while ((textNode = walker.nextNode())) {
        if (!textNode.data.trim()) continue;
        const nodeStyle = getComputedStyle(textNode.parentElement || mark);
        const nodeEmFull = parseFloat(nodeStyle.fontSize) * dpr;
        lctx.font = `800 ${nodeEmFull}px ${style.fontFamily}`;

        const probe = document.createElement('i');
        probe.style.display = 'inline-block';
        textNode.after(probe);
        const baseline = (probe.getBoundingClientRect().bottom - box.top) * dpr;
        probe.remove();
        baselines.push(baseline * fboScale);
        lineEms.push(nodeEmFull * fboScale);

        for (let i = 0; i < textNode.data.length; i++) {
          range.setStart(textNode, i);
          range.setEnd(textNode, i + 1);
          const r = range.getBoundingClientRect();
          const left = (r.left - box.left) * dpr;
          lctx.fillText(textNode.data[i], left, baseline);
          letters.push([left * fboScale, (r.right - box.left) * dpr * fboScale, lineIdx]);
        }
        lineIdx++;
      }

      if (!letters.length) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, maskTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, lc);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, energyTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ew, eh, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, energyTex, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return;

      let md;
      if (fboScale === 1) {
        md = lctx.getImageData(0, 0, ew, eh).data;
      } else {
        const sc = document.createElement('canvas');
        sc.width = ew;
        sc.height = eh;
        const sctx = sc.getContext('2d', { willReadFrequently: true });
        sctx.drawImage(lc, 0, 0, ew, eh);
        md = sctx.getImageData(0, 0, ew, eh).data;
        sc.width = 0;
      }
      lc.width = 0;

      const checker = Math.max(2.25 * (w / 2752), 1.9);
      const checkerFine = clamp((checker * 2 - 2) / 1.5, 0, 1);
      gl.useProgram(pRod);
      gl.uniform2f(uRodR, ew, eh);
      gl.useProgram(pScr);
      gl.uniform2f(uScrR, w, h);
      gl.uniform2f(uScrT, checker, checkerFine);

      const em = emFull * fboScale;
      const pitch = 0.046 * em;
      const halfW = pitch * 0.15;
      const blurX = Math.max(0.35, pitch * 0.075);
      const blurY = Math.max(0.45, pitch * 0.13);
      const radius = em * opts.radiusFactor;
      const minLen = pitch * 0.495;

      // Frontières verticales entre chaque paire de lignes (supporte des tailles de police différentes par ligne)
      const mids = [];
      for (let i = 0; i < baselines.length - 1; i++) {
        mids.push((baselines[i] + (baselines[i + 1] - lineEms[i + 1] * 0.72)) / 2);
      }

      let inkL = ew;
      let inkR = 0;
      let inkT = eh;
      let inkB = 0;
      const rods = [];
      let bid = -1;
      let blockLeft = 0;
      let col = 0;

      for (const [l0, l1, li] of letters) {
        let xMin = ew;
        let xMax = 0;
        const scanL = Math.max(0, Math.floor(l0) - 2);
        const scanR = Math.min(ew - 1, Math.ceil(l1) + 2);
        const scanT = li === 0 ? 0 : Math.ceil(mids[li - 1]);
        const scanB = li < mids.length ? Math.floor(mids[li]) : eh - 1;
        const cellTop = li === 0 ? -2 : mids[li - 1];
        const cellBot = li < mids.length ? mids[li] : eh + 2;

        for (let x = scanL; x <= scanR; x++) {
          for (let y = scanT; y <= scanB; y++) {
            if (md[(y * ew + x) * 4] > 127) {
              if (x < xMin) xMin = x;
              if (x > xMax) xMax = x;
              if (y < inkT) inkT = y;
              if (y > inkB) inkB = y;
            }
          }
        }
        if (xMin > xMax) continue;
        if (xMin < inkL) inkL = xMin;
        if (xMax > inkR) inkR = xMax;

        const span = xMax - xMin;
        const count = Math.max(1, Math.floor(span / pitch) + 1);
        const startX = xMin + Math.min(0.2 * pitch, (span - (count - 1) * pitch) / 2);
        const valid = [];

        for (let j = 0; j < count; j++) {
          const x = startX + j * pitch;
          const sx = [-1, -0.5, 0, 0.5, 1].map((k) => clamp(Math.round(x + k * halfW), 0, ew - 1));
          const runs = [];
          for (let y = scanT, st = -1; y <= scanB + 1; y++) {
            let cov = 0;
            if (y <= scanB) {
              for (let k = 0, row = y * ew; k < 5; k++) {
                if (md[(row + sx[k]) * 4] > 127) cov++;
              }
            }
            if (cov >= 3 && st < 0) st = y;
            if (cov < 3 && st >= 0) {
              if (y - st >= minLen) runs.push([st, y]);
              st = -1;
            }
          }
          if (runs.length) valid.push({ x, runs });
        }

        for (let j = 0; j < valid.length; j++) {
          const { x, runs } = valid[j];
          const a = j === 0 ? xMin - 1.5 : (valid[j - 1].x + x) / 2;
          const b = j === valid.length - 1 ? xMax + 1.5 : (x + valid[j + 1].x) / 2;
          const ka = j === 0 ? a - 4 : a;
          const kb = j === valid.length - 1 ? b + 4 : b;
          if (blockLeft-- <= 0) blockLeft = 1 + Math.floor(hash(++bid, 1) * 5);
          for (let i = 0; i < runs.length; i++) {
            const [top, bottom] = runs[i];
            const grow = Math.max(0, pitch * 1.1 - (bottom - top)) / 2;
            const seed = col * 7 + i;
            rods.push({
              bid,
              line: li,
              x,
              y0: top - grow,
              y1: bottom + grow,
              xc: (a + b) / 2,
              hc: (b - a) / 2,
              kx: (ka + kb) / 2,
              kw: (kb - ka) / 2,
              c0: i ? (runs[i - 1][1] + top) / 2 : cellTop,
              c1: i < runs.length - 1 ? (bottom + runs[i + 1][0]) / 2 : cellBot,
              split: hash(seed, 8),
              u: 0,
            });
          }
          col++;
        }
      }

      const targetLineIdx =
        opts.targetLine === 'first'
          ? 0
          : opts.targetLine === 'last'
            ? baselines.length - 1
            : opts.targetLine;
      const lineLetters = letters.filter(([, , li]) => li === targetLineIdx);
      const isLeft = opts.neonSide === 'left';
      const splitRatio = isLeft ? 1 - opts.neonSplit : opts.neonSplit;
      const heatX = lineLetters.length
        ? mix(lineLetters[0][0], lineLetters[lineLetters.length - 1][1], splitRatio)
        : (inkL + inkR) / 2;
      const heat = 1;

      let minX = ew;
      let maxX = 0;
      const margin = pitch * 2.5;
      for (const r of rods) {
        if (r.line === targetLineIdx) {
          if (isLeft ? r.x <= heatX : r.x >= heatX) {
            r.u = heat;
          } else {
            const d2 = ((r.x - heatX) / radius) ** 2;
            r.u = heat * Math.exp(-d2 * d2 * 0.55 - d2 * 0.35);
          }
        } else {
          r.u = 0;
        }
        if (r.u < 0.02) r.u = 0;
        if (r.u > 0) {
          minX = Math.min(minX, Math.max(0, Math.floor(r.kx - r.kw - margin)));
          maxX = Math.max(maxX, Math.min(ew, Math.ceil(r.kx + r.kw + margin)));
        }
      }

      const data = new Float32Array(rods.length * 24);
      if (maxX > minX) {
        let o = 0;
        const put = (a, b, c, d, e, f, g, k) => {
          data[o++] = a;
          data[o++] = b;
          data[o++] = c;
          data[o++] = d;
          data[o++] = e;
          data[o++] = f;
          data[o++] = g;
          data[o++] = k;
        };
        const sMin = Math.max(0, minX - 2);
        const sMax = Math.min(ew, maxX + 2);
        for (const r of rods) {
          if (r.kx + r.kw < sMin - pitch || r.kx - r.kw > sMax + pitch) continue;
          const b = (k) => hash(r.bid, k);
          const u = r.u;
          const s = u;
          const open = smooth(0, 0.6, s);
          const length = smooth(0.55, 0.86, u);
          const cool = smooth(0.35, 0.97, s);
          const sharpX = smooth(0.5, 1, s);
          const sharpY = smooth(0.8, 1, s);
          const paper = 1 - smooth(0.02, 0.12, u);
          const hold = 1 - smooth(0.86, 1, u);

          put(r.kx, r.kw, 0.35, r.c0, r.c1, 0.35, 0, paper * 0.499 + Math.round(hold * 127));
          if (u <= 0) continue;

          const dx = (r.x - heatX) / pitch;
          const core = Math.exp((-dx * dx) / 2.2) * heat * u;
          const x = mix(r.xc, r.x, open);
          const y0 = mix(Math.max(r.c0, r.y0 - pitch), r.y0, length);
          const y1 = mix(Math.min(r.c1, r.y1 + pitch), r.y1, length);
          const hw = mix(r.hc, halfW * (1 + 0.4 * core), open);
          const bx = mix(0.35, blurX, sharpX);
          const by = mix(0.45, blurY, sharpY);
          const e = mix(1100, 330 * (0.78 + b(7) * 0.5) + 380 * core, cool);
          put(x, hw, bx, y0, y1, by, e, 0);
          if (e * 0.16 * sharpX > 1) {
            put(x, hw, pitch * 0.5, r.y0, r.y1, pitch * 0.55, e * 0.16 * sharpX, 0);
          }
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, o);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, ew, eh);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(sMin, 0, sMax - sMin, eh);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(pRod);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o / 8);
        gl.disable(gl.BLEND);
        gl.disable(gl.SCISSOR_TEST);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(pScr);
      gl.uniform2f(uScrA, minX / fboScale, maxX / fboScale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function destroy() {
      if (stopped) return;
      stopped = true;
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      canvas.remove();
      mark.removeAttribute('data-canvas');
    }

    return { canvas, render, destroy };
  }

  window.FORGE.createNeonEngine = createNeonEngine;
})();
