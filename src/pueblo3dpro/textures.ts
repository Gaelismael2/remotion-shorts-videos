import * as THREE from 'three';

const createCanvas = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }
  return [canvas, ctx];
};

const toTexture = (canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1): THREE.CanvasTexture => {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
};

export interface VillageTextures {
  cobblestone: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  stuccoWarm: THREE.CanvasTexture;
  stuccoPeach: THREE.CanvasTexture;
  stuccoCream: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  notebookPage: THREE.CanvasTexture;
  awning: THREE.CanvasTexture;
}

export const createVillageTextures = (): VillageTextures => {
  // 1. Cobblestone texture
  const [cobCanvas, cobCtx] = createCanvas(256, 256);
  cobCtx.fillStyle = '#6B7280';
  cobCtx.fillRect(0, 0, 256, 256);
  const stoneColors = ['#9CA3AF', '#A8A29E', '#B4AFA8', '#8D95A0', '#C4BEB5'];
  for (let row = 0; row < 8; row++) {
    const offset = (row % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const idx = (row * 7 + col * 13 + 99) % stoneColors.length;
      cobCtx.fillStyle = stoneColors[Math.abs(idx)];
      const x = col * 32 + offset + 2;
      const y = row * 32 + 2;
      cobCtx.beginPath();
      cobCtx.roundRect(x, y, 28, 28, 6);
      cobCtx.fill();
      cobCtx.fillStyle = 'rgba(255,255,255,0.12)';
      cobCtx.fillRect(x + 3, y + 3, 20, 4);
    }
  }

  // 2. Warm Wood Plank texture
  const [woodCanvas, woodCtx] = createCanvas(256, 256);
  woodCtx.fillStyle = '#9A5B2C';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 6; p++) {
    const y = p * 43;
    woodCtx.fillStyle = p % 2 === 0 ? '#A46331' : '#8F5227';
    woodCtx.fillRect(0, y, 256, 41);
    woodCtx.fillStyle = '#5C3114';
    woodCtx.fillRect(0, y + 41, 256, 2);
    for (let g = 0; g < 18; g++) {
      woodCtx.fillStyle = 'rgba(60, 28, 10, 0.14)';
      woodCtx.fillRect((g * 37 + p * 19) % 256, y + ((g * 7) % 36), 48, 2);
    }
  }

  // 3. Stucco Wall helper (organic speckled plaster without linear stripes)
  const makeStucco = (base: string, tint: string): THREE.CanvasTexture => {
    const [c, ctx] = createCanvas(128, 128);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 360; i++) {
      const h1 = Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1;
      const h2 = Math.abs(Math.sin(i * 93.9898 + 19.133) * 28461.1234) % 1;
      const x = h1 * 128;
      const y = h2 * 128;
      const r = 1.5 + (i % 4);
      ctx.fillStyle = i % 2 === 0 ? tint : 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    return toTexture(c, 2, 2);
  };

  // 4. Painterly Grass texture
  const [gCanvas, gCtx] = createCanvas(256, 256);
  gCtx.fillStyle = '#4E9F58';
  gCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = (i * 67) % 256;
    const y = (i * 113) % 256;
    gCtx.fillStyle = i % 3 === 0 ? '#5CB866' : i % 3 === 1 ? '#3F8849' : '#6CC974';
    gCtx.fillRect(x, y, 4, 10);
  }

  // 5. Handwritten Notebook Page with crossed-out words in red ink!
  const [nCanvas, nCtx] = createCanvas(256, 320);
  nCtx.fillStyle = '#F7EFE1';
  nCtx.fillRect(0, 0, 256, 320);
  // Ruled lines
  nCtx.strokeStyle = 'rgba(100, 116, 139, 0.35)';
  nCtx.lineWidth = 2;
  for (let y = 44; y < 300; y += 34) {
    nCtx.beginPath();
    nCtx.moveTo(22, y);
    nCtx.lineTo(234, y);
    nCtx.stroke();
  }
  // Margin line
  nCtx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
  nCtx.beginPath();
  nCtx.moveTo(34, 0);
  nCtx.lineTo(34, 320);
  nCtx.stroke();
  // Crossed-out words
  nCtx.fillStyle = '#1E293B';
  nCtx.font = 'bold 28px sans-serif';
  const words = ['HOLA', 'GRACIAS', 'NOMBRE', 'PAN', 'NOCHE', 'FRÍO'];
  words.forEach((w, idx) => {
    const wy = 72 + idx * 34;
    nCtx.fillText(w, 46, wy);
    nCtx.strokeStyle = '#EF4444';
    nCtx.lineWidth = 5;
    nCtx.beginPath();
    nCtx.moveTo(40, wy - 9);
    nCtx.lineTo(210, wy - 12);
    nCtx.stroke();
  });

  // 6. Red-and-white striped fabric awning
  const [aCanvas, aCtx] = createCanvas(256, 128);
  for (let i = 0; i < 8; i++) {
    aCtx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FAF5EB';
    aCtx.fillRect(i * 32, 0, 32, 128);
  }
  aCtx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let y = 0; y < 128; y += 4) {
    aCtx.fillRect(0, y, 256, 1);
  }

  return {
    cobblestone: toTexture(cobCanvas, 12, 3),
    wood: toTexture(woodCanvas, 2, 2),
    stuccoWarm: makeStucco('#F2D5A7', 'rgba(180, 120, 60, 0.14)'),
    stuccoPeach: makeStucco('#EFA99A', 'rgba(180, 80, 60, 0.14)'),
    stuccoCream: makeStucco('#F5EFE4', 'rgba(148, 130, 110, 0.12)'),
    grass: toTexture(gCanvas, 18, 18),
    notebookPage: toTexture(nCanvas, 1, 1),
    awning: toTexture(aCanvas, 1, 1),
  };
};
