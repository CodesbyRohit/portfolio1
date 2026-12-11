import { CanvasTexture, NoColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';

export function seededRng(seed = 1847) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function makeCanvas(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  return canvas;
}

function toTexture(canvas, { repeat = [1, 1], srgb = true, clamp = false } = {}) {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = srgb ? SRGBColorSpace : NoColorSpace;
  if (!clamp) {
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
  }
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createGrassTextures() {
  const rng = seededRng(101);
  const color = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#7ea659';
    ctx.fillRect(0, 0, w, h);
    const tones = ['#8db763', '#6e944d', '#98bf6c', '#5e8344', '#a5c774'];
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = tones[Math.floor(rng() * tones.length)];
      ctx.globalAlpha = 0.22 + rng() * 0.28;
      const x = rng() * w;
      const y = rng() * h;
      const rx = 4 + rng() * 14;
      const ry = 2 + rng() * 7;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rng() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 900; i++) {
      ctx.strokeStyle = rng() > 0.5 ? '#9fc96e' : '#577a42';
      ctx.lineWidth = 1.2;
      const x = rng() * w;
      const y = rng() * h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 6, y - 5 - rng() * 7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });

  const bump = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const shade = Math.floor(95 + rng() * 85);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.globalAlpha = 0.28;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 2 + rng() * 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });

  return {
    map: toTexture(color, { repeat: [12, 12] }),
    bumpMap: toTexture(bump, { repeat: [12, 12], srgb: false }),
  };
}

function createCobbleTextures() {
  const rng = seededRng(202);
  const tones = ['#cbb48e', '#d6c3a1', '#b79f7b', '#c4aa84', '#b9a68a', '#d1ba94'];
  const stones = [];
  const rows = 8;
  const cols = 8;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const offset = r % 2 ? 0.5 : 0;
      stones.push({
        x: ((c + offset + (rng() - 0.5) * 0.2) / cols) * 512,
        y: ((r + 0.5 + (rng() - 0.5) * 0.16) / rows) * 512,
        rx: 23 + rng() * 7,
        ry: 19 + rng() * 7,
        rot: (rng() - 0.5) * 0.45,
        tone: tones[Math.floor(rng() * tones.length)],
      });
    }
  }

  const drawStones = (ctx, isBump) => {
    ctx.fillStyle = isBump ? '#2e2e2e' : '#656c50';
    ctx.fillRect(0, 0, 512, 512);
    for (const st of stones) {
      for (const ox of [-512, 0, 512]) {
        for (const oy of [-512, 0, 512]) {
          const sx = st.x + ox;
          const sy = st.y + oy;
          if (sx < -64 || sx > 576 || sy < -64 || sy > 576) continue;
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(st.rot);
          if (isBump) {
            const grad = ctx.createRadialGradient(-4, -4, 3, 0, 0, st.rx);
            grad.addColorStop(0, '#ededed');
            grad.addColorStop(0.72, '#b8b8b8');
            grad.addColorStop(1, '#4a4a4a');
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = st.tone;
          }
          ctx.beginPath();
          ctx.ellipse(0, 0, st.rx, st.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          if (!isBump) {
            ctx.strokeStyle = 'rgba(255, 248, 232, 0.35)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(-2, -2, st.rx * 0.78, st.ry * 0.72, 0, Math.PI, Math.PI * 1.85);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
  };

  return {
    map: toTexture(
      makeCanvas(512, 512, (ctx) => drawStones(ctx, false)),
      { repeat: [1, 1] },
    ),
    bumpMap: toTexture(
      makeCanvas(512, 512, (ctx) => drawStones(ctx, true)),
      {
        repeat: [1, 1],
        srgb: false,
      },
    ),
  };
}

function createWoodTextures() {
  const rng = seededRng(303);
  const color = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#9c6b43';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      const n = Math.sin(y * 0.14 + rng() * 0.4) * 14;
      ctx.fillStyle = n > 0 ? 'rgba(218, 173, 124, 0.22)' : 'rgba(84, 52, 29, 0.22)';
      ctx.fillRect(0, y, w, 2);
    }
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = 'rgba(58, 36, 20, 0.48)';
      ctx.fillRect(0, p * 64, w, 2);
    }
    for (let k = 0; k < 6; k++) {
      ctx.strokeStyle = 'rgba(72, 44, 24, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 14 + rng() * 12, 4 + rng() * 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  const bump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
      const v = Math.floor(115 + Math.sin(y * 0.25) * 28 + rng() * 15);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, w, 2);
    }
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = '#303030';
      ctx.fillRect(0, p * 64, w, 3);
    }
  });

  return {
    map: toTexture(color, { repeat: [1, 1] }),
    bumpMap: toTexture(bump, { repeat: [1, 1], srgb: false }),
  };
}

