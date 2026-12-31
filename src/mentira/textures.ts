import * as THREE from 'three';
import { rnd } from './timing';

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
const cache = new Map<string, THREE.CanvasTexture>();

export const canvasTex = (key: string, w: number, h: number, draw: Draw, rep: [number, number] = [1, 1]) => {
  const k = `${key}|${rep}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(k, t);
  return t;
};

const speckle = (c: CanvasRenderingContext2D, w: number, h: number, n: number, a: number) => {
  for (let i = 0; i < n; i++) {
    c.fillStyle = rnd(i) > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    c.fillRect(rnd(i + 0.3) * w, rnd(i + 0.7) * h, 2, 2);
  }
};

export const knit = (rep: [number, number] = [5, 4]) => canvasTex('knit', 128, 128, (c, w, h) => {
  c.fillStyle = '#d6d6d6'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x * 16 + 2, y * 16 + 2); c.lineTo(x * 16 + 8, y * 16 + 11); c.lineTo(x * 16 + 14, y * 16 + 2); c.stroke();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x * 16 + 15, y * 16, 2, 16);
  }
}, rep);
export const cloth = (rep: [number, number] = [4, 4]) => canvasTex('cloth', 128, 128, (c, w, h) => {
  c.fillStyle = '#f0f0f0'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 64; i++) { c.fillStyle = 'rgba(0,0,0,.05)'; c.fillRect(i * 2, 0, 1, h); c.fillRect(0, i * 2, w, 1); }
}, rep);
export const gown = (rep: [number, number] = [4, 4]) => canvasTex('gown', 128, 128, (c, w, h) => {
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fa9c4';
  for (const [x, y] of [[32, 32], [96, 96]]) { c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x + 9, y); c.lineTo(x, y + 9); c.lineTo(x - 9, y); c.fill(); }
}, rep);
export const wood = (tone: string, rep: [number, number] = [1, 1]) => canvasTex(`wood${tone}`, 512, 512, (c, w, h) => {
  c.fillStyle = tone; c.fillRect(0, 0, w, h);
  for (let p = 0; p < 5; p++) {
    const y = p * (h / 5);
    c.fillStyle = `rgba(${rnd(p) > 0.5 ? '255,220,170' : '20,5,0'},${0.05 + rnd(p + 9) * 0.1})`; c.fillRect(0, y, w, h / 5);
    for (let g = 0; g < 16; g++) {
      c.strokeStyle = `rgba(30,12,0,${0.05 + rnd(p * 20 + g) * 0.14})`; c.lineWidth = 1 + rnd(g) * 2; c.beginPath();
      const gy = y + rnd(p * 31 + g) * (h / 5);
      c.moveTo(0, gy); c.bezierCurveTo(w * 0.3, gy + 8 * (rnd(g + p) - 0.5), w * 0.6, gy - 8 * (rnd(g * 2 + p) - 0.5), w, gy); c.stroke();
    }
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, y, w, 3); c.fillRect(rnd(p + 4) * w, y, 3, h / 5);
  }
}, rep);
export const plaster = (tone: string, rep: [number, number] = [2, 2]) => canvasTex(`pl${tone}`, 256, 256, (c, w, h) => {
  c.fillStyle = tone; c.fillRect(0, 0, w, h); speckle(c, w, h, 2600, 0.035);
}, rep);
export const wallpaper = (a: string, b: string, rep: [number, number] = [4, 3]) => canvasTex(`wp${a}${b}`, 256, 256, (c, w, h) => {
  c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b;
  c.fillRect(0, 0, 36, h); c.fillRect(128, 0, 36, h);
  for (const [x, y] of [[82, 64], [210, 192]]) for (let k = 0; k < 6; k++) {
    c.save(); c.translate(x, y); c.rotate((k * Math.PI) / 3); c.beginPath(); c.ellipse(0, 15, 6, 14, 0, 0, 7); c.fill(); c.restore();
  }
  speckle(c, w, h, 900, 0.03);
}, rep);
export const tiles = (tone: string, grout: string, n = 4, rep: [number, number] = [2, 2]) => canvasTex(`ti${tone}${grout}${n}`, 512, 512, (c, w, h) => {
  c.fillStyle = grout; c.fillRect(0, 0, w, h); const s = w / n;
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * s, y = Math.floor(i / n) * s;
    c.fillStyle = tone; c.fillRect(x + 3, y + 3, s - 6, s - 6);
    c.fillStyle = `rgba(0,0,0,${rnd(i) * 0.07})`; c.fillRect(x + 3, y + 3, s - 6, s - 6);
    c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x + 5, y + 5, s - 10, 4);
  }
}, rep);
export const brick = (rep: [number, number] = [2, 2]) => canvasTex('brick', 512, 512, (c, w, h) => {
  c.fillStyle = '#c9ad92'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 12; y++) for (let x = -1; x < 6; x++) {
    c.fillStyle = `hsl(${14 + rnd(y * 9 + x) * 10},${38 + rnd(x + y * 3) * 12}%,${44 + rnd(y * 5 + x * 7) * 12}%)`;
    c.fillRect(x * 86 + (y % 2) * 43 + 3, y * 42.7 + 3, 80, 36);
  }
}, rep);

/** Texto luminoso (la mentira que flota). */
export const glowText = (lines: string[], color: string, glow: string) =>
  canvasTex(`glow${lines.join('/')}${color}`, 1536, 330 * lines.length + 260, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = 270; c.font = `900 ${size}px MontserratX`;
    const wide = Math.max(...lines.map((l) => c.measureText(l).width));
    size = Math.min(size, (size * (w - 240)) / wide); c.font = `900 ${size}px MontserratX`;
    lines.forEach((l, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.12;
      c.shadowColor = glow;
      for (const b of [95, 50, 22]) { c.shadowBlur = b; c.fillStyle = color; c.fillText(l, w / 2, y); }
      c.shadowColor = 'transparent'; c.shadowBlur = 0; c.lineJoin = 'round'; c.lineWidth = 30; c.strokeStyle = glow === '#ff0a12' ? '#4a0004' : '#5a2c00'; c.strokeText(l, w / 2, y);
      c.fillStyle = color; c.fillText(l, w / 2, y);
    });
  });

export const halo = () => canvasTex('halo', 256, 256, (c, w, h) => {
  const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
});

export const eye = (iris: string) => canvasTex(`eye${iris}`, 1024, 512, (c, w, h) => {
  c.fillStyle = '#fbf8f3'; c.fillRect(0, 0, w, h);
  const x = w / 4, y = h / 2, R = 88;
  const g = c.createRadialGradient(x, y + 26, 8, x, y, R); g.addColorStop(0, '#e9b878'); g.addColorStop(0.45, iris); g.addColorStop(1, '#1a0d07');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
  c.fillStyle = '#070404'; c.beginPath(); c.arc(x, y, R * 0.5, 0, 7); c.fill();
});

/** reveal=false: la parte del fallecimiento aun no se lee (no arruina el giro) */
export const contract = (reveal = true) => canvasTex(`contract${reveal}`, 1024, 1400, (c, w, h) => {
  c.fillStyle = '#f4eedd'; c.fillRect(0, 0, w, h); speckle(c, w, h, 3000, 0.02);
  c.fillStyle = '#23364d'; c.fillRect(0, 0, w, 24);
  c.font = '900 44px MontserratX'; c.fillText('HOSPITAL SAN GABRIEL', 80, 112);
  c.font = '700 30px CourierX'; c.fillStyle = '#4b4b4b'; c.fillText('Contrato privado No. 0714-M', 80, 164);
  c.fillRect(80, 190, w - 160, 3);
  c.fillStyle = '#16161a'; c.font = '900 92px MontserratX'; c.fillText('CLONACIÓN', 80, 330); c.fillText('DE MEMORIA', 80, 430);
  c.font = '700 32px CourierX'; c.fillStyle = '#3a3a3a';
  ['Paciente: MATEO R.', 'Fecha del accidente: 14 OCT 2026', 'Autoriza: la madre del paciente'].forEach((l, i) => c.fillText(l, 80, 530 + i * 48));
  c.fillStyle = 'rgba(30,30,30,.28)'; for (let i = 0; i < 6; i++) c.fillRect(80, 690 + i * 34, (w - 160) * (0.7 + rnd(i) * 0.3), 11);
  if (!reveal) { for (let i = 6; i < 18; i++) c.fillRect(80, 690 + i * 34, (w - 160) * (0.7 + rnd(i) * 0.3), 11); return; }
  c.fillStyle = '#4b4b4b'; c.font = '700 34px CourierX'; c.fillText('Estado del paciente original:', 80, 968);
  c.fillStyle = '#b01420'; c.font = '900 92px MontserratX'; c.fillText('FALLECIDO', 80, 1080); c.fillText('EN TRASLADO', 80, 1180);
  c.strokeStyle = '#23364d'; c.lineWidth = 4; c.beginPath(); c.moveTo(560, 1300); c.bezierCurveTo(620, 1220, 640, 1360, 700, 1280); c.bezierCurveTo(740, 1230, 760, 1330, 880, 1270); c.stroke();
});
export const folder = () => canvasTex('folder', 1024, 1400, (c, w, h) => {
  c.fillStyle = '#d2a45f'; c.fillRect(0, 0, w, h); speckle(c, w, h, 6000, 0.03);
  c.strokeStyle = 'rgba(80,45,10,.35)'; c.lineWidth = 6; c.strokeRect(40, 40, w - 80, h - 80);
  c.fillStyle = '#f6efdf'; c.fillRect(150, 190, w - 300, 270); c.textAlign = 'center';
  c.fillStyle = '#23364d'; c.font = '900 52px MontserratX'; c.fillText('HOSPITAL', w / 2, 280); c.fillText('SAN GABRIEL', w / 2, 345);
  c.font = '700 38px CourierX'; c.fillStyle = '#444'; c.fillText('Paciente: MATEO R.', w / 2, 420);
  c.save(); c.translate(w / 2, 1010); c.rotate(-0.16); c.strokeStyle = c.fillStyle = 'rgba(176,20,32,.88)'; c.lineWidth = 12; c.strokeRect(-350, -85, 700, 170);
  c.font = '900 88px MontserratX'; c.fillText('PRIVADO', 0, 33); c.restore();
});
export const calendar = () => canvasTex('calendar', 1024, 1400, (c, w, h) => {
  c.fillStyle = '#f7f2e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#a81f2b'; c.fillRect(0, 0, w, 430);
  c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '900 80px MontserratX'; c.fillText('OCTUBRE', w / 2, 125); c.font = '900 250px MontserratX'; c.fillText('2030', w / 2, 360);
  c.fillStyle = '#777'; c.font = '800 44px MontserratX'; ['D', 'L', 'M', 'M', 'J', 'V', 'S'].forEach((d, i) => c.fillText(d, 122 + i * 130, 510));
  c.fillStyle = '#222'; c.font = '800 58px MontserratX';
  for (let d = 1; d <= 31; d++) { const k = d + 1; c.fillText(String(d), 122 + (k % 7) * 130, 610 + Math.floor(k / 7) * 118); }
  // 14 de octubre de 2030 cae en lunes
  c.strokeStyle = c.fillStyle = '#d01022'; c.lineWidth = 11; c.beginPath(); c.ellipse(252, 826, 62, 56, -0.2, 0.2, 6.6); c.stroke();
  c.save(); c.translate(w / 2, 1285); c.rotate(-0.04); c.font = 'italic 900 68px MontserratX'; c.fillText('4 años del accidente', 0, 0); c.restore();
});
export const bracelet = (n: number) => canvasTex(`br${n}`, 2048, 160, (c, w, h) => {
  c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c5d7e4'; c.fillRect(0, 0, w, 12); c.fillRect(0, h - 12, w, 12);
  c.font = '900 92px MontserratX'; c.textBaseline = 'middle';
  for (let i = 0; i < 4; i++) { c.fillStyle = '#17202b'; c.fillText('MATEO', i * 512 + 18, 84); c.fillStyle = '#c01424'; c.fillText(`0${n}`, i * 512 + 372, 84); }
});
export const tattoo = () => canvasTex('tattoo', 512, 320, (c, w, h) => {
  c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 300px CourierX';
  c.shadowColor = 'rgba(150,20,20,.55)'; c.shadowBlur = 26; c.fillStyle = '#10131c'; c.fillText('07', w / 2, h / 2 + 20);
});
