import * as THREE from 'three';

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function createOctagonMatTextures() {
  const size = 1024;
  const colorCanvas = createCanvas(size, size);
  const ctx = colorCanvas.getContext('2d');
  const bumpCanvas = createCanvas(size, size);
  const bctx = bumpCanvas.getContext('2d');

  // Outer arena border dark slate
  ctx.fillStyle = '#0e1420';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  const drawOctagon = (radius, fillStyle, strokeStyle = null, lineWidth = 4) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI / 8) + (i * Math.PI) / 4;
      const x = cx + Math.cos(a) * radius;
      const y = cy + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
    if (strokeStyle) {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  };

  // Outer red warning zone
  drawOctagon(size * 0.46, '#b92132', '#ffffff', 5);
  // Inner blue combat zone
  drawOctagon(size * 0.365, '#19499c', '#ffffff', 4);

  // Subtle EVA foam puzzle-mat grid seams
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.lineWidth = 2;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);
  bctx.strokeStyle = '#303030';
  bctx.lineWidth = 3;

  const step = size / 16;
  for (let i = 0; i <= 16; i++) {
    const p = i * step;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    bctx.beginPath();
    bctx.moveTo(p, 0);
    bctx.lineTo(p, size);
    bctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, p);
    bctx.lineTo(size, p);
    bctx.stroke();
  }

  // Subtle micro-grain on mat
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const v = 115 + Math.floor(Math.random() * 35);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(x, y, 2, 2);
  }

  // Center championship emblem ring & starting marks (Chung Blue left, Hong Red right)
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.088, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#ffb800';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.091, 0, Math.PI * 2);
  ctx.stroke();

  // Blue & Red starting tape lines
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(cx - size * 0.145 - 8, cy - 38, 14, 76);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(cx + size * 0.145 - 6, cy - 38, 14, 76);
  ctx.restore();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  // Stamp main federation logo onto the center of the 3D octagon mat
  const logoImg = new Image();
  logoImg.onload = () => {
    const r = size * 0.084;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#ffb800';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    map.needsUpdate = true;
  };
  logoImg.src = './logo_ptf.png';

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

export function createDobokTexture() {
  const size = 256;
  const c = createCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f3f5fa';
  ctx.fillRect(0, 0, size, size);

  // Subtle ribbed martial-arts diamond/twill weave
  ctx.strokeStyle = 'rgba(180, 192, 215, 0.35)';
  ctx.lineWidth = 1;
  for (let y = 0; y < size; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = -size; x < size * 2; x += 8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + size, size);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHoguTexture(corner) {
  const c = createCanvas(256, 256);
  const ctx = c.getContext('2d');
  const base = corner === 'blue' ? '#1249d6' : '#d61c34';
  const dark = corner === 'blue' ? '#0b329a' : '#961022';

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, base);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Quilted ribbed protector segments
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 3;
  for (let y = 24; y < 240; y += 34) {
    ctx.beginPath();
    ctx.moveTo(12, y);
    ctx.lineTo(244, y);
    ctx.stroke();
  }

  // White electronic sensor target zones
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128, 128, 18, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBackBannerTexture(name, countryCode, corner) {
  const c = createCanvas(256, 128);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f2f4f9';
  ctx.fillRect(0, 0, 256, 128);

  // Corner accent bar
  ctx.fillStyle = corner === 'blue' ? '#1565ff' : '#ff2e43';
  ctx.fillRect(8, 10, 240, 14);

  // Country code badge
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(18, 34, 72, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((countryCode || 'KOR').slice(0, 3).toUpperCase(), 54, 51);

  // Athlete surname
  ctx.fillStyle = '#0b1120';
  ctx.font = '900 28px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText((name || 'FIGHTER').slice(0, 10).toUpperCase(), 100, 52);

  // Bottom sponsor-free championship stripe
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(18, 84, 220, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