function createTerracottaTextures() {
  const rng = seededRng(404);
  const drawTiles = (ctx, w, h, isBump) => {
    ctx.fillStyle = isBump ? '#505050' : '#9c4c30';
    ctx.fillRect(0, 0, w, h);
    const cols = 6;
    const rows = 6;
    const cw = w / cols;
    const rh = h / rows;
    const tones = ['#c86b44', '#b95a38', '#d27c51', '#ae5232', '#c16540'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * rh;
        if (isBump) {
          const g = ctx.createLinearGradient(x, y, x + cw, y);
          g.addColorStop(0, '#5a5a5a');
          g.addColorStop(0.5, '#eaeaea');
          g.addColorStop(1, '#5a5a5a');
          ctx.fillStyle = g;
        } else {
          ctx.fillStyle = tones[(r + c + Math.floor(rng() * 3)) % tones.length];
        }
        ctx.beginPath();
        ctx.roundRect(x + 2, y + 1, cw - 4, rh - 2, [4, 4, 14, 14]);
        ctx.fill();
        if (!isBump) {
          ctx.fillStyle = 'rgba(48, 22, 14, 0.24)';
          ctx.fillRect(x + 2, y + rh - 5, cw - 4, 4);
        }
      }
    }
  };

  return {
    map: toTexture(
      makeCanvas(256, 256, (ctx, w, h) => drawTiles(ctx, w, h, false)),
      {
        repeat: [2, 2],
      },
    ),
    bumpMap: toTexture(
      makeCanvas(256, 256, (ctx, w, h) => drawTiles(ctx, w, h, true)),
      {
        repeat: [2, 2],
        srgb: false,
      },
    ),
  };
}

function createStuccoTextures() {
  const rng = seededRng(505);
  const color = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f3e5c8';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = rng() > 0.5 ? '#ead8b6' : '#fbf1db';
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 1 + rng() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });

  const bump = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      const s = Math.floor(108 + rng() * 44);
      ctx.fillStyle = `rgb(${s},${s},${s})`;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(rng() * w, rng() * h, 2 + rng() * 5, 2 + rng() * 5);
    }
    ctx.globalAlpha = 1;
  });

  return {
    map: toTexture(color, { repeat: [2, 2] }),
    bumpMap: toTexture(bump, { repeat: [2, 2], srgb: false }),
  };
}

function createRockTextures() {
  const rng = seededRng(606);
  const color = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#6c7a71';
    ctx.fillRect(0, 0, w, h);
    const palette = ['#5a6961', '#7d8a7e', '#889483', '#526552', '#64765b'];
    for (let i = 0; i < 650; i++) {
      ctx.fillStyle = palette[Math.floor(rng() * palette.length)];
      ctx.globalAlpha = 0.32;
      ctx.beginPath();
      ctx.ellipse(
        rng() * w,
        rng() * h,
        14 + rng() * 42,
        5 + rng() * 14,
        (rng() - 0.5) * 0.35,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 0.28;
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = '#5c824f';
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 10 + rng() * 24, 4 + rng() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  });

  const bump = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#7e7e7e';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
      const s = Math.floor(65 + rng() * 125);
      ctx.fillStyle = `rgb(${s},${s},${s})`;
      ctx.globalAlpha = 0.36;
      ctx.fillRect(rng() * w, rng() * h, 18 + rng() * 52, 4 + rng() * 14);
    }
    ctx.globalAlpha = 1;
  });

  return {
    map: toTexture(color, { repeat: [2, 2] }),
    bumpMap: toTexture(bump, { repeat: [2, 2], srgb: false }),
  };
}

