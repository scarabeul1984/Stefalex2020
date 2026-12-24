import * as THREE from '../vendor/three.module.js';

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function toTexture(c, repeatX = 1, repeatY = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}
let seed = 7;
function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

function drawPlank(ctx, cx, cy, w, h, angle, base) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const grad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  grad.addColorStop(0, shade(base, -16));
  grad.addColorStop(0.35, shade(base, 10));
  grad.addColorStop(0.65, base);
  grad.addColorStop(1, shade(base, -12));
  ctx.fillStyle = grad;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.save();
  ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  for (let i = 0; i < 16; i++) {
    const y = -h / 2 + (i / 15) * h + (rnd() - 0.5) * 5;
    ctx.strokeStyle = `rgba(52,30,15,${0.05 + rnd() * 0.13})`;
    ctx.lineWidth = 0.8 + rnd() * 1.7;
    ctx.beginPath();
    ctx.moveTo(-w / 2, y);
    for (let x = -w / 2; x <= w / 2; x += w / 6) {
      ctx.lineTo(x, y + Math.sin(x * 0.018 + i * 1.7) * 2.4 + (rnd() - 0.5) * 2);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    if (rnd() > 0.45) continue;
    const kx = (rnd() - 0.5) * w * 0.75, ky = (rnd() - 0.5) * h * 0.55;
    const rg = ctx.createRadialGradient(kx, ky, 1, kx, ky, 13);
    rg.addColorStop(0, 'rgba(45,25,12,.75)');
    rg.addColorStop(0.45, 'rgba(90,55,28,.35)');
    rg.addColorStop(1, 'rgba(90,55,28,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(kx, ky, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,238,205,.16)';
  ctx.fillRect(-w / 2, -h / 2, w, 3);
  ctx.fillStyle = 'rgba(30,17,9,.22)';
  ctx.fillRect(-w / 2, h / 2 - 4, w, 4);
  ctx.restore();
  ctx.strokeStyle = 'rgba(32,19,10,.78)';
  ctx.lineWidth = 3;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

export const WOODS = [
  { id: 'stejar', name: 'Stejar natural', base: '#b98a58' },
  { id: 'fumuriu', name: 'Stejar fumuriu', base: '#77563c' },
  { id: 'nuc', name: 'Nuc american', base: '#68452f' },
  { id: 'nordic', name: 'Alb nordic', base: '#d9c7a9' },
  { id: 'cires', name: 'Cireș cald', base: '#9a5a3c' }
];
export const PATTERNS = [
  { id: 'drept', name: 'Montaj drept' },
  { id: 'herringbone', name: 'Herringbone' },
  { id: 'chevron', name: 'Chevron' },
  { id: 'mozaic', name: 'Mozaic' },
  { id: 'versailles', name: 'Versailles' }
];

const woodCache = new Map();
export function woodTexture(base, pattern = 'drept', size = 1024) {
  const cacheKey = `${base}|${pattern}|${size}`;
  if (woodCache.has(cacheKey)) return toTexture(woodCache.get(cacheKey));
  seed = 12345;
  const [c, ctx] = canvas(size, size);
  ctx.fillStyle = shade(base, -42);
  ctx.fillRect(0, 0, size, size);
  const tones = [base, shade(base, 15), shade(base, -14), shade(base, 26), shade(base, 6)];
  let k = 0;
  const tone = () => tones[(k++) % tones.length];
  if (pattern === 'herringbone') {
    const L = 300, W = 100;
    const dx = L / Math.SQRT2, dy = (2 * W) / Math.SQRT2, off = W / Math.SQRT2;
    for (let i = -2; i < 8; i++) {
      for (let j = -2; j < 12; j++) {
        drawPlank(ctx, i * dx, j * dy + (Math.abs(i) % 2 ? off : 0), L, W, i % 2 === 0 ? Math.PI / 4 : -Math.PI / 4, tone());
      }
    }
  } else if (pattern === 'chevron') {
    const w = 256, h = 92;
    for (let y = -h; y < size + h; y += h) {
      for (let x = -w; x < size + w; x += w) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x, y + h); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w, y + h + 46); ctx.lineTo(x + w / 2, y + 46); ctx.lineTo(x, y + h + 46);
        ctx.closePath(); ctx.clip();
        drawPlank(ctx, x + w / 2, y + h / 2 + 20, w * 1.25, h + 50, 0, tone());
        ctx.restore();
        ctx.strokeStyle = 'rgba(32,19,10,.8)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + h); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w, y + h);
        ctx.lineTo(x + w, y + h + 46); ctx.lineTo(x + w / 2, y + 46); ctx.lineTo(x, y + h + 46);
        ctx.closePath(); ctx.stroke();
      }
    }
  } else if (pattern === 'mozaic') {
    const cell = 170;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        ctx.fillStyle = shade(base, -35);
        ctx.fillRect(x, y, cell, cell);
        for (let j = 0; j < 5; j++) {
          drawPlank(ctx, x + cell / 2, y + 18 + j * 34, cell - 14, 31, 0, tone());
        }
      }
    }
  } else if (pattern === 'versailles') {
    const cell = 341;
    for (let y = 0; y < size; y += cell) {
      for (let x = 0; x < size; x += cell) {
        drawPlank(ctx, x + cell / 2, y + cell / 2, cell, cell, 0, tone());
        ctx.strokeStyle = shade(base, -48); ctx.lineWidth = 20;
        ctx.strokeRect(x + 38, y + 38, cell - 76, cell - 76);
        ctx.save();
        ctx.translate(x + cell / 2, y + cell / 2); ctx.rotate(Math.PI / 4);
        drawPlank(ctx, 0, 0, cell * 0.58, cell * 0.58, 0, tone());
        ctx.restore();
        ctx.save();
        ctx.translate(x + cell / 2, y + cell / 2); ctx.rotate(Math.PI / 4);
        drawPlank(ctx, 0, 0, cell * 0.3, cell * 0.3, 0, shade(base, 30));
        ctx.restore();
      }
    }
  } else {
    const h = 128, w = 512;
    for (let y = 0; y < size; y += h) {
      const offset = ((y / h) % 2) * -256;
      for (let x = offset; x < size; x += w) {
        drawPlank(ctx, x + w / 2, y + h / 2, w, h, 0, tone());
      }
    }
  }
  // subtle sheen variation
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(255,240,210,${rnd() * 0.045})`;
    ctx.fillRect(rnd() * size, rnd() * size, 2 + rnd() * 22, 1.4);
  }
  woodCache.set(cacheKey, c);
  return toTexture(c);
}

const wallCache = new Map();
export function wallTexture(base = '#e8dcc6', accent = '#d8c6a8') {
  const cacheKey = `${base}|${accent}`;
  if (wallCache.has(cacheKey)) return toTexture(wallCache.get(cacheKey));
  seed = 999;
  const [c, ctx] = canvas(512, 512);
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, shade(base, 12));
  grad.addColorStop(1, shade(base, -14));
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = 'rgba(120,90,55,.07)';
    ctx.fillRect(x, 0, 28, 512);
    ctx.fillStyle = 'rgba(255,252,240,.12)';
    ctx.fillRect(x + 30, 0, 3, 512);
  }
  for (let i = 0; i < 5200; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,.055)' : 'rgba(90,65,40,.055)';
    ctx.fillRect(rnd() * 512, rnd() * 512, 1.6, 1.6);
  }
  ctx.fillStyle = accent; ctx.globalAlpha = 0.16;
  ctx.fillRect(0, 430, 512, 82); ctx.globalAlpha = 1;
  wallCache.set(cacheKey, c);
  return toTexture(c);
}

export function marbleTexture() {
  seed = 4242;
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = '#e9e2d5'; ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 34; i++) {
    ctx.strokeStyle = `rgba(130,118,100,${0.12 + rnd() * 0.28})`;
    ctx.lineWidth = 0.7 + rnd() * 2.4;
    ctx.beginPath();
    let x = rnd() * 512, y = -20;
    ctx.moveTo(x, y);
    while (y < 540) { x += (rnd() - 0.5) * 70; y += 38 + rnd() * 55; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  return toTexture(c);
}

export function rugTexture(base = '#7c3f35', accent = '#c99a5b') {
  const [c, ctx] = canvas(512, 512);
  ctx.fillStyle = base; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = accent; ctx.lineWidth = 10; ctx.strokeRect(28, 28, 456, 456);
  ctx.lineWidth = 3; ctx.strokeRect(58, 58, 396, 396);
  ctx.save(); ctx.translate(256, 256);
  for (let r = 0; r < 4; r++) {
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = r % 2 ? accent : shade(base, 34);
    ctx.lineWidth = 5;
    ctx.strokeRect(-128 + r * 24, -128 + r * 24, 256 - r * 48, 256 - r * 48);
  }
  ctx.restore();
  seed = 31337;
  for (let i = 0; i < 7000; i++) {
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,240,210,.06)' : 'rgba(0,0,0,.07)';
    ctx.fillRect(rnd() * 512, rnd() * 512, 2, 2);
  }
  return toTexture(c);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = String(text).split(/\s+/);
  let line = '', lines = 0;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y); y += lineHeight; lines++;
      if (lines >= maxLines) return y;
      line = word;
    } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineHeight;
}

export function posterTexture({ title, subtitle = '', body = '', base = '#8a5a33', pattern = 'herringbone', dark = false }, photoImg = null) {
  const [c, ctx] = canvas(640, 840);
  const bg = ctx.createLinearGradient(0, 0, 0, 840);
  if (dark) { bg.addColorStop(0, '#2b1c11'); bg.addColorStop(1, '#17100b'); }
  else { bg.addColorStop(0, '#fffaf1'); bg.addColorStop(1, '#ead9bd'); }
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 640, 840);
  // wood sample band
  ctx.save();
  ctx.beginPath(); ctx.rect(42, 42, 556, 300); ctx.clip();
  if (photoImg) {
    const scale = Math.max(556 / photoImg.width, 300 / photoImg.height);
    const dw = photoImg.width * scale, dh = photoImg.height * scale;
    ctx.drawImage(photoImg, 42 + (556 - dw) / 2, 42 + (300 - dh) / 2, dw, dh);
  } else {
    const sample = woodTexture(base, pattern, 384).image;
    ctx.drawImage(sample, 42, 42, 556, 300);
  }
  const sheen = ctx.createLinearGradient(42, 42, 598, 342);
  sheen.addColorStop(0, 'rgba(255,255,255,.34)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(42, 42, 556, 300);
  ctx.restore();
  ctx.strokeStyle = dark ? '#c99a5b' : '#8a5a33'; ctx.lineWidth = 5;
  ctx.strokeRect(42, 42, 556, 300);
  ctx.fillStyle = dark ? '#e7c489' : '#8a5a33';
  ctx.font = '800 25px Arial'; ctx.textAlign = 'left';
  ctx.fillText(subtitle.toUpperCase(), 48, 398);
  ctx.fillStyle = dark ? '#fff3d9' : '#211711';
  ctx.font = '54px Georgia';
  let y = wrapText(ctx, title, 48, 462, 544, 60, 3);
  ctx.fillStyle = dark ? '#e8d7ba' : '#4a382a';
  ctx.font = '29px Arial';
  wrapText(ctx, body, 48, y + 18, 544, 40, 6);
  ctx.fillStyle = dark ? '#c99a5b' : '#8a5a33';
  ctx.fillRect(48, 782, 120, 6);
  ctx.font = '700 22px Arial';
  ctx.fillText('Vasile Doncila · Casa Parchetului', 48, 818);
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function signTexture(text, sub = '') {
  const [c, ctx] = canvas(768, 220);
  const grad = ctx.createLinearGradient(0, 0, 0, 220);
  grad.addColorStop(0, '#2b1c11'); grad.addColorStop(1, '#17100b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 768, 220);
  ctx.strokeStyle = '#c99a5b'; ctx.lineWidth = 6; ctx.strokeRect(14, 14, 740, 192);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d9'; ctx.font = '58px Georgia';
  ctx.fillText(text, 384, sub ? 102 : 132);
  if (sub) {
    ctx.fillStyle = '#e7c489'; ctx.font = '800 27px Arial';
    ctx.fillText(sub.toUpperCase(), 384, 158);
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function doorTexture() {
  seed = 777;
  const [c, ctx] = canvas(512, 1024);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#5d3a1f'); grad.addColorStop(0.45, '#96653a'); grad.addColorStop(1, '#4b2e1b');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * 512;
    ctx.strokeStyle = `rgba(35,20,10,${0.08 + rnd() * 0.16})`;
    ctx.lineWidth = 1 + rnd() * 2.5;
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 14, 300, x - 14, 700, x + 8, 1024); ctx.stroke();
  }
  // panels
  const panel = (x, y, w, h) => {
    ctx.strokeStyle = 'rgba(35,20,10,.72)'; ctx.lineWidth = 10; ctx.strokeRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,226,178,.34)'; ctx.lineWidth = 4; ctx.strokeRect(x + 13, y + 13, w - 26, h - 26);
    ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fillRect(x + 18, y + 18, w - 36, h - 36);
  };
  panel(62, 58, 388, 330);
  panel(62, 438, 388, 210);
  panel(62, 698, 388, 268);
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
