export function computeArenaBounds(width, itemCount = 27) {
  const w = Math.max(300, Math.round(width));
  const scale = w < 460 ? 0.78 : w < 640 ? 0.88 : 1;
  const cols = Math.max(3, Math.floor((w - 16) / (104 * scale)));
  const rows = Math.ceil(itemCount / cols);
  const minHeightForItems = Math.max(360, Math.round(rows * (86 * scale) + 48));
  const preferred = Math.round(Math.max(360, Math.min(480, w * 0.56)));
  return {
    width: w,
    height: Math.max(preferred, minHeightForItems),
    scale,
  };
}

export function initBubbles(items, width, height, scale = 1) {
  const w = Math.max(300, width);
  const h = Math.max(320, height);
  const cols = Math.max(3, Math.floor((w - 16) / (104 * scale)));
  const nodes = items.map((item, i) => {
    const scaledRadius = Math.round(item.radius * scale);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cellW = w / cols;
    const x = Math.min(
      w - scaledRadius - 10,
      Math.max(scaledRadius + 10, col * cellW + cellW * 0.5 + ((i % 3) - 1) * 8),
    );
    const y = Math.min(
      h - scaledRadius - 10,
      Math.max(scaledRadius + 10, 52 + row * (86 * scale) + (i % 2 ? 8 : -8)),
    );
    return {
      ...item,
      radius: scaledRadius,
      x,
      y,
      vx: ((i % 5) - 2) * 8,
      vy: (((i * 3) % 5) - 2) * 8,
      pinned: false,
    };
  });
  for (let pass = 0; pass < 12; pass++) {
    stepBubbles(nodes, { width: w, height: h, dt: 0.016, time: 0 });
  }
  return nodes;
}

export function stepBubbles(nodes, { width, height, dt = 0.016, time = 0, activeId = null }) {
  const stepDt = Math.min(dt, 0.032);
  const w = Math.max(300, width);
  const h = Math.max(300, height);
  const cx = w * 0.5;
  const cy = h * 0.5;

  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    if (a.pinned || a.id === activeId) continue;

    // Gentle orbital buoyancy + weak center attraction keeps layout harmonious
    const driftX = Math.cos(time * 0.65 + i * 1.1) * 12;
    const driftY = Math.sin(time * 0.78 + i * 0.9) * 12;
    a.vx += ((cx - a.x) * 0.09 + driftX) * stepDt;
    a.vy += ((cy - a.y) * 0.11 + driftY) * stepDt;

    a.vx *= 0.975;
    a.vy *= 0.975;
    a.x += a.vx * stepDt;
    a.y += a.vy * stepDt;
  }

  // Pairwise elastic collision separation (2 passes for crisp zero-overlap packing)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 0.01;
        const minDist = a.radius + b.radius + 8;
        if (dist < minDist) {
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;
          const aFixed = a.pinned || a.id === activeId;
          const bFixed = b.pinned || b.id === activeId;
          if (!aFixed && !bFixed) {
            a.x -= nx * overlap * 0.5;
            a.y -= ny * overlap * 0.5;
            b.x += nx * overlap * 0.5;
            b.y += ny * overlap * 0.5;
            const relVx = b.vx - a.vx;
            const relVy = b.vy - a.vy;
            const vn = relVx * nx + relVy * ny;
            if (vn < 0) {
              const imp = -vn * 0.65;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
          } else if (aFixed && !bFixed) {
            b.x += nx * overlap;
            b.y += ny * overlap;
          } else if (!aFixed && bFixed) {
            a.x -= nx * overlap;
            a.y -= ny * overlap;
          }
        }
      }

      const r = a.radius + 6;
      if (a.x < r) {
        a.x = r;
        a.vx = Math.abs(a.vx) * 0.6;
      } else if (a.x > w - r) {
        a.x = w - r;
        a.vx = -Math.abs(a.vx) * 0.6;
      }
      if (a.y < r) {
        a.y = r;
        a.vy = Math.abs(a.vy) * 0.6;
      } else if (a.y > h - r) {
        a.y = h - r;
        a.vy = -Math.abs(a.vy) * 0.6;
      }
    }
  }
  return nodes;
}