function createBotanicalShirtTexture() {
  const rng = seededRng(707);
  const canvas = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9c83a1';
    ctx.fillRect(0, 0, w, h);

    // Subtle linen weave
    ctx.strokeStyle = 'rgba(255, 245, 240, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < w; i += 4) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(w, i);
      ctx.stroke();
    }

    function drawLeaf(cx, cy, angle, scale) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.scale(scale, scale);

      ctx.fillStyle = '#7c6482';
      ctx.beginPath();
      ctx.ellipse(-6, 4, 17, 7.5, -0.35, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8efe5';
      for (let p = 0; p < 5; p++) {
        const pa = -1.1 + p * 0.55;
        ctx.save();
        ctx.rotate(pa);
        ctx.beginPath();
        ctx.ellipse(0, -14.5, 5.8, 13.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#d9c6bc';
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const motifs = [];
    for (let gy = 0; gy < 5; gy++) {
      for (let gx = 0; gx < 5; gx++) {
        motifs.push({
          x: ((gx + (gy % 2) * 0.5 + (rng() - 0.5) * 0.25) / 5) * w,
          y: ((gy + 0.5 + (rng() - 0.5) * 0.25) / 5) * h,
          a: rng() * Math.PI * 2,
          s: 0.78 + rng() * 0.42,
        });
      }
    }
    for (const m of motifs) {
      for (const ox of [-w, 0, w]) {
        for (const oy of [-h, 0, h]) {
          drawLeaf(m.x + ox, m.y + oy, m.a, m.s);
        }
      }
    }
  });

  return toTexture(canvas, { repeat: [1, 1] });
}

function createBarkTextures() {
  const rng = seededRng(755);
  const drawBark = (ctx, w, h, isBump) => {
    ctx.fillStyle = isBump ? '#787878' : '#744e34';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      const dark = rng() > 0.48;
      ctx.fillStyle = isBump
        ? dark
          ? 'rgba(55,55,55,0.45)'
          : 'rgba(175,175,175,0.35)'
        : dark
          ? 'rgba(72,44,26,0.42)'
          : 'rgba(148,105,72,0.32)';
      ctx.fillRect(x, 0, 2 + rng() * 3, h);
    }
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = isBump ? 'rgba(35,35,35,0.5)' : 'rgba(60,36,20,0.4)';
      ctx.fillRect(rng() * w, rng() * h, 2, 18 + rng() * 44);
    }
  };
  return {
    map: toTexture(
      makeCanvas(256, 256, (ctx, w, h) => drawBark(ctx, w, h, false)),
      {
        repeat: [1, 1],
      },
    ),
    bumpMap: toTexture(
      makeCanvas(256, 256, (ctx, w, h) => drawBark(ctx, w, h, true)),
      {
        repeat: [1, 1],
        srgb: false,
      },
    ),
  };
}

