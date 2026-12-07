(() => {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const isEmbed = params.get('embed') === '1';
  // lite=1: fewer, bigger glyphs, lower frame rate and no pointer reaction (phones / touch devices).
  const isLite = isEmbed && params.get('lite') === '1';
  // Pointer reaction (embed only): glyphs near the cursor push away, brighten and turn icy blue.
  const ptr = { x: -999, y: -999, tx: -999, ty: -999, amt: 0, target: 0 };
  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
  const loading = document.getElementById('loading');
  const viewport = document.getElementById('viewport');
  const img = new Image();
  img.decoding = 'async';
  img.src = 'assets/portrait.webp';

  const W = canvas.width;
  const H = canvas.height;
  const GLYPH_RAMP = ' .:-=+*#%@';
  const MASS_RAMP = ' .,:;irsXA253hMHGS#9B&@';
  const EDGE_RAMP = ' ._-=/|><[]{}()tfjrxn';
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const gauss = (x, center, width) => Math.exp(-Math.pow((x - center) / width, 2));

  // Embedded portfolio mode is a fixed, front-facing RGB portrait.
  // The standalone lab keeps its full 3D controls and GAME material.
  let palette = isEmbed ? 'photo' : 'game';
  let points = [];
  let yaw = isEmbed ? 0 : -0.055;
  let pitch = isEmbed ? 0 : 0.015;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let zoom = 1;
  let targetZoom = 1;
  let depthFactor = 0.95;
  let density = isLite ? 2 : (isEmbed ? 7 : 5);
  let contrast = 120;
  let speed = 3;
  let auto = false;
  let flip = 1;
  let dynamicLight = !isEmbed;
  let glyphFlow = true;
  // Keep the embedded renderer light; glyph flow remains active without the extra glow pass.
  let energyFx = !isEmbed;
  let lightMode = false;
  let mediaRecorder = null;
  let recordingStream = null;
  let recordedChunks = [];
  let lightX = -0.34;
  let lightY = -0.42;
  let targetLightX = lightX;
  let targetLightY = lightY;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let lastPointerTime = 0;
  let velocityYaw = 0;
  let velocityPitch = 0;
  let lastFrame = performance.now();
  let lastRender = 0;
  let grid = null;

  function depthAt(nx, v) {
    const ax = Math.abs(nx);
    const headMask = smooth(0.015, 0.075, v) * (1 - smooth(0.385, 0.465, v)) * (1 - smooth(0.285, 0.405, ax));
    const headDome = Math.sqrt(Math.max(0, 1 - Math.pow(nx / 0.405, 2)));
    let z = 0.105 * headMask + 0.095 * headMask * headDome;

    const faceMask = smooth(0.125, 0.175, v) * (1 - smooth(0.375, 0.445, v)) * (1 - smooth(0.275, 0.385, ax));
    z += 0.115 * faceMask * Math.sqrt(Math.max(0, 1 - Math.pow(nx / 0.405, 2)));
    z += 0.035 * (gauss(nx, -0.165, 0.085) + gauss(nx, 0.165, 0.085)) * gauss(v, 0.183, 0.024);
    z -= 0.050 * (gauss(nx, -0.165, 0.060) + gauss(nx, 0.165, 0.060)) * gauss(v, 0.207, 0.022);
    z += 0.205 * gauss(nx, 0, 0.052) * gauss(v, 0.255, 0.055);
    z += 0.045 * (gauss(nx, -0.235, 0.085) + gauss(nx, 0.235, 0.085)) * gauss(v, 0.275, 0.060);
    z += 0.052 * gauss(nx, 0, 0.105) * gauss(v, 0.321, 0.019);
    z += 0.038 * gauss(nx, 0, 0.145) * gauss(v, 0.365, 0.035);
    z += 0.022 * (gauss(nx, -0.355, 0.040) + gauss(nx, 0.355, 0.040)) * gauss(v, 0.265, 0.065);

    const neck = Math.exp(-Math.pow(nx / 0.205, 4)) * smooth(0.355, 0.425, v) * (1 - smooth(0.505, 0.565, v));
    z += 0.060 * neck;
    const torso = smooth(0.405, 0.505, v);
    const shoulder = (gauss(ax, 0.405, 0.22) + gauss(ax, 0.0, 0.42) * 0.45) * smooth(0.425, 0.52, v) * (1 - smooth(0.76, 0.88, v));
    z += 0.030 * torso + 0.022 * shoulder;

    return z;
  }

  function makeGrid() {
    const fontSize = 23 - density * 1.15;
    const cellW = fontSize * 0.70;
    const cellH = fontSize * 1.04;
    const cols = Math.ceil(W / cellW);
    const rows = Math.ceil(H / cellH);
    const length = cols * rows;
    grid = {
      fontSize, cellW, cellH, cols, rows,
      count: new Uint16Array(length),
      lum: new Float32Array(length),
      red: new Float32Array(length),
      green: new Float32Array(length),
      blue: new Float32Array(length),
      alpha: new Float32Array(length),
      shade: new Float32Array(length),
      depth: new Float32Array(length),
      gradient: new Float32Array(length),
      edgeX: new Float32Array(length),
      edgeY: new Float32Array(length)
    };
  }

  function buildPoints() {
    if (!img.naturalWidth || !img.naturalHeight) return;

    const ow = 320;
    const oh = Math.round(ow * img.naturalHeight / img.naturalWidth);
    const off = document.createElement('canvas');
    off.width = ow;
    off.height = oh;
    const octx = off.getContext('2d', { willReadFrequently: true });
    octx.clearRect(0, 0, ow, oh);
    octx.drawImage(img, 0, 0, ow, oh);
    const data = octx.getImageData(0, 0, ow, oh).data;
    // The character grid is much coarser than the source image. Sampling every 2 px
    // keeps the silhouette crisp while avoiding tens of thousands of redundant point tests.
    const step = density <= 3 ? 3 : density >= 8 ? 1 : 2;
    const renderW = 740;
    const renderH = renderW * oh / ow;
    points = [];

    for (let y = 0; y < oh; y += step) {
      for (let x = 0; x < ow; x += step) {
        const i = (y * ow + x) * 4;
        const alpha = data[i + 3] / 255;
        if (alpha < 0.10) continue;

        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
        const nx = (x / (ow - 1) - 0.5) * 2;
        const v = y / (oh - 1);
        const eps = 0.006;
        const z = depthAt(nx, v);
        const dzdx = ((depthAt(nx + eps, v) - depthAt(nx - eps, v)) / (2 * eps)) * 310 * (2 / renderW);
        const dzdy = ((depthAt(nx, v + eps) - depthAt(nx, v - eps)) / (2 * eps)) * 310 / renderH;
        let nnx = -dzdx;
        let nny = -dzdy;
        let nnz = 1;
        const nlen = Math.hypot(nnx, nny, nnz) || 1;
        nnx /= nlen; nny /= nlen; nnz /= nlen;

        points.push({
          x: nx * renderW * 0.5,
          y: (v - 0.5) * renderH,
          z, nx: nnx, ny: nny, nz: nnz,
          lum, r, g, b, alpha
        });
      }
    }

    makeGrid();
    loading.classList.add('hidden');
    document.getElementById('pointCount').textContent = `${points.length.toLocaleString('en-US')} SAMPLES · LARGE GLYPHS`;
  }

  function hslToRgb(h, s, l) {
    h = ((h % 1) + 1) % 1;
    const a = s * Math.min(l, 1 - l);
    const f = n => {
      const k = (n + h * 12) % 12;
      return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    const rr = Math.round(f(0) * 255);
    const gg = Math.round(f(8) * 255);
    const bb = Math.round(f(4) * 255);
    return (rr << 16) | (gg << 8) | bb;
  }

  function paletteColor(r, g, b, tone, diffuse, specular, x, y, time) {
    let cr = r, cg = g, cb = b;
    const lit = clamp(tone + specular * 0.45, 0, 1);

    // In the portfolio embed, preserve the source photograph's true RGB values.
    // This makes the photo-to-ASCII transition use the same colors on both sides.
    if (isEmbed && palette === 'photo') {
      return ((r | 0) << 16) | ((g | 0) << 8) | (b | 0);
    }

    // Light theme uses ink-like colors so white clothing remains visible on a pale canvas.
    if (lightMode && palette === 'photo') {
      const sourceLum = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
      const ink = clamp(34 + (1 - sourceLum) * 150 + diffuse * 22 + specular * 25, 28, 225);
      cr = ink;
      cg = ink * 0.99;
      cb = ink * 0.96;
    } else if (palette === 'mono') {
      const mono = lightMode ? 224 - lit * 174 : 148 + lit * 107;
      cr = cg = cb = mono;
    } else if (palette === 'cyan') {
      cr = 18 + lit * 65; cg = 135 + lit * 105; cb = 180 + lit * 75;
    } else if (palette === 'green') {
      cr = 25 + lit * 75; cg = 145 + lit * 105; cb = 55 + lit * 80;
    } else if (palette === 'amber') {
      cr = 155 + lit * 100; cg = 72 + lit * 155; cb = 15 + lit * 85;
    } else if (palette === 'violet') {
      cr = 95 + lit * 140; cg = 45 + lit * 115; cb = 165 + lit * 90;
    } else if (palette === 'rose') {
      cr = 165 + lit * 90; cg = 45 + lit * 120; cb = 100 + lit * 135;
    } else if (palette === 'ice') {
      cr = 75 + lit * 165; cg = 140 + lit * 110; cb = 190 + lit * 65;
    } else if (palette === 'game') {
      const metal = clamp(diffuse * 0.46 + lit * 0.42 + specular * 0.9, 0, 1.35);
      cr = 28 + metal * 118 + specular * 100;
      cg = 43 + metal * 135 + specular * 74;
      cb = 65 + metal * 165 + specular * 22;
    } else if (palette === 'ember') {
      const heat = clamp(lit * 0.88 + (1 - y) * 0.10 + specular * 0.45, 0, 1.35);
      cr = 75 + heat * 180;
      cg = 12 + Math.pow(heat, 1.35) * 175;
      cb = 3 + Math.pow(heat, 2.8) * 80;
    } else if (palette === 'neon') {
      const hue = (0.52 + time * 0.035 + x * 0.16 + y * 0.08 + tone * 0.12) % 1;
      return hslToRgb(hue, 0.92, lightMode ? clamp(0.20 + lit * 0.22, 0.18, 0.48) : clamp(0.28 + lit * 0.30 + specular * 0.18, 0.25, 0.78));
    } else if (palette === 'spectrum') {
      const hue = (time * 0.055 + x * 0.52 + y * 0.22 + tone * 0.18) % 1;
      return hslToRgb(hue, 0.88, lightMode ? clamp(0.20 + lit * 0.22, 0.18, 0.48) : clamp(0.25 + lit * 0.36 + specular * 0.16, 0.22, 0.78));
    }

    const light = 0.50 + diffuse * 0.62;
    const specBoost = energyFx ? 92 : 78;
    cr = clamp(cr * light + specular * specBoost, 0, 255);
    cg = clamp(cg * light + specular * (specBoost - 5), 0, 255);
    cb = clamp(cb * light + specular * (specBoost + 5), 0, 255);

    // Saturated materials are slightly deepened on white so they retain contrast.
    if (lightMode && palette !== 'photo' && palette !== 'mono') {
      cr *= 0.76; cg *= 0.76; cb *= 0.76;
    }
    return ((cr | 0) << 16) | ((cg | 0) << 8) | (cb | 0);
  }

  function drawBackground(time) {
    // Exact neutral dark studio backdrop shared with the normal photo in the portfolio.
    // Keep it still in embed mode so the transition does not introduce a background jump.
    if (isEmbed) {
      ctx.fillStyle = '#020202';
      ctx.fillRect(0, 0, W, H);
      const radius = Math.hypot(W * 0.5, H * 0.57) / 0.78;
      const studio = ctx.createRadialGradient(W * 0.5, H * 0.43, 0, W * 0.5, H * 0.43, radius);
      studio.addColorStop(0, '#11151a');
      studio.addColorStop(0.43, '#070809');
      studio.addColorStop(0.78, '#020202');
      studio.addColorStop(1, '#020202');
      ctx.fillStyle = studio;
      ctx.fillRect(0, 0, W, H);
      return;
    }

    const base = lightMode ? '#f2f4f7' : '#020305';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    const gx = W * (0.5 + Math.sin(time * 0.23) * 0.035);
    const gy = H * (0.43 + Math.cos(time * 0.19) * 0.025);
    const glow = ctx.createRadialGradient(gx, gy, 20, gx, gy, H * 0.66);
    let ambient = 'rgba(35,72,112,0.26)';
    if (palette === 'ember' || palette === 'amber') ambient = lightMode ? 'rgba(255,190,130,0.20)' : 'rgba(115,48,12,0.27)';
    else if (palette === 'neon' || palette === 'spectrum' || palette === 'violet' || palette === 'rose') ambient = lightMode ? 'rgba(210,185,245,0.22)' : 'rgba(75,30,112,0.24)';
    else if (palette === 'green') ambient = lightMode ? 'rgba(170,220,185,0.22)' : 'rgba(20,92,52,0.22)';
    else if (palette === 'ice' || palette === 'cyan' || palette === 'game') ambient = lightMode ? 'rgba(180,215,245,0.24)' : 'rgba(28,66,112,0.25)';
    if (lightMode) {
      glow.addColorStop(0, ambient);
      glow.addColorStop(0.50, 'rgba(220,226,235,0.28)');
      glow.addColorStop(1, 'rgba(242,244,247,0)');
    } else {
      glow.addColorStop(0, energyFx ? ambient : 'rgba(35,42,58,0.18)');
      glow.addColorStop(0.48, 'rgba(12,16,25,0.12)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
    }
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  function glyphForCell(tone, gradient, edgeX, edgeY, x, y, time, motionEnergy) {
    const turnPhase = yaw * 2.35 + pitch * 1.7;
    const waveA = Math.sin(time * 2.9 + x * 0.27 + y * 0.19 + turnPhase);
    const waveB = Math.sin(time * 4.4 - x * 0.13 + y * 0.31 - turnPhase * 1.8);
    const flowAmount = glyphFlow ? 0.075 + motionEnergy * 0.24 : 0;
    const dynamicTone = clamp(tone + waveA * flowAmount + waveB * flowAmount * 0.42, 0, 1);

    if (gradient > 0.22) {
      const orient = Math.abs(edgeX) > Math.abs(edgeY)
        ? (edgeX > 0 ? '/' : '\\')
        : (edgeY > 0 ? '_' : '|');
      const edgeIdx = clamp(Math.round(dynamicTone * (EDGE_RAMP.length - 1)), 1, EDGE_RAMP.length - 1);
      if (gradient > 0.34 && motionEnergy > 0.12 && Math.sin(time * 5 + x * 0.7 + y) > 0.45) return orient;
      return gradient > 0.30 ? orient : EDGE_RAMP[edgeIdx];
    }

    const ramp = dynamicTone > 0.48 || gradient > 0.07 ? MASS_RAMP : GLYPH_RAMP;
    let idx = clamp(Math.round(Math.pow(dynamicTone, 0.84) * (ramp.length - 1)), 1, ramp.length - 1);
    const morph = glyphFlow ? Math.round((waveA * 0.72 + waveB * 0.28) * motionEnergy * 5.2) : 0;
    idx = clamp(idx + morph, 1, ramp.length - 1);
    let glyph = ramp[idx];

    // A small deterministic flicker keeps characters alive even when the camera is still.
    if (glyphFlow && dynamicTone > 0.34) {
      const flick = Math.sin(time * 6.2 + x * 0.41 - y * 0.29 + turnPhase * 2.0);
      if (flick > 0.84) glyph = ramp[clamp(idx + 1, 1, ramp.length - 1)];
      else if (flick < -0.84) glyph = ramp[clamp(idx - 1, 1, ramp.length - 1)];
    }
    return glyph;
  }

  function renderAscii(time) {
    if (!grid || !points.length) return;
    ptr.amt += (ptr.target - ptr.amt) * 0.14;
    ptr.x += (ptr.tx - ptr.x) * 0.3;
    ptr.y += (ptr.ty - ptr.y) * 0.3;
    const { cols, rows, cellW, cellH } = grid;
    grid.count.fill(0);
    grid.lum.fill(0);
    grid.red.fill(0);
    grid.green.fill(0);
    grid.blue.fill(0);
    grid.alpha.fill(0);
    grid.shade.fill(0);
    grid.depth.fill(-Infinity);
    grid.gradient.fill(0);
    grid.edgeX.fill(0);
    grid.edgeY.fill(0);

    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const scale = Math.min(W / 760, H / 890) * zoom;
    const camera = 1320;
    const lx = dynamicLight ? lightX : -0.34;
    const ly = dynamicLight ? lightY : -0.42;
    const ll = Math.hypot(lx, ly, 0.86) || 1;
    const light = { x: lx / ll, y: ly / ll, z: 0.86 / ll };

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const x = p.x * flip;
      const z = p.z * depthFactor * 315;
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y1 = p.y * cp - z1 * sp;
      const z2 = p.y * sp + z1 * cp;
      const persp = camera / Math.max(260, camera - z2);
      const sx = W * 0.5 + x1 * scale * persp;
      const sy2 = H * 0.49 + y1 * scale * persp;
      if (sx < 0 || sx >= W || sy2 < 0 || sy2 >= H) continue;

      const gx = Math.floor(sx / cellW);
      const gy = Math.floor(sy2 / cellH);
      const index = gy * cols + gx;
      if (index < 0 || index >= grid.count.length) continue;

      const nx1 = p.nx * cy - p.nz * sy;
      const nz1 = p.nx * sy + p.nz * cy;
      const ny1 = p.ny * cp - nz1 * sp;
      const nz2 = p.ny * sp + nz1 * cp;
      const diffuse = Math.max(0, nx1 * light.x + ny1 * light.y + nz2 * light.z);
      const specular = Math.pow(Math.max(0, diffuse), 10) * 0.38;
      const rim = Math.pow(1 - clamp(Math.abs(nz2), 0, 1), 2) * 0.20;
      const shade = clamp(0.28 + diffuse * 0.84 + rim, 0.12, 1.40);
      const tone = clamp((p.lum - 0.08) * (contrast / 100) * (0.56 + diffuse * 0.54) + 0.08, 0, 1);
      const rgb = paletteColor(p.r, p.g, p.b, tone, diffuse, specular, sx / W, sy2 / H, time);

      if (z2 < grid.depth[index] - 18) continue;
      if (z2 > grid.depth[index] + 18) {
        grid.count[index] = 0;
        grid.lum[index] = 0;
        grid.red[index] = 0;
        grid.green[index] = 0;
        grid.blue[index] = 0;
        grid.alpha[index] = 0;
        grid.shade[index] = 0;
        grid.depth[index] = z2;
      }
      grid.count[index]++;
      grid.lum[index] += tone;
      grid.red[index] += (rgb >> 16) & 255;
      grid.green[index] += (rgb >> 8) & 255;
      grid.blue[index] += rgb & 255;
      grid.alpha[index] += p.alpha;
      grid.shade[index] += shade;
    }

    const length = grid.count.length;
    for (let i = 0; i < length; i++) {
      if (!grid.count[i]) continue;
      const n = grid.count[i];
      grid.lum[i] /= n;
      grid.red[i] /= n;
      grid.green[i] /= n;
      grid.blue[i] /= n;
      grid.alpha[i] /= n;
      grid.shade[i] /= n;
    }

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const i = y * cols + x;
        if (!grid.count[i]) continue;
        const l = grid.lum[i];
        const left = grid.count[i - 1] ? grid.lum[i - 1] : l;
        const right = grid.count[i + 1] ? grid.lum[i + 1] : l;
        const up = grid.count[i - cols] ? grid.lum[i - cols] : l;
        const down = grid.count[i + cols] ? grid.lum[i + cols] : l;
        grid.edgeX[i] = right - left;
        grid.edgeY[i] = down - up;
        grid.gradient[i] = clamp((Math.abs(grid.edgeX[i]) + Math.abs(grid.edgeY[i])) * 0.95, 0, 0.46);
      }
    }

    ctx.font = `700 ${grid.fontSize.toFixed(1)}px "Courier New", Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const angularEnergy = Math.abs(velocityYaw) * 0.22 + Math.abs(velocityPitch) * 0.20;
    const autoEnergy = auto ? speed * 0.055 : 0;
    const motionEnergy = energyFx ? clamp(0.05 + angularEnergy * 0.55 + autoEnergy * 0.45, 0.05, 0.42) : 0;

    // Pass 1: inexpensive glow accents. No per-character blur, canvas state stack or transforms.
    // Only a small fraction of bright glyphs receive a second additive draw.
    if (energyFx) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.font = `700 ${(grid.fontSize * 1.16).toFixed(1)}px "Courier New", Consolas, monospace`;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          if (!grid.count[i] || grid.alpha[i] < 0.12 || ((x * 7 + y * 11) % 7 !== 0)) continue;
          const bright = clamp((grid.lum[i] - 0.48) * 1.7 + (grid.shade[i] - 0.90) * 0.28, 0, 1);
          if (bright < 0.52) continue;
          const glyph = glyphForCell(grid.lum[i] + grid.gradient[i] * 0.28, grid.gradient[i], grid.edgeX[i], grid.edgeY[i], x, y, time, motionEnergy);
          const pulse = 0.10 + bright * 0.12;
          ctx.globalAlpha = pulse;
          ctx.fillStyle = `rgb(${grid.red[i] | 0},${grid.green[i] | 0},${grid.blue[i] | 0})`;
          ctx.fillText(glyph, (x + 0.5) * cellW, (y + 0.54) * cellH);
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.font = `700 ${grid.fontSize.toFixed(1)}px "Courier New", Consolas, monospace`;
    }

    // Pass 2: crisp glyphs. Energy changes glyph tone and color, not expensive canvas filters.
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        if (!grid.count[i] || grid.alpha[i] < 0.12) continue;

        const base = grid.lum[i];
        const waveA = glyphFlow ? Math.sin(time * 2.25 + x * 0.17 + y * 0.11 + yaw * 2.1) : 0;
        const waveB = glyphFlow ? Math.sin(time * 3.85 - y * 0.24 + x * 0.14 + pitch * 2.4) : 0;
        const flow = glyphFlow ? (waveA * (0.055 + motionEnergy * 0.055) + waveB * (0.035 + motionEnergy * 0.035)) : 0;
        const detail = grid.gradient[i] * 0.48;
        const tone = clamp(base + flow + detail, 0.02, 1);
        const glyph = glyphForCell(tone, grid.gradient[i], grid.edgeX[i], grid.edgeY[i], x, y, time, motionEnergy);

        let r = grid.red[i], g = grid.green[i], b = grid.blue[i];
        // A pulse is evaluated per cell, never per source point.
        const pulse = energyFx && ((x + y) % 3 === 0)
          ? 1 + 0.045 * Math.sin(time * 2.6 + x * 0.09 - y * 0.07 + yaw * 2)
          : 1;
        r = clamp(r * pulse, 0, 255);
        g = clamp(g * pulse, 0, 255);
        b = clamp(b * pulse, 0, 255);

        let px = (x + 0.5) * cellW;
        let py = (y + 0.54) * cellH;
        let alpha = clamp(grid.alpha[i] * (0.76 + grid.shade[i] * 0.16), 0.22, 1);

        if (isEmbed) {
          // Brighter, higher-contrast face so the portrait stays recognisable.
          r = clamp(255 * Math.pow(r / 255, 0.72) * 1.08, 0, 255);
          g = clamp(255 * Math.pow(g / 255, 0.72) * 1.08, 0, 255);
          b = clamp(255 * Math.pow(b / 255, 0.72) * 1.08, 0, 255);
          alpha = clamp(alpha * 1.12 + 0.08, 0.4, 1);
          // Brand blue: cool shadows, bright blue outlines.
          
          if (ptr.amt > 0.01) {
            const dx = px - ptr.x, dy = py - ptr.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            const R = 105;
            if (d < R) {
              const k = Math.pow(1 - d / R, 2) * ptr.amt;
              const push = k * 16 / (d + 1);
              px += dx * push;
              py += dy * push;
              r += (255 - r) * k * 0.85;
              g += (250 - g) * k * 0.85;
              b += (242 - b) * k * 0.85;
              alpha = clamp(alpha + k * 0.5, 0, 1);
            }
          }
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = lightMode ? 'rgba(20,25,32,0.16)' : 'rgba(0,0,0,0.42)';
        ctx.fillText(glyph, px + 0.65, py + 0.85);
        ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
        ctx.fillText(glyph, px, py);
      }
    }
    ctx.globalAlpha = 1;

    if (glyphFlow && !isEmbed) {
      const scanY = (time * 95) % (H + 180) - 90;
      const scan = ctx.createLinearGradient(0, scanY - 42, 0, scanY + 42);
      scan.addColorStop(0, lightMode ? 'rgba(40,70,100,0)' : 'rgba(110,175,255,0)');
      const scanColor = palette === 'ember' || palette === 'amber' ? 'rgba(255,155,65,0.085)' : palette === 'neon' || palette === 'spectrum' ? 'rgba(190,90,255,0.075)' : 'rgba(90,185,255,0.075)';
      scan.addColorStop(0.5, lightMode ? 'rgba(55,80,110,0.035)' : (energyFx ? scanColor : 'rgba(115,175,255,0.025)'));
      scan.addColorStop(1, lightMode ? 'rgba(40,70,100,0)' : 'rgba(110,175,255,0)');
      ctx.fillStyle = scan;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function draw(now) {
    requestAnimationFrame(draw);
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    if (now - lastRender < (isLite ? 66 : 32)) return;
    lastRender = now;

    if (isEmbed) {
      // The portfolio portrait is deliberately locked to its front view: no auto-spin,
      // pointer rotation, inertia or wheel zoom. Only the ASCII glyph flow animates.
      yaw = targetYaw = 0;
      pitch = targetPitch = 0;
      zoom = targetZoom = 1;
      velocityYaw = velocityPitch = 0;
    } else {
      if (auto && !dragging) {
        targetYaw += dt * speed * 0.22 * flip;
      } else if (!dragging) {
        targetYaw += velocityYaw * dt;
        targetPitch += velocityPitch * dt;
        const friction = Math.pow(0.90, dt * 60);
        velocityYaw *= friction;
        velocityPitch *= friction;
        if (Math.abs(velocityYaw) < 0.002) velocityYaw = 0;
        if (Math.abs(velocityPitch) < 0.002) velocityPitch = 0;
      }

      yaw += (targetYaw - yaw) * Math.min(1, dt * 9);
      pitch += (targetPitch - pitch) * Math.min(1, dt * 9);
      zoom += (targetZoom - zoom) * Math.min(1, dt * 8);
    }
    lightX += (targetLightX - lightX) * Math.min(1, dt * 5);
    lightY += (targetLightY - lightY) * Math.min(1, dt * 5);

    const time = now / 1000;
    drawBackground(time);
    renderAscii(time);
  }

  function updateAuto() {
    const label = document.querySelector('#autoBtn small');
    label.textContent = auto ? 'ON' : 'OFF';
    document.getElementById('viewState').textContent = auto ? 'AUTO ROTATING' : 'INTERACTIVE';
    document.getElementById('autoBtn').classList.toggle('primary', auto);
  }

  function updateLight() {
    const label = document.querySelector('#lightBtn small');
    label.textContent = dynamicLight ? 'ON' : 'OFF';
    document.getElementById('lightBtn').classList.toggle('primary', dynamicLight);
  }

  function updateGlyphFlow() {
    const label = document.querySelector('#glyphBtn small');
    if (label) label.textContent = glyphFlow ? 'ON' : 'OFF';
    const button = document.getElementById('glyphBtn');
    if (button) button.classList.toggle('primary', glyphFlow);
  }

  function updateEnergyFx() {
    const label = document.querySelector('#energyBtn small');
    if (label) label.textContent = energyFx ? 'ON' : 'OFF';
    const button = document.getElementById('energyBtn');
    if (button) button.classList.toggle('primary', energyFx);
  }

  function updateTheme() {
    document.body.classList.toggle('light-mode', lightMode);
    const label = document.querySelector('#themeBtn small');
    const button = document.getElementById('themeBtn');
    if (label) label.textContent = lightMode ? 'ON' : 'OFF';
    if (button) button.classList.toggle('primary', lightMode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', lightMode ? '#eef1f5' : '#050505');
  }

  function makeTimestamp() {
    const d = new Date();
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportPng() {
    canvas.toBlob(blob => {
      if (!blob) {
        alert('No se pudo generar el PNG. Intenta nuevamente.');
        return;
      }
      downloadBlob(blob, `ascii-character-${makeTimestamp()}.png`);
    }, 'image/png');
  }

  function updateRecordButton(isRecording) {
    const button = document.getElementById('recordBtn');
    const label = button && button.querySelector('small');
    if (!button || !label) return;
    label.textContent = isRecording ? 'STOP' : 'READY';
    button.classList.toggle('recording', isRecording);
  }

  function toggleWebmRecording() {
    if (!canvas.captureStream || !window.MediaRecorder) {
      alert('Tu navegador no permite grabar el canvas en WebM. Prueba con Chrome, Edge o Brave actualizado.');
      return;
    }

    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      return;
    }

    recordingStream = canvas.captureStream(30);
    recordedChunks = [];
    const mimeCandidates = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    const mimeType = mimeCandidates.find(type => MediaRecorder.isTypeSupported(type));
    const options = { videoBitsPerSecond: 5000000 };
    if (mimeType) options.mimeType = mimeType;

    try {
      mediaRecorder = new MediaRecorder(recordingStream, options);
    } catch (error) {
      recordingStream.getTracks().forEach(track => track.stop());
      recordingStream = null;
      alert('No se pudo iniciar la grabación WebM en este navegador.');
      return;
    }

    mediaRecorder.ondataavailable = event => {
      if (event.data && event.data.size > 0) recordedChunks.push(event.data);
    };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || 'video/webm' });
      if (blob.size > 0) downloadBlob(blob, `ascii-character-${makeTimestamp()}.webm`);
      if (recordingStream) recordingStream.getTracks().forEach(track => track.stop());
      recordingStream = null;
      recordedChunks = [];
      mediaRecorder = null;
      updateRecordButton(false);
    };
    mediaRecorder.start(250);
    updateRecordButton(true);
  }

  img.onload = () => {
    buildPoints();
    requestAnimationFrame(draw);
  };
  img.onerror = () => {
    loading.textContent = 'IMAGE NOT FOUND: assets/portrait.webp';
  };

  if (isEmbed && !isLite) {
    const track = (e) => {
      const rect = canvas.getBoundingClientRect();
      ptr.tx = (e.clientX - rect.left) * (W / rect.width);
      ptr.ty = (e.clientY - rect.top) * (H / rect.height);
      if (ptr.target === 0) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      ptr.target = 1;
    };
    document.addEventListener('pointermove', track);
    document.addEventListener('pointerdown', track);
    document.documentElement.addEventListener('pointerleave', () => { ptr.target = 0; });
    window.addEventListener('blur', () => { ptr.target = 0; });
  }

  viewport.addEventListener('pointerdown', (e) => {
    if (isEmbed) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    lastPointerTime = performance.now();
    velocityYaw = 0;
    velocityPitch = 0;
    viewport.setPointerCapture(e.pointerId);
    auto = false;
    updateAuto();
  });

  viewport.addEventListener('pointermove', (e) => {
    if (isEmbed) return;
    const rect = viewport.getBoundingClientRect();
    if (!dragging) {
      targetLightX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.9;
      targetLightY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.85;
      return;
    }
    const now = performance.now();
    const elapsed = Math.max(0.008, (now - lastPointerTime) / 1000);
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    lastPointerTime = now;
    const yawDelta = dx * 0.0075;
    const pitchDelta = dy * 0.006;
    targetYaw += yawDelta;
    targetPitch = clamp(targetPitch + pitchDelta, -1.05, 1.05);
    velocityYaw = clamp(yawDelta / elapsed, -2.5, 2.5);
    velocityPitch = clamp(pitchDelta / elapsed, -2.0, 2.0);
  });

  const stopDrag = () => { dragging = false; };
  viewport.addEventListener('pointerup', stopDrag);
  viewport.addEventListener('pointercancel', stopDrag);
  viewport.addEventListener('wheel', (e) => {
    if (isEmbed) return;
    e.preventDefault();
    targetZoom = clamp(targetZoom * (e.deltaY > 0 ? 0.92 : 1.08), 0.62, 1.7);
  }, { passive: false });

  document.getElementById('autoBtn').addEventListener('click', () => {
    auto = !auto;
    if (auto) { velocityYaw = 0; velocityPitch = 0; }
    updateAuto();
  });
  document.getElementById('resetBtn').addEventListener('click', () => {
    targetYaw = -0.055;
    targetPitch = 0.015;
    targetZoom = 1;
    velocityYaw = 0;
    velocityPitch = 0;
    flip = 1;
    document.getElementById('flipBtn').classList.remove('primary');
  });
  document.getElementById('flipBtn').addEventListener('click', () => {
    flip *= -1;
    document.getElementById('flipBtn').classList.toggle('primary', flip < 0);
  });
  document.getElementById('lightBtn').addEventListener('click', () => {
    dynamicLight = !dynamicLight;
    updateLight();
  });
  const glyphBtn = document.getElementById('glyphBtn');
  if (glyphBtn) glyphBtn.addEventListener('click', () => {
    glyphFlow = !glyphFlow;
    updateGlyphFlow();
  });
  const energyBtn = document.getElementById('energyBtn');
  if (energyBtn) energyBtn.addEventListener('click', () => {
    energyFx = !energyFx;
    updateEnergyFx();
  });

  document.getElementById('themeBtn').addEventListener('click', () => {
    lightMode = !lightMode;
    updateTheme();
  });
  document.getElementById('exportPngBtn').addEventListener('click', exportPng);
  document.getElementById('recordBtn').addEventListener('click', toggleWebmRecording);

  document.querySelectorAll('.swatch').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.swatch').forEach((item) => item.classList.remove('selected'));
      button.classList.add('selected');
      palette = button.dataset.palette;
    });
  });

  const densityInput = document.getElementById('density');
  densityInput.value = String(density);
  document.getElementById('densityValue').textContent = String(density);
  densityInput.addEventListener('input', (e) => {
    density = Number(e.target.value);
    document.getElementById('densityValue').textContent = density;
    if (img.complete && img.naturalWidth) buildPoints();
  });

  document.getElementById('speed').addEventListener('input', (e) => {
    speed = Number(e.target.value);
    document.getElementById('speedValue').textContent = speed;
  });
  document.getElementById('depth').addEventListener('input', (e) => {
    depthFactor = Number(e.target.value) / 100;
    document.getElementById('depthValue').textContent = `${e.target.value}%`;
  });
  document.getElementById('contrast').addEventListener('input', (e) => {
    contrast = Number(e.target.value);
    document.getElementById('contrastValue').textContent = `${e.target.value}%`;
  });

  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      auto = !auto;
      updateAuto();
    }
    if (e.key === 'r' || e.key === 'R') document.getElementById('resetBtn').click();
  });

  updateAuto();
  updateLight();
  updateGlyphFlow();
  updateEnergyFx();
  updateTheme();
})();
