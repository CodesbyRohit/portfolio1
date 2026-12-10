// Each part is a transform of one reusable unit solid. The renderer batches by shape.
export function kit() {
  const parts = [];
  function put(shape, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    parts.push({
      shape,
      color,
      position: [x, y, z],
      scale: [w, h, d],
      rotation: [rx, ry, rz],
    });
  }
  return { parts, put };
}
export function seeded(seed = 1847) {
  let n = seed;
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
export const centers = { gate: -5.4, home: 0, workshop: 5.4 };
export function makeValley() {
  const { parts, put } = kit(),
    r = seeded();
  const grass = '#91b16d',
    branch = '#815b3c',
    wood = '#a5734b',
    cream = '#f5dcaa',
    slate = '#577470';
  const greens = ['#568256', '#86a45d', '#54865d', '#709655', '#a2b96d'];
  const flowers = ['#f3c455', '#f5dac3', '#cd7780', '#bc8db4'];
  function stone(x, y, z, w, h, d, c) {
    put('rock', c, x, y, z, w, h, d, 0, r() * 3);
  }
  function hill(x, y, z, w, h, d, c) {
    put('ball', c, x, y, z, w, h, d);
  }
  function tree(x, z, s) {
    put('trunk', branch, x, s * 0.66, z, s * 0.26, s * 1.55, s * 0.26, 0, 0, (r() - 0.5) * 0.14);
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4;
      hill(
        x + Math.cos(a) * s * 0.43,
        s * (1.7 + r() * 0.55),
        z + Math.sin(a) * s * 0.35,
        s * (1.12 + r() * 0.25),
        s * (1.3 + r() * 0.5),
        s * 1.12,
        greens[(i + Math.floor(r() * 3)) % 5],
      );
    }
  }
  function flowersAt(x, z, n) {
    for (let i = 0; i < n; i++) {
      const px = x + (r() - 0.5) * 1.2,
        pz = z + (r() - 0.5) * 0.55,
        h = 0.15 + r() * 0.18;
      put('trunk', '#58844d', px, h / 2, pz, 0.028, h, 0.028);
      put('leaf', greens[i % 5], px + 0.03, h * 0.62, pz, 0.055, 0.12, 0.04, 0, 0, -0.55);
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        put(
          'leaf',
          flowers[i % 4],
          px + Math.sin(a) * 0.047,
          h + Math.cos(a) * 0.045,
          pz,
          0.068,
          0.076,
          0.046,
          0,
          0,
          -a,
        );
      }
      put('leaf', '#e0ac48', px, h, pz + 0.023, 0.049, 0.05, 0.034);
    }
  }
  function windowBox(x, y, z) {
    put('box', wood, x, y, z, 0.82, 0.91, 0.13);
    put('box', '#91b7aa', x, y, z + 0.08, 0.67, 0.75, 0.06);
    put('box', cream, x, y, z + 0.13, 0.045, 0.79, 0.06);
    put('box', cream, x, y, z + 0.13, 0.69, 0.046, 0.06);
    put('box', '#a85c3e', x, y - 0.46, z + 0.16, 0.94, 0.22, 0.31);
    for (let i = 0; i < 5; i++) {
      hill(x + (i - 2) * 0.16, y - 0.29, z + 0.17, 0.23, 0.2, 0.24, greens[i]);
      hill(x + (i - 2) * 0.16, y - 0.17, z + 0.2, 0.12, 0.13, 0.12, flowers[i % 4]);
    }
  }
  function roof(x, y, z, w, d, angle, color) {
    const rise = w * 0.5 * Math.tan(angle),
      span = (w * 0.5) / Math.cos(angle);
    for (const sign of [-1, 1]) {
      const cx = x + sign * w * 0.25,
        cy = y + rise / 2;
      put('box', color, cx, cy, z, span, 0.17, d, 0, 0, -sign * angle);
      for (let i = 0; i < Math.ceil(d / 0.24); i++) {
        const tz = z - d / 2 + 0.12 + i * 0.24;
        put(
          'box',
          i % 3 === 0 ? '#ba6d45' : color,
          cx,
          cy + 0.09,
          tz,
          span + 0.05,
          0.11,
          0.19,
          0,
          0,
          -sign * angle,
        );
      }
    }
    put('box', '#c47b4d', x, y + rise + 0.1, z, 0.22, 0.18, d + 0.11);
  }
  function house(x, z, w, d, wall, roofColor, shop = false) {
    put('box', '#aca899', x, 0.23, z, w + 0.24, 0.45, d + 0.24);
    put('box', wall, x, 1.2, z, w, 1.94, d);
    put('gable', wall, x, 2.49, z, w, 0.86, d);
    roof(x, 2.08, z, w + 0.45, d + 0.55, 0.45, roofColor);
    for (const side of [-1, 1])
      put('box', wood, x + side * (w / 2 - 0.07), 1.26, z + d / 2, 0.15, 1.95, 0.17);
    put('box', branch, x, 2.04, z + d / 2, w, 0.14, 0.18);
    put('box', '#8a5840', x + 0.7, 2.75, z - 0.48, 0.44, 1.35, 0.52);
    put('box', '#aa724e', x + 0.7, 3.44, z - 0.48, 0.55, 0.14, 0.64);
    const front = z + d / 2;
    for (const side of [-1, 1]) {
      for (let j = 0; j < 5; j++)
        put(
          'box',
          '#648570',
          x + 0.64 + side * 0.53,
          0.99 + j * 0.15,
          front + 0.11,
          0.22,
          0.13,
          0.11,
        );
      for (let j = 0; j < 17; j++) {
        const dx = x + side * (w / 2 - 0.08) + Math.sin(j * 0.72) * 0.14;
        put(
          'leaf',
          greens[j % 5],
          dx,
          2.06 - j * 0.087,
          front + 0.14,
          0.19,
          0.15,
          0.12,
          0,
          0,
          side * j * 0.3,
        );
        if (j % 3 === 0)
          hill(dx + 0.04, 2.13 - j * 0.085, front + 0.19, 0.12, 0.11, 0.09, flowers[(j + 1) % 4]);
      }
    }
    for (let j = 0; j < 6; j++) {
      put(
        'box',
        '#b89973',
        x - 1.16 + j * 0.4,
        0.36 + (j % 2) * 0.17,
        front + 0.014,
        0.22,
        0.095,
        0.07,
        0,
        0,
        0.02,
      );
    }
    put('pot', '#826542', x - 1.01, 1.94, front + 0.23, 0.26, 0.14, 0.25);
    put('box', '#f8ce7a', x - 1.01, 1.76, front + 0.23, 0.18, 0.25, 0.17);
    put('box', branch, x - 1.01, 1.62, front + 0.23, 0.22, 0.05, 0.2);
    put('box', wood, x - 0.45, 0.96, front + 0.04, 0.87, 1.68, 0.14);
    put('box', shop ? slate : '#73876b', x - 0.45, 0.92, front + 0.13, 0.66, 1.47, 0.08);
    hill(x - 0.21, 0.93, front + 0.21, 0.1, 0.1, 0.08, '#e4b563');
    put('box', '#d1c5ab', x - 0.45, 0.16, front + 0.23, 1.2, 0.22, 0.65);
    windowBox(x + 0.64, 1.31, front + 0.11);
    // Porch furniture brings the interior objects into the camera's line of sight.
    const tx = x - 1.05,
      tz = front + 0.72;
    put('box', wood, tx, 0.8, tz, 1.24, 0.13, 0.65);
    for (const a of [-0.46, 0.46])
      for (const b of [-0.21, 0.21]) put('box', branch, tx + a, 0.43, tz + b, 0.09, 0.72, 0.09);
    if (!shop) {
      put('box', '#4a5551', tx, 0.9, tz, 0.49, 0.045, 0.31);
      put('box', '#4d5551', tx, 1.08, tz - 0.13, 0.5, 0.35, 0.035, -0.12);
      put('box', '#8fb8ad', tx, 1.08, tz - 0.1, 0.42, 0.27, 0.025, -0.12);
      for (let i = 0; i < 3; i++)
        put(
          'box',
          ['#ba7758', '#678684', '#d9ad66'][i],
          tx + 0.42,
          0.91 + i * 0.075,
          tz,
          0.24,
          0.07,
          0.29,
          0,
          i * 0.12,
        );
      put('box', branch, x - 1.03, 1.6, front + 0.11, 0.5, 0.47, 0.1);
      put('box', '#97ad91', x - 1.03, 1.6, front + 0.18, 0.38, 0.34, 0.04);
      hill(x - 0.98, 1.66, front + 0.21, 0.11, 0.11, 0.03, '#edcb82');
    } else {
      put('box', '#547c70', tx, 1.12, tz, 0.94, 0.42, 0.6);
      put('box', cream, tx, 1.39, tz, 0.56, 0.05, 0.39);
      put('ring', '#d6ad5f', tx + 0.12, 1.74, tz - 0.1, 0.48, 0.48, 0.16, 0, -0.16);
      put('box', branch, tx + 0.34, 1.47, tz - 0.1, 0.09, 0.43, 0.12, 0, 0, -0.55);
      for (let i = 0; i < 3; i++)
        hill(
          tx - 0.28 + i * 0.2,
          1.17,
          tz + 0.32,
          0.09,
          0.09,
          0.06,
          ['#f4c66a', '#d98c70', '#91b598'][i],
        );
      put('ring', '#c89c55', x, 2.52, front + 0.1, 0.55, 0.55, 0.18);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        put(
          'box',
          '#c89c55',
          x + Math.sin(a) * 0.31,
          2.52 + Math.cos(a) * 0.31,
          front + 0.11,
          0.14,
          0.16,
          0.14,
          0,
          0,
          -a,
        );
      }
    }
    for (let i = 0; i < 2; i++) {
      const px = x + w / 2 - 0.15 + i * 0.34,
        pz = front + 0.48;
      put('pot', '#b87350', px, 0.23, pz, 0.31, 0.41, 0.31);
      hill(px, 0.54, pz, 0.43, 0.46, 0.44, greens[i]);
    }
    flowersAt(x + 0.9, front + 0.7, 12);
  }
  // Layered ridges rise behind the watercourse. All transforms are reproducible.
  hill(0, -1.35, -2, 55, 3, 36, grass);
  for (let i = 0; i < 27; i++) {
    const far = i < 14;
    const x = ((i % (far ? 14 : 13)) - 6) * 3.7 + (far ? -2 : 0);
    hill(
      x,
      1,
      far ? -18 : -13,
      8 + r() * 6,
      5 + r() * 9,
      6 + r() * 3,
      far ? '#8eb4a5' : ['#729b7a', '#679581', '#83a477'][i % 3],
    );
  }
  put('trunk', '#889783', -8.8, 2, -9.36, 3.65, 4.35, 3.05);
  hill(-8.8, 4.04, -9.36, 3.05, 0.65, 2.35, '#93a67b');
  for (let i = 0; i < 9; i++)
    stone(-8.8 + (r() - 0.5) * 2.4, 1.4 + r() * 1.45, -9 + r(), 2.5, 3, 2, '#819182');
  for (let i = 0; i < 7; i++) {
    const x = -9.2 + i * 0.16;
    put('box', i % 2 ? '#d1ece1' : '#9dcfc9', x, 2.3, -7.83, 0.2, 4.5, 0.15, -0.07);
    hill(x, 0.21, -7.46, 0.59, 0.32, 0.58, '#d1e7d5');
  }
  for (let i = 0; i < 64; i++) {
    const z = -7.9 + i * 0.29,
      x = -3 - 5.8 * Math.max(0, 1 - (z + 8) / 10) + Math.sin((z + 8) * 0.6) * 0.58;
    put('box', '#75ada9', x, 0.151, z, 1.65, 0.045, 0.52);
    if (i % 3 === 0) put('leaf', '#bad2be', x - 0.35 + Math.sin(i), 0.183, z, 0.27, 0.018, 0.066);
    for (const side of [-1, 1])
      if (i % 2 === 0) stone(x + side * 0.85, 0.17, z, 0.28 + r() * 0.12, 0.18, 0.35, '#a5ae95');
  }
  // The road and bridge join the three destinations.
  for (let i = 0; i < 130; i++) {
    const x = ((i % 43) - 21) * 0.46,
      z = 2.22 + Math.floor(i / 43) * 0.46 + Math.sin(x * 0.65) * 0.2;
    put(
      'box',
      ['#c3ad87', '#ceb998', '#d6c4a2', '#b7a485'][i % 4],
      x,
      0.19,
      z,
      0.44,
      0.16,
      0.42,
      0,
      r() * 0.12,
    );
  }
  for (let i = 0; i < 10; i++) put('box', wood, -4.38 + i * 0.25, 0.32, 2.95, 0.23, 0.22, 1.77);
  for (const z of [2.1, 3.78]) {
    put('box', branch, -3.25, 0.81, z, 2.5, 0.12, 0.11);
    for (let i = 0; i < 3; i++) put('box', wood, -4.42 + i * 1.17, 0.6, z, 0.14, 0.72, 0.14);
  }
  const gx = centers.gate;
  for (let sign of [-1, 1]) {
    put('box', branch, gx + sign * 1.13, 1.35, 1.15, 0.28, 2.7, 0.32);
    stone(gx + sign * 1.13, 0.33, 1.15, 0.63, 0.64, 0.66, '#aaa894');
    put('box', wood, gx + sign * 0.88, 2.19, 1.15, 0.16, 0.83, 0.21, 0, 0, -sign * 0.72);
  }
  put('box', wood, gx, 2.55, 1.15, 3.02, 0.3, 0.44);
  for (let i = 0; i < 11; i++)
    put('box', '#b66540', gx - 1.5 + i * 0.3, 2.77, 1.15, 0.32, 0.18, 0.72);
  put('box', '#c49762', gx, 2.14, 1.17, 1.44, 0.48, 0.13);
  for (const sign of [-1, 1]) put('box', branch, gx + sign * 0.46, 2.42, 1.17, 0.04, 0.23, 0.05);
  for (let i = 0; i < 34; i++) {
    const x = gx + (r() - 0.5) * 2.9;
    hill(
      x,
      2.87 + r() * 0.18,
      1.12 + r() * 0.34,
      0.28,
      0.23,
      0.27,
      i % 4 === 0 ? '#ce7c85' : greens[i % 5],
    );
  }
  // Wisteria, lanterns and a little garden soften the timber arch.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 32; j++) {
      const a = j * 0.68;
      const x = gx + side * 1.14 + Math.sin(a) * 0.19;
      put(
        'leaf',
        greens[j % 5],
        x,
        2.78 - j * 0.068,
        1.3 + Math.cos(a) * 0.13,
        0.22,
        0.17,
        0.14,
        0.25,
        0,
        side * a,
      );
      if (j % 3 === 0) put('ball', '#c77993', x, 2.72 - j * 0.068, 1.47, 0.115, 0.18, 0.095);
    }
    put('box', branch, gx + side * 1.4, 2.39, 1.2, 0.48, 0.09, 0.09);
    put('trunk', branch, gx + side * 1.57, 2.25, 1.2, 0.03, 0.29, 0.03);
    put('pot', '#66533c', gx + side * 1.57, 2.1, 1.2, 0.27, 0.13, 0.27);
    put('box', '#f3c77b', gx + side * 1.57, 1.92, 1.2, 0.2, 0.25, 0.2);
    put('box', branch, gx + side * 1.57, 1.78, 1.2, 0.23, 0.06, 0.23);
    flowersAt(gx + side * 1.29, 1.62, 11);
  }
  house(centers.home, -0.65, 3.02, 2.5, cream, '#ab5d40');
  house(centers.workshop, -0.72, 3.42, 2.62, '#dfbd8b', '#678a7c', true);
  for (let i = 0; i < 6; i++) {
    const x = -14 + i * 5.25,
      z = -5.2 - (i % 2) * 1.25;
    put('box', ['#efd4a7', '#e4c19b'][i % 2], x, 0.86, z, 2.15, 1.65, 1.7);
    roof(x, 1.66, z, 2.6, 2.1, 0.47, i % 2 ? '#a86b49' : '#899d7d');
    windowBox(x + 0.4, 0.98, z + 0.87);
  }
  for (let i = 0; i < 42; i++) {
    const x = (r() - 0.5) * 34,
      z = r() * 8 - 11;
    if (Math.abs(x + 8.7) < 1.7) continue;
    tree(x, z, 0.52 + r() * 0.75);
  }
  for (const x of [-10.3, 2.4, 8.5, 10]) tree(x, -0.9, 0.85 + r() * 0.35);
  for (let i = 0; i < 24; i++) {
    const x = (r() - 0.5) * 22,
      z = 3.75 + r() * 2.8;
    if (Math.abs(x + 3) < 1.4) continue;
    stone(x, 0.21, z, 0.3 + r() * 0.46, 0.2 + r() * 0.29, 0.41, '#a1a085');
    flowersAt(x, z, 6);
  }
  for (let i = 0; i < 10; i++) {
    const x = i * 0.65 - 8.5;
    put('box', wood, x, 0.49, -1.75, 0.14, 0.86, 0.15);
    if (i < 9) put('box', '#b48f61', x + 0.32, 0.62, -1.75, 0.65, 0.11, 0.11);
  }
  // A shallow stone fountain beside the invention shop.
  const fx = 3.03,
    fz = 1.14;
  put('pot', '#9f9e8f', fx, 0.23, fz, 1.18, 0.36, 1.18);
  put('trunk', '#7cbdba', fx, 0.42, fz, 1.02, 0.04, 1.02);
  put('ring', '#c4bca8', fx, 0.42, fz, 1.18, 1.18, 0.79, Math.PI / 2);
  put('trunk', '#a9a795', fx, 0.58, fz, 0.25, 0.38, 0.25);
  put('pot', '#c1bba3', fx, 0.79, fz, 0.56, 0.18, 0.56);
  put('ball', '#c0e1dc', fx, 0.96, fz, 0.1, 0.29, 0.1);
  for (let i = 0; i < 160; i++) {
    const x = (r() - 0.5) * 24,
      z = r() * 6 - 0.5;
    if ((z > 1.8 && z < 3.6) || Math.abs(x + 3) < 1.3) continue;
    for (let j = 0; j < 3; j++)
      put(
        'leaf',
        greens[(j + i) % 5],
        x + j * 0.03,
        0.18 + r() * 0.06,
        z,
        0.046,
        0.18 + r() * 0.1,
        0.044,
        0,
        j,
        0.2 - j * 0.16,
      );
  }
  return parts;
}
