// Générateur de fond néon WebGL2 FORGE multi-couches.
// Calibré sur les distributions réelles de forge-film.bin (commit 4ff13f7 : 4 couches de profondeur,
// SOFT_BOX_GLSL, accumulation RGBA16F, trame en damier 2.25 et rampe couleur exacte du Hero).
(function () {
  window.FORGE = window.FORGE || {};

  const RAMP_B64 =
    'AAAAAA8AAAIdAAAPKwAAHDkAAiU/BQcuSwUKNlMJDT1aDRFEZw0TTHAPFlJ2FBtYhBMcX40WIGaVGiNqoxglb6scKXK1Hix1wB8vdMcjM3PTIzVt2yY5aOYoPGLyKD9d/S1EWf8zSlX/OVFU/0FYU/9IYFb/UGdZ/1huWP9gdVf/aHxV/2+EU/93i07/f5JK/4aZRf+OoUH/lag+/5yvPP+ktjn/rL43/7PFMv+6zC7/wtQs/8nbKf/Q4yT/2Oof/9/yFv/p/A7///8H////AA==';

  const ROD_VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec3 b;
uniform vec2 R; out vec4 r0; out vec3 r1;
void main() {
  vec2 p = mix(vec2(a.x - a.y - 3.5*a.z, a.w - 3.5*b.y), vec2(a.x + a.y + 3.5*a.z, b.x + 3.5*b.y), vec2(gl_VertexID & 1, gl_VertexID >> 1));
  gl_Position = vec4(p / R * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); r0 = a; r1 = b;
}`;

  const ROD_FS = `#version 300 es
precision highp float;
in vec4 r0; in vec3 r1; uniform vec2 R; out vec4 o;
float erf_(float x) {
  float t = 1. / (1. + .3275911 * abs(x));
  return sign(x) * (1. - (((((1.061405429*t - 1.453152027)*t + 1.421413741)*t - .284496736)*t + .254829592)*t) * exp(-x*x));
}
float box(float c, float l, float h, float b) { float s = .70710678 / b; return .5 * (erf_((c - l)*s) - erf_((c - h)*s)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  float c = box(p.x, r0.x - r0.y, r0.x + r0.y, r0.z) * box(p.y, r0.w, r1.x, r1.y);
  o = vec4(r1.z * c / 1024., 0., 0., 0.);
}`;

  const SCR_VS = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID & 1)*4 - 1, (gl_VertexID & 2)*2 - 1), 0., 1.); }`;

  const SCR_FS = `#version 300 es
precision highp float;
uniform sampler2D E, C; uniform vec2 R, T; out vec4 o;
vec4 ramp(float e) { return texture(C, vec2((e / 15. + .5) / 52., .5)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  vec4 t = texture(E, gl_FragCoord.xy / R);
  float e = clamp(t.r * 1024., 0., 765.);
  vec2 q = cos(3.14159265 / T.x * p);
  vec3 c = ramp(clamp(e + ramp(e).a * 255. * T.y * q.x * q.y, 0., 765.)).rgb;
  vec3 night = vec3(12./255., 8./255., 9./255.);
  float vFade = smoothstep(1.0, 0.88, p.y / R.y);
  vec3 col = mix(night, max(c, night), vFade);
  o = vec4(col, 1.);
}`;

  const SCR_BORDER_FS = `#version 300 es
precision highp float;
uniform sampler2D E, C; uniform vec2 R, T; out vec4 o;
vec4 ramp(float e) { return texture(C, vec2((e / 15. + .5) / 52., .5)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y);
  vec4 t = texture(E, gl_FragCoord.xy / R);
  float e = clamp(t.r * 1024., 0., 765.);
  if (e < 1.5) {
    o = vec4(0., 0., 0., 0.);
    return;
  }
  vec2 q = cos(3.14159265 / T.x * p);
  vec3 c = ramp(clamp(e + ramp(e).a * 255. * T.y * q.x * q.y, 0., 765.)).rgb;
  float alpha = clamp(pow(clamp((e - 1.5) / 210., 0., 1.), 0.78), 0., 1.);
  vec3 col = clamp(c / max(alpha, 0.18), 0., 1.);
  o = vec4(col, alpha);
}`;

  function mulberry32(a) {
    return function () {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  let glCtx = null;

  function ensureGL() {
    if (glCtx) return glCtx;
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const hasFloat =
      gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    if (!hasFloat) return null;

    const makeProg = (vs, fs) => {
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

    const pRod = makeProg(ROD_VS, ROD_FS);
    const pScr = makeProg(SCR_VS, SCR_FS);
    const pScrBorder = makeProg(SCR_VS, SCR_BORDER_FS);
    if (!pRod || !pScr || !pScrBorder) return null;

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
    makeTex(1, gl.LINEAR);
    const rampBytes = Uint8Array.from(atob(RAMP_B64), (ch) => ch.charCodeAt(0));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 52, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, rampBytes);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    gl.useProgram(pScr);
    gl.uniform1i(gl.getUniformLocation(pScr, 'E'), 0);
    gl.uniform1i(gl.getUniformLocation(pScr, 'C'), 1);

    gl.useProgram(pScrBorder);
    gl.uniform1i(gl.getUniformLocation(pScrBorder, 'E'), 0);
    gl.uniform1i(gl.getUniformLocation(pScrBorder, 'C'), 1);

    const fbo = gl.createFramebuffer();
    const vao = gl.createVertexArray();
    const buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 28, 0);
    gl.vertexAttribDivisor(0, 1);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 16);
    gl.vertexAttribDivisor(1, 1);

    glCtx = { c, gl, pRod, pScr, pScrBorder, energyTex, fbo, buf };
    return glCtx;
  }

  function renderNeonBackground(targetCanvas, seed) {
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    if (!w || !h) return Promise.resolve();

    const env = ensureGL();
    if (!env) return Promise.resolve();

    const { c, gl, pRod, pScr, energyTex, fbo, buf } = env;
    c.width = w;
    c.height = h;
    // Pleine résolution jusqu'à 1400px pour garder les tubes fins parfaitement nets
    const fboScale = Math.max(0.5, Math.min(1, 1400 / w));
    const ew = Math.max(1, Math.round(w * fboScale));
    const eh = Math.max(1, Math.round(h * fboScale));

    // Facteur d'échelle par rapport à la géométrie source de forge-film.bin (2752 × 1060)
    const sx = ew / 1600;
    const sy = eh / 1060;

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, energyTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ew, eh, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, energyTex, 0);

    const rand = mulberry32(Number(seed) || 4242);
    const rng = (a, b) => a + rand() * (b - a);
    const bars = [];

    // Ajoute un « peigne » de barres verticales régulièrement espacées et alignées en haut/bas
    // (motif architectural exact du Hero de forgeparis.com)
    const addComb = ({ x0, count, pitch, top, bot, hw, bx, by, energy, edgeFade }) => {
      for (let j = 0; j < count; j++) {
        const x = x0 + j * pitch;
        if (x < -pitch * 2 || x > ew + pitch * 2) continue;
        // Enveloppe douce sur les 2–3 barres aux extrémités du peigne
        let env = 1;
        if (edgeFade && count > 4) {
          const dEdge = Math.min(j, count - 1 - j);
          if (dEdge < 2) env = 0.35 + dEdge * 0.35;
        }
        // Légère variation d'intensité naturelle d'une barre à l'autre
        const e = energy * env * rng(0.82, 1.15);
        bars.push(x, hw, bx, top, bot, by, e);
      }
    };

    // Pas horizontal et densité adaptés dynamiquement au format (jamais d'étirement entre 4:5, LinkedIn et 16:9)
    const unit = Math.min(ew, eh);
    const aspect = ew / eh;
    const basePitch = unit * 0.026;

    // 5 étages horizontaux de peignes couvrant toute la hauteur (de haut en bas)
    const rows = [
      { y: 0.03, h: 0.19 },
      { y: 0.21, h: 0.20 },
      { y: 0.40, h: 0.20 },
      { y: 0.59, h: 0.20 },
      { y: 0.77, h: 0.20 },
    ];

    // 1. Couche d'arrière-plan : peignes plus flous et plus sombres
    for (const row of rows) {
      const combCount = Math.max(1, Math.round((1 + Math.floor(rand() * 2)) * Math.max(1, aspect * 0.85)));
      for (let c = 0; c < combCount; c++) {
        const pitch = basePitch * rng(0.95, 1.25);
        const count = 8 + Math.floor(rand() * 14);
        const x0 = rng(-0.05, 0.85) * ew;
        const top = (row.y + rng(-0.03, 0.04)) * eh;
        const bot = top + (row.h * rng(0.85, 1.25)) * eh;
        addComb({
          x0,
          count,
          pitch,
          top,
          bot,
          hw: pitch * 0.18,
          bx: pitch * 0.32,
          by: unit * 0.028,
          energy: rng(70, 145),
          edgeFade: true,
        });
      }
    }

    // 2. Couche principale : peignes nets et bien découpés sur chaque étage
    for (const row of rows) {
      const combCount = Math.max(2, Math.round((2 + Math.floor(rand() * 2)) * Math.max(1, aspect * 0.85)));
      for (let c = 0; c < combCount; c++) {
        const pitch = basePitch * rng(0.85, 1.12);
        const count = 7 + Math.floor(rand() * 16);
        const x0 = rng(-0.04, 0.86) * ew;
        const top = (row.y + rng(-0.02, 0.03)) * eh;
        const bot = top + (row.h * rng(0.85, 1.1)) * eh;
        addComb({
          x0,
          count,
          pitch,
          top,
          bot,
          hw: Math.max(0.8, pitch * 0.15),
          bx: Math.max(0.5, pitch * 0.11),
          by: unit * 0.012,
          energy: rng(170, 290),
          edgeFade: true,
        });
      }
    }

    // 3. Quelques grands blocs verticaux traversant 2 étages (créent les zones rose-blanc incandescentes)
    const tallCount = Math.max(2, Math.round((2 + Math.floor(rand() * 2)) * Math.max(1, aspect * 0.8)));
    for (let t = 0; t < tallCount; t++) {
      const pitch = basePitch * rng(1.0, 1.35);
      const count = 4 + Math.floor(rand() * 7);
      const x0 = rng(0.08, 0.82) * ew;
      const top = rng(0.03, 0.32) * eh;
      const bot = Math.min(eh * 0.86, top + rng(0.32, 0.52) * eh);
      // Halo doux derrière le bloc incandescent
      addComb({
        x0,
        count,
        pitch,
        top,
        bot,
        hw: pitch * 0.25,
        bx: pitch * 0.45,
        by: unit * 0.035,
        energy: rng(130, 210),
        edgeFade: true,
      });
      // Barres nettes très lumineuses devant
      addComb({
        x0,
        count,
        pitch,
        top,
        bot,
        hw: Math.max(0.9, pitch * 0.17),
        bx: Math.max(0.5, pitch * 0.12),
        by: unit * 0.014,
        energy: rng(240, 390),
        edgeFade: true,
      });
    }

    const data = new Float32Array(bars);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, ew, eh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pRod);
    gl.uniform2f(gl.getUniformLocation(pRod, 'R'), ew, eh);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bars.length / 7);
    gl.disable(gl.BLEND);

    const checker = Math.max(2.25 * (w / 2752), 1.9);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(pScr);
    gl.uniform2f(gl.getUniformLocation(pScr, 'R'), w, h);
    gl.uniform2f(gl.getUniformLocation(pScr, 'T'), checker, Math.max(0, Math.min(1, (checker * 2 - 2) / 1.5)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(c, 0, 0, w, h);
    return Promise.resolve();
  }

  function renderNeonBorder(targetCanvas, seed, borderThickness) {
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    if (!w || !h) return Promise.resolve();

    const env = ensureGL();
    if (!env) return Promise.resolve();

    const { c, gl, pRod, pScrBorder, energyTex, fbo, buf } = env;
    c.width = w;
    c.height = h;
    const fboScale = Math.max(0.5, Math.min(1, 1400 / Math.max(w, h)));
    const ew = Math.max(1, Math.round(w * fboScale));
    const eh = Math.max(1, Math.round(h * fboScale));

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, energyTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ew, eh, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, energyTex, 0);

    const rand = mulberry32(Number(seed) || 4242);
    const rng = (a, b) => a + rand() * (b - a);
    const bars = [];

    const unit = Math.min(ew, eh);
    const basePitch = unit * 0.025;
    const reach = unit * Math.max(0.06, Math.min(0.42, Number(borderThickness) || 0.18));

    const addComb = ({ x0, count, pitch, top, bot, hw, bx, by, energy, edgeFade }) => {
      for (let j = 0; j < count; j++) {
        const x = x0 + j * pitch;
        if (x < -pitch * 3 || x > ew + pitch * 3) continue;
        let envFade = 1;
        if (edgeFade && count > 4) {
          const dEdge = Math.min(j, count - 1 - j);
          if (dEdge < 2) envFade = 0.35 + dEdge * 0.35;
        }
        const e = energy * envFade * rng(0.82, 1.15);
        bars.push(x, hw, bx, top, bot, by, e);
      }
    };

    const addEdgeCluster = (x0, count, pitch, top, bot, bright) => {
      // Compute uniform transparency based on how close this cluster's center is to the canvas center
      const cx = x0 + ((count - 1) * pitch) / 2;
      const cy = (top + bot) / 2;
      const dx = (cx - ew / 2) / (ew / 2);
      const dy = (cy - eh / 2) / (eh / 2);
      const distNorm = Math.min(1, Math.hypot(dx, dy));
      // Edge clusters = full opacity (1.0), clusters closer to center = uniformly softer/more transparent
      const distFactor = 0.28 + 0.72 * Math.pow(distNorm, 1.2);

      // Soft outer halo layer
      addComb({
        x0,
        count,
        pitch,
        top,
        bot,
        hw: pitch * 0.22,
        bx: pitch * 0.38,
        by: unit * 0.028,
        energy: (bright ? rng(120, 195) : rng(75, 135)) * distFactor,
        edgeFade: true,
      });
      // Crisp foreground tubes
      addComb({
        x0,
        count,
        pitch,
        top,
        bot,
        hw: Math.max(0.8, pitch * 0.155),
        bx: Math.max(0.5, pitch * 0.11),
        by: unit * 0.013,
        energy: (bright ? rng(240, 380) : rng(165, 285)) * distFactor,
        edgeFade: true,
      });
    };

    // Place asymmetric clusters around the perimeter, with slightly higher count and
    // some clusters pulled further inward (occasionally fully inside the frame).
    const allEdges = [];
    const totalClusters = Math.max(4, Math.min(6, Math.round(3.8 + rand() * 2.2)));
    const sides = [0, 1, 2, 3]; // 0=top, 1=bottom, 2=left, 3=right
    for (let k = 0; k < totalClusters; k++) {
      const side = sides[Math.floor(rand() * sides.length)];
      allEdges.push(side);
    }

    for (const side of allEdges) {
      // Each cluster combines 1 main comb + often a smaller staggered companion comb
      const subCombs = rand() > 0.35 ? 2 : 1;
      const anchorPos = rng(0.08, 0.84);
      // 35% chance the cluster floats slightly or fully inside the frame instead of hugging the edge
      const floatingInside = rand() < 0.35;

      for (let s = 0; s < subCombs; s++) {
        const pitch = basePitch * rng(0.9, 1.22);
        const bright = s === 0 ? rand() > 0.4 : rand() > 0.7;
        const offsetPos = s === 0 ? 0 : rng(-0.09, 0.09);
        const pos = Math.max(0.04, Math.min(0.9, anchorPos + offsetPos));

        if (side === 0) {
          // TOP EDGE (or upper-inner zone)
          const count = 4 + Math.floor(rand() * 7);
          const x0 = pos * ew - count * pitch * 0.4;
          const top = floatingInside ? reach * rng(0.15, 0.65) : -reach * rng(0.25, 0.85);
          const bot = top + reach * rng(0.95, s === 0 ? 1.65 : 1.15);
          addEdgeCluster(x0, count, pitch, top, bot, bright);
        } else if (side === 1) {
          // BOTTOM EDGE (or lower-inner zone)
          const count = 4 + Math.floor(rand() * 7);
          const x0 = pos * ew - count * pitch * 0.4;
          const bot = floatingInside ? eh - reach * rng(0.15, 0.65) : eh + reach * rng(0.25, 0.85);
          const top = bot - reach * rng(0.95, s === 0 ? 1.65 : 1.15);
          addEdgeCluster(x0, count, pitch, top, bot, bright);
        } else if (side === 2) {
          // LEFT EDGE (or left-inner zone)
          const depth = reach * rng(0.75, s === 0 ? 1.45 : 1.0);
          const x0 = floatingInside ? reach * rng(0.12, 0.55) : -depth * rng(0.2, 0.55);
          const count = Math.max(3, Math.round(depth / pitch));
          const top = pos * eh - eh * rng(0.04, 0.1);
          const bot = top + eh * rng(0.16, s === 0 ? 0.36 : 0.24);
          addEdgeCluster(x0, count, pitch, top, bot, bright);
        } else {
          // RIGHT EDGE (or right-inner zone)
          const depth = reach * rng(0.75, s === 0 ? 1.45 : 1.0);
          const x0 = floatingInside
            ? ew - depth - reach * rng(0.12, 0.55)
            : ew - depth * rng(0.45, 0.8);
          const count = Math.max(3, Math.round(depth / pitch));
          const top = pos * eh - eh * rng(0.04, 0.1);
          const bot = top + eh * rng(0.16, s === 0 ? 0.36 : 0.24);
          addEdgeCluster(x0, count, pitch, top, bot, bright);
        }
      }
    }

    const data = new Float32Array(bars);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, ew, eh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pRod);
    gl.uniform2f(gl.getUniformLocation(pRod, 'R'), ew, eh);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bars.length / 7);
    gl.disable(gl.BLEND);

    const checker = Math.max(2.25 * (w / 2752), 1.9);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pScrBorder);
    gl.uniform2f(gl.getUniformLocation(pScrBorder, 'R'), w, h);
    gl.uniform2f(gl.getUniformLocation(pScrBorder, 'T'), checker, Math.max(0, Math.min(1, (checker * 2 - 2) / 1.5)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(c, 0, 0, w, h);
    return Promise.resolve();
  }

  function syncNeonBorderOverlay(frame) {
    if (!frame) return;
    const globalLayer = frame.querySelector('#bg-neon-border-layer');
    const bgLayer = frame.querySelector('.sponsor-bg-layer');
    const shadeEl = bgLayer ? bgLayer.querySelector('.sponsor-bg-shade') : null;
    let innerLayer = bgLayer ? bgLayer.querySelector('.sponsor-neon-border') : null;

    const cfg = frame._templateBg?.neonBorder;
    if (cfg && bgLayer && shadeEl && window.FORGE.renderNeonBorder) {
      if (!innerLayer) {
        innerLayer = document.createElement('canvas');
        innerLayer.className = 'sponsor-neon-border';
        innerLayer.style.cssText =
          'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:block;';
        // Insert directly BEFORE .sponsor-bg-shade so the dark overlay sits ON TOP of the neon border
        bgLayer.insertBefore(innerLayer, shadeEl);
      }
      const nw = Math.max(1, Math.round(frame.clientWidth || 1));
      const nh = Math.max(1, Math.round(frame.clientHeight || 1));
      innerLayer.width = nw;
      innerLayer.height = nh;
      innerLayer.style.display = 'block';
      window.FORGE.renderNeonBorder(innerLayer, cfg.seed || 4242, cfg.thickness || 0.18);
      if (globalLayer) globalLayer.style.display = 'none';
      return;
    }

    if (innerLayer) innerLayer.style.display = 'none';

    const globalCfg = frame._bgNeonBorder;
    if (globalCfg && globalLayer && window.FORGE.renderNeonBorder) {
      const nw = Math.max(1, Math.round(frame.clientWidth || 1));
      const nh = Math.max(1, Math.round(frame.clientHeight || 1));
      globalLayer.width = nw;
      globalLayer.height = nh;
      globalLayer.style.display = 'block';
      window.FORGE.renderNeonBorder(globalLayer, globalCfg.seed || 4242, globalCfg.thickness || 0.18);
    } else if (globalLayer) {
      globalLayer.style.display = 'none';
    }
  }

  // Architectural "Neon deco" generator inspired by the FORGE Paris poster:
  // - Rhythmic skyline of compact vertical combs across the upper third (y ≈ 18%–38%)
  // - 1–2 razor-thin tall spire lines shooting vertically out of a cluster
  // - Small asymmetric accent wisps on far left/right edges
  // - Deliberate open breathing pocket at top-center and lower-center
  // - Pure transparency (no black background)
  function renderNeonDeco(targetCanvas, seed) {
    const w = targetCanvas.width;
    const h = targetCanvas.height;
    if (!w || !h) return Promise.resolve();

    const env = ensureGL();
    if (!env) return Promise.resolve();

    const { c, gl, pRod, pScrBorder, energyTex, fbo, buf } = env;
    c.width = w;
    c.height = h;
    const fboScale = Math.max(0.5, Math.min(1, 1400 / Math.max(w, h)));
    const ew = Math.max(1, Math.round(w * fboScale));
    const eh = Math.max(1, Math.round(h * fboScale));

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, energyTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ew, eh, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, energyTex, 0);

    const rand = mulberry32(Number(seed) || 2027);
    const rng = (a, b) => a + rand() * (b - a);
    const bars = [];
    const unit = Math.min(ew, eh);
    const basePitch = unit * 0.0145;

    const addComb = ({ x0, count, pitch, top, bot, hw, bx, by, energy, edgeFade }) => {
      for (let j = 0; j < count; j++) {
        const x = x0 + j * pitch;
        if (x < -pitch * 2 || x > ew + pitch * 2) continue;
        let envFade = 1;
        if (edgeFade && count > 4) {
          const dEdge = Math.min(j, count - 1 - j);
          if (dEdge === 0) envFade = 0.45;
          else if (dEdge === 1) envFade = 0.78;
        }
        const e = energy * envFade * rng(0.84, 1.16);
        bars.push(x, hw, bx, top, bot, by, e);
      }
    };

    const addDecoCluster = (x0, count, pitch, top, bot, energyScale, crisp) => {
      // Soft ambient glow behind
      addComb({
        x0,
        count,
        pitch,
        top,
        bot,
        hw: pitch * 0.2,
        bx: pitch * 0.42,
        by: unit * 0.02,
        energy: rng(90, 145) * energyScale,
        edgeFade: true,
      });
      // Crisp thin vertical neon bars
      addComb({
        x0,
        count,
        pitch,
        top,
        bot,
        hw: Math.max(0.7, pitch * (crisp ? 0.14 : 0.17)),
        bx: Math.max(0.45, pitch * (crisp ? 0.09 : 0.15)),
        by: unit * (crisp ? 0.009 : 0.015),
        energy: rng(210, 320) * energyScale,
        edgeFade: true,
      });
    };

    // Horizon line in upper third (~26%–31% of height)
    const horizonY = eh * rng(0.25, 0.30);

    // 1. Small soft accent cluster far-left (below top-left, above main title)
    addDecoCluster(
      ew * rng(0.06, 0.12),
      3 + Math.floor(rand() * 3),
      basePitch * rng(0.95, 1.15),
      horizonY - eh * rng(0.09, 0.12),
      horizonY - eh * rng(0.01, 0.035),
      0.55,
      false
    );

    // 2. Left-of-center staggered combs (sitting along the upper-third horizon)
    const leftX = ew * rng(0.26, 0.34);
    const leftCount = 6 + Math.floor(rand() * 5);
    addDecoCluster(
      leftX,
      leftCount,
      basePitch * rng(0.95, 1.1),
      horizonY - eh * rng(0.06, 0.09),
      horizonY + eh * rng(0.02, 0.05),
      0.92,
      true
    );

    // 3. Tall thin companion comb hovering slightly above left-center
    const midLeftX = ew * rng(0.43, 0.49);
    addDecoCluster(
      midLeftX,
      3 + Math.floor(rand() * 2),
      basePitch * rng(1.05, 1.2),
      horizonY - eh * rng(0.13, 0.16),
      horizonY - eh * rng(0.04, 0.065),
      0.88,
      true
    );

    // 4. Hero right-of-center cluster (2 overlapping rhythmic combs creating architectural depth)
    const rightAnchor = ew * rng(0.54, 0.61);
    const rPitch = basePitch * rng(0.92, 1.08);
    addDecoCluster(
      rightAnchor,
      6 + Math.floor(rand() * 4),
      rPitch,
      horizonY - eh * rng(0.075, 0.105),
      horizonY + eh * rng(0.015, 0.035),
      1.05,
      true
    );
    addDecoCluster(
      rightAnchor + rPitch * rng(3.5, 5.5),
      5 + Math.floor(rand() * 4),
      rPitch * rng(0.95, 1.08),
      horizonY - eh * rng(0.095, 0.125),
      horizonY + eh * rng(0.0, 0.025),
      0.82,
      true
    );

    // 5. Right edge glowing cluster (slightly softer, echoing the horizon right)
    addDecoCluster(
      ew * rng(0.81, 0.87),
      5 + Math.floor(rand() * 4),
      basePitch * rng(0.95, 1.15),
      horizonY - eh * rng(0.05, 0.08),
      horizonY + eh * rng(0.03, 0.07),
      0.68,
      false
    );

    // 6. 1–2 razor-thin tall vertical spire bars piercing through the horizon
    const spireCount = 2;
    for (let s = 0; s < spireCount; s++) {
      const sx = s === 0 ? rightAnchor + rPitch * rng(2, 6) : ew * rng(0.84, 0.92);
      const sTop = horizonY - eh * rng(0.14, 0.2);
      const sBot = horizonY + eh * rng(0.1, 0.18);
      bars.push(sx, Math.max(0.6, unit * 0.0022), Math.max(1.2, unit * 0.004), sTop, sBot, unit * 0.02, rng(220, 320));
    }

    // 7. Subtle lower-edge wisps framing bottom corners
    addDecoCluster(
      ew * rng(0.04, 0.08),
      3 + Math.floor(rand() * 2),
      basePitch * 1.1,
      eh * rng(0.72, 0.78),
      eh * rng(0.93, 0.98),
      0.48,
      false
    );
    addDecoCluster(
      ew * rng(0.9, 0.94),
      3 + Math.floor(rand() * 2),
      basePitch * 1.05,
      eh * rng(0.68, 0.76),
      eh * rng(0.92, 0.98),
      0.58,
      false
    );

    const data = new Float32Array(bars);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, ew, eh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(pRod);
    gl.uniform2f(gl.getUniformLocation(pRod, 'R'), ew, eh);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, bars.length / 7);
    gl.disable(gl.BLEND);

    const checker = Math.max(2.25 * (w / 2752), 1.9);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(pScrBorder);
    gl.uniform2f(gl.getUniformLocation(pScrBorder, 'R'), w, h);
    gl.uniform2f(gl.getUniformLocation(pScrBorder, 'T'), checker, Math.max(0, Math.min(1, (checker * 2 - 2) / 1.5)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(c, 0, 0, w, h);
    return Promise.resolve();
  }

  window.FORGE.renderNeonBackground = renderNeonBackground;
  window.FORGE.renderNeonBorder = renderNeonBorder;
  window.FORGE.renderNeonDeco = renderNeonDeco;
  window.FORGE.syncNeonBorderOverlay = syncNeonBorderOverlay;
})();