function createPlazaStoneTextures() {
  const rng = seededRng(812);
  const drawRadial = (ctx, w, h, isBump) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = isBump ? '#444444' : '#6c7356';
    ctx.fillRect(0, 0, w, h);

    const tones = ['#d4c5a3', '#cab994', '#dccfb0', '#bfb08d', '#cfbf9d'];
    const rings = 5;
    const maxR = w * 0.48;
    for (let r = rings; r >= 1; r--) {
      const outerR = (r / rings) * maxR;
      const innerR = ((r - 1) / rings) * maxR;
      const wedges = r * 8;
      for (let k = 0; k < wedges; k++) {
        const a0 = (k / wedges) * Math.PI * 2 + 0.025;
        const a1 = ((k + 1) / wedges) * Math.PI * 2 - 0.025;
        ctx.beginPath();
        ctx.arc(cx, cy, outerR - 3, a0, a1);
        ctx.arc(cx, cy, innerR + 3, a1, a0, true);
        ctx.closePath();
        ctx.fillStyle = isBump
          ? '#dcdcdc'
          : r === 4 && k % 4 === 0
            ? '#c69364'
            : tones[(r + k + Math.floor(rng() * 3)) % tones.length];
        ctx.fill();
      }
    }
    ctx.beginPath();
    ctx.arc(cx, cy, maxR / rings - 3, 0, Math.PI * 2);
    ctx.fillStyle = isBump ? '#e5e5e5' : '#cfc09d';
    ctx.fill();

    if (!isBump) {
      // Compass rose medallion arms
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 - Math.PI / 2;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.fillStyle = i === 0 ? '#b25236' : '#c99d4a';
        ctx.beginPath();
        ctx.moveTo(0, -maxR * 0.72);
        ctx.lineTo(14, -maxR * 0.22);
        ctx.lineTo(0, -maxR * 0.14);
        ctx.lineTo(-14, -maxR * 0.22);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#33453a';
      ctx.font = '700 20px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N', cx, cy - maxR * 0.82);
      ctx.fillText('S', cx, cy + maxR * 0.82);
      ctx.fillText('E', cx + maxR * 0.82, cy);
      ctx.fillText('W', cx - maxR * 0.82, cy);
    }
  };
  return {
    map: toTexture(
      makeCanvas(512, 512, (ctx, w, h) => drawRadial(ctx, w, h, false)),
      {
        clamp: true,
      },
    ),
    bumpMap: toTexture(
      makeCanvas(512, 512, (ctx, w, h) => drawRadial(ctx, w, h, true)),
      {
        clamp: true,
        srgb: false,
      },
    ),
  };
}

function createBrassPlaqueTexture() {
  const canvas = makeCanvas(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#cf9e4c';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7e5921';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#3b280e';
    ctx.textAlign = 'center';
    ctx.font = '700 22px Fraunces, Georgia, serif';
    ctx.fillText('MILESTONES', w / 2, 56);
    ctx.fillStyle = '#6b4b1b';
    ctx.fillRect(46, 72, w - 92, 3);
    ctx.fillStyle = '#3b280e';
    ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Build The Invisible', w / 2, 120);
    ctx.fillText('DevFest Mumbai', w / 2, 168);
    ctx.fillText('Open Source PRs', w / 2, 216);
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('2026 · RGIT Mumbai', w / 2, 272);
  });
  return toTexture(canvas, { clamp: true });
}

function createCafeSignTexture() {
  const canvas = makeCanvas(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#2d3b34';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9a6841';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, w - 14, h - 14);
    ctx.fillStyle = '#f5ebd6';
    ctx.textAlign = 'center';
    ctx.font = '700 28px Fraunces, Georgia, serif';
    ctx.fillText('Community', w / 2, 82);
    ctx.fillText('Café', w / 2, 118);
    ctx.fillStyle = '#e6b868';
    ctx.fillRect(58, 140, w - 116, 3);
    ctx.fillStyle = '#e9dec7';
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Coffee & Ideas', w / 2, 186);
    ctx.fillText('Open to All', w / 2, 224);
  });
  return toTexture(canvas, { clamp: true });
}

function createDenimTexture() {
  const canvas = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2d3b4d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130, 158, 194, 0.14)';
    ctx.lineWidth = 1.5;
    for (let i = -h; i < w + h; i += 5) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }
  });
  return toTexture(canvas, { repeat: [2, 2] });
}

