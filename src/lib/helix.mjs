// Orthographic camera and a flexible double helix, shared by the hero and the film.
// Depth is sorted in world space. Every bead has a cached specular and diffuse layer.
export function makeMaterials(makeCanvas) {
  const palette = ['#0b39c4', '#1769ff', '#00accd', '#67dcfc', '#514ee5', '#78a1fd'];
  const materials = palette.map((color, i) => {
    const sprite = makeCanvas(96, 96),
      g = sprite.getContext('2d');
    const gloss = g.createRadialGradient(29, 20, 1, 44, 41, 54);
    gloss.addColorStop(0, '#fff');
    gloss.addColorStop(0.17, i === 2 || i === 3 ? '#bdffff' : '#d9f5ff');
    gloss.addColorStop(0.52, color);
    gloss.addColorStop(0.85, i === 2 || i === 3 ? '#0781b0' : i === 4 ? '#3631a2' : '#103bad');
    gloss.addColorStop(1, '#83caff');
    g.fillStyle = gloss;
    g.beginPath();
    g.arc(48, 48, 46, 0, Math.PI * 2);
    g.fill();
    return sprite;
  });
  return {palette, materials};
}

export function makeHelix(makeCanvas, {palette, materials} = makeMaterials(makeCanvas)) {
  const TAU = Math.PI * 2;
  return (g, t = 0, tilt = 0, alpha = 1) => {
    const parts = [];
    function position(u, r, theta, zOff = 0) {
      const spin = theta + TAU * (u * 1.56 - 0.28) + t * 0.255;
      const side = r * Math.cos(spin);
      const z = r * Math.sin(spin) + zOff;
      const perspective = 1 + z / 1080;
      const x = 35 + u * 790 + side * 0.61 * perspective + 33 * Math.cos(6.25 * u + t * 0.19);
      const y = 698 - u * 647 + side * 0.8 * perspective + 31 * Math.sin(5.9 * u + t * 0.29);
      return [x, y, z, perspective];
    }
    function atom(p, r, i, a = 1) {
      parts.push([p[2], p, r, i, a]);
    }
    function tube(p, q, w, col, a = 1) {
      parts.push([0.5 * (p[2] + q[2]) - 0.1, p, w, col, a, q]);
    }
    for (let j = -9; j <= 37; j++) {
      const u = j / 27,
        spin = j * 0.98 + t * 0.47;
      const P = position(u, 151, 0),
        Q = position(u, 151, Math.PI);
      let prev = P;
      const color = j % 3 === 0 ? 4 : 1;
      for (let b = 1; b <= 10; b++) {
        const next = position(u, 151 - b * 30.2, 0);
        tube(prev, next, 7.3, b <= 5 ? 5 : 3, 0.84);
        if (b !== 5 && b !== 10) atom(next, 6.4, b <= 5 ? color : 2, 0.92);
        prev = next;
      }
      for (let k = 0; k < 2; k++) {
        const ang = k * Math.PI,
          main = k ? Q : P;
        atom(main, 16.5, k ? 2 : color);
        let last = main;
        for (let b = 1; b <= 5; b++) {
          const p = position(u + b / 135, 151, ang);
          tube(last, p, 11, k ? 3 : 5, 0.9);
          if (b !== 5) atom(p, b === 3 ? 11.5 : 8, k ? 3 : 1);
          last = p;
        }
        for (let m = 0; m < 3; m++) {
          const phi = spin + (TAU * m) / 3;
          const q = position(
            u + 0.011 * Math.cos(phi),
            171 + 14 * Math.sin(phi),
            ang + 0.092 * Math.sin(phi),
            15 * Math.cos(phi),
          );
          tube(main, q, 3.3, k ? 3 : 5, 0.88);
          atom(q, 6 + m, k ? 3 : m === 1 ? 4 : 5);
        }
      }
    }
    parts.sort((a, b) => a[0] - b[0]);
    g.save();
    g.translate(440, 370);
    g.rotate(tilt);
    g.translate(-440, -370);
    g.lineCap = 'round';
    for (const [depth, p, r, i, opacity, q] of parts) {
      const [x, y, , scale] = p;
      const fog = Math.min(1, Math.max(0.12, (depth + 238) / 295));
      g.globalAlpha = alpha * fog * opacity;
      if (q) {
        g.strokeStyle = palette[i];
        g.lineWidth = r * scale;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(q[0], q[1]);
        g.stroke();
        if (depth > 0) {
          g.strokeStyle = '#ffffff80';
          g.lineWidth = r * 0.27 * scale;
          g.beginPath();
          g.moveTo(x - 1, y - 1.3);
          g.lineTo(q[0] - 1, q[1] - 1.3);
          g.stroke();
        }
      } else {
        const radius = r * scale * 1.22;
        g.drawImage(materials[i], x - radius, y - radius, 2 * radius, 2 * radius);
      }
    }
    g.restore();
  };
}