function createWelcomeSignTexture() {
  const canvas = makeCanvas(512, 176, (ctx, w, h) => {
    ctx.fillStyle = '#c49158';
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal wood grain
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = y % 6 === 0 ? 'rgba(92, 56, 28, 0.14)' : 'rgba(244, 210, 160, 0.14)';
      ctx.fillRect(0, y, w, 2);
    }

    // Carved border bevel
    ctx.strokeStyle = '#6e4524';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.strokeStyle = 'rgba(248, 224, 184, 0.42)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Brass corner studs
    for (const [bx, by] of [
      [30, 30],
      [w - 30, 30],
      [30, h - 30],
      [w - 30, h - 30],
    ]) {
      ctx.fillStyle = '#dfb15b';
      ctx.beginPath();
      ctx.arc(bx, by, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyebrow + main signature heading
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#53341b';
    ctx.fillText('MY LITTLE DEVELOPER TOWN', w / 2, 46);

    ctx.font = '700 54px Fraunces, Georgia, serif';
    ctx.fillStyle = 'rgba(255, 238, 208, 0.48)';
    ctx.fillText('Welcome Gate', w / 2 + 1, 106);
    ctx.fillStyle = '#2d1f14';
    ctx.fillText('Welcome Gate', w / 2, 104);
  });
  return toTexture(canvas, { clamp: true });
}

function createCedarSignTexture(eyebrow, title, subtitle) {
  const canvas = makeCanvas(384, 144, (ctx, w, h) => {
    ctx.fillStyle = '#334639';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c5924d';
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.strokeStyle = 'rgba(251, 241, 217, 0.32)';
    ctx.lineWidth = 2;
    ctx.strokeRect(15, 15, w - 30, h - 30);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#efc46d';
    ctx.font = '800 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(eyebrow.toUpperCase(), w / 2, 36);

    ctx.fillStyle = '#fbf4e2';
    ctx.font = '700 32px Fraunces, Georgia, serif';
    ctx.fillText(title, w / 2, 78);

    if (subtitle) {
      ctx.fillStyle = '#d7dfd0';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(subtitle, w / 2, 114);
    }
  });
  return toTexture(canvas, { clamp: true });
}

function createBlueprintTexture() {
  const canvas = makeCanvas(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#f6ecd2';
    ctx.fillRect(0, 0, w, h);

    // Subtle engineering grid
    ctx.strokeStyle = 'rgba(84, 120, 128, 0.18)';
    ctx.lineWidth = 1;
    for (let x = 16; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 16; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.strokeStyle = '#355c63';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = '#24464c';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('SYSTEM ARCHITECTURE · WORKBENCH', 32, 46);

    // Architectural blocks: NIRNAY · MediVault · UrbanBreathe
    const boxes = [
      [34, 72, 134, 84, '#b85a3a', 'NIRNAY', 'Claims + Ranker'],
      [188, 72, 134, 84, '#36655a', 'MediVault', 'Streaming AEAD'],
      [342, 72, 136, 84, '#3d6d85', 'UrbanBreathe', 'CAMS + NAQI'],
    ];
    for (const [bx, by, bw, bh, stroke, name, desc] of boxes) {
      ctx.fillStyle = '#fff9ec';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#213630';
      ctx.font = '700 18px Fraunces, Georgia, serif';
      ctx.fillText(name, bx + 12, by + 32);
      ctx.fillStyle = '#4f6258';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(desc, bx + 12, by + 58);
    }

    // Connected schematic flow lines at bottom
    ctx.strokeStyle = '#355c63';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 212);
    ctx.lineTo(220, 212);
    ctx.lineTo(260, 252);
    ctx.lineTo(448, 252);
    ctx.stroke();

    for (const [nx, ny] of [
      [64, 212],
      [148, 212],
      [220, 212],
      [338, 252],
      [448, 252],
    ]) {
      ctx.fillStyle = '#c8683f';
      ctx.beginPath();
      ctx.arc(nx, ny, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#486058';
    ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('VERIFIED SOURCES · DETERMINISTIC PIPELINES · MUMBAI', 34, 286);
  });
  return toTexture(canvas, { clamp: true });
}

function createWorldGlobeTexture() {
  const canvas = makeCanvas(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#4f89a3';
    ctx.fillRect(0, 0, w, h);

    // Subtle latitude & longitude grid
    ctx.strokeStyle = 'rgba(244, 238, 216, 0.25)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Stylized warm olive continents
    const land = [
      [96, 90, 44, 52, 0.25],
      [130, 165, 24, 42, -0.2],
      [255, 76, 36, 26, 0.1],
      [270, 144, 34, 48, 0.05],
      [338, 92, 68, 42, -0.1],
      [410, 178, 30, 22, 0.2],
    ];
    ctx.fillStyle = '#89ad68';
    for (const [lx, ly, rx, ry, rot] of land) {
      ctx.beginPath();
      ctx.ellipse(lx, ly, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  return toTexture(canvas, { clamp: true });
}

function createSoftShadowTexture() {
  const canvas = makeCanvas(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(28, 38, 28, 0.48)');
    grad.addColorStop(0.55, 'rgba(28, 38, 28, 0.18)');
    grad.addColorStop(1, 'rgba(28, 38, 28, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  return toTexture(canvas, { clamp: true });
}

function createGlowSpriteTexture() {
  const canvas = makeCanvas(128, 128, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    grad.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
    grad.addColorStop(0.35, 'rgba(255, 215, 130, 0.45)');
    grad.addColorStop(1, 'rgba(255, 215, 130, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  });
  return toTexture(canvas, { clamp: true });
}

export function createTownTextures() {
  const grass = createGrassTextures();
  const cobble = createCobbleTextures();
  const wood = createWoodTextures();
  const terracotta = createTerracottaTextures();
  const stucco = createStuccoTextures();
  const rock = createRockTextures();
  const bark = createBarkTextures();
  const plazaStone = createPlazaStoneTextures();
  const brassPlaque = createBrassPlaqueTexture();
  const cafeSign = createCafeSignTexture();
  const shirt = createBotanicalShirtTexture();
  const denim = createDenimTexture();
  const welcomeSign = createWelcomeSignTexture();
  const houseSign = createCedarSignTexture('Stop 02', 'Rohit’s Home', 'RGIT · Mumbai');
  const workshopSign = createCedarSignTexture('Stop 03', 'Builder’s Workshop', 'NIRNAY & Tools');
  const librarySign = createCedarSignTexture('Stop 04', 'Curiosity Library', 'Systems & Notes');
  const milepostSign = createCedarSignTexture('Valley Trail', 'Mumbai → World', 'Open to Connect');
  const workshopBlueprint = createBlueprintTexture();
  const worldGlobe = createWorldGlobeTexture();
  const softShadow = createSoftShadowTexture();
  const glowSprite = createGlowSpriteTexture();

  const all = [
    grass.map,
    grass.bumpMap,
    cobble.map,
    cobble.bumpMap,
    wood.map,
    wood.bumpMap,
    terracotta.map,
    terracotta.bumpMap,
    stucco.map,
    stucco.bumpMap,
    rock.map,
    rock.bumpMap,
    bark.map,
    bark.bumpMap,
    plazaStone.map,
    plazaStone.bumpMap,
    brassPlaque,
    cafeSign,
    shirt,
    denim,
    welcomeSign,
    houseSign,
    workshopSign,
    librarySign,
    milepostSign,
    workshopBlueprint,
    worldGlobe,
    softShadow,
    glowSprite,
  ];

  return {
    grass,
    cobble,
    wood,
    terracotta,
    stucco,
    rock,
    bark,
    plazaStone,
    brassPlaque,
    cafeSign,
    shirt,
    denim,
    welcomeSign,
    houseSign,
    workshopSign,
    librarySign,
    milepostSign,
    workshopBlueprint,
    worldGlobe,
    softShadow,
    glowSprite,
    dispose() {
      for (const tex of all) tex.dispose();
    },
  };
}
