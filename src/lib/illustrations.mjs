// The same bead materials and camera convention as the DNA scene. Geometry is
// expressed in local coordinates, with positive depth toward the viewer.
const { cos, sin, PI, sqrt } = Math;
const tau = 2 * PI;

function gradient(g, x, y, u, v, ...colors) {
  const ramp = g.createLinearGradient(x, y, u, v);
  colors.forEach((col, i) => ramp.addColorStop(i / (colors.length - 1), col));
  return ramp;
}
function rect(g, x, y, w, h, r, fill, stroke) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = 1.6;
    g.stroke();
  }
}
function circle(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fillStyle = fill;
  g.fill();
}
function shadow(g, y, width) {
  g.save();
  g.translate(0, y);
  g.scale(1, 0.116);
  const ink = g.createRadialGradient(0, 0, 0, 0, 0, width);
  ink.addColorStop(0, '#234abe4a');
  ink.addColorStop(1, '#206afd00');
  circle(g, 0, 0, width, ink);
  g.restore();
}
function projector(g, { materials, palette }, yaw, pitch) {
  const parts = [];
  const c = cos(yaw),
    s = sin(yaw),
    cy = cos(pitch),
    sy = sin(pitch);
  function point(x, y, z) {
    const depth = z * c - x * s;
    const v = y * sy + depth * cy;
    const k = 1280 / (1280 - v);
    return [(x * c + z * s) * k, (y * cy - depth * sy) * k, v, k];
  }
  function bead(p, r, i, a = 1) {
    parts.push([p[2], p, r * p[3], i, a]);
  }
  function link(p, q, w, i, a = 0.55) {
    parts.push([(p[2] + q[2]) / 2 - 0.3, p, w, i, a, q]);
  }
  function render() {
    parts.sort((a, b) => a[0] - b[0]);
    g.lineCap = 'round';
    for (const [depth, p, r, i, a, q] of parts) {
      g.globalAlpha = a * Math.max(0.25, Math.min(1, 0.85 + depth / 365));
      if (q) {
        g.strokeStyle = palette[i];
        g.lineWidth = r;
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.lineTo(q[0], q[1]);
        g.stroke();
      } else g.drawImage(materials[i], p[0] - r, p[1] - r, 2 * r, 2 * r);
    }
    g.globalAlpha = 1;
  }
  return { point, bead, link, render };
}

// Floating folios. Parallel projection keeps document strokes crisp even
// when pages fan out. The magnifier and pencil move independently in front.
function folios(g, kind, t, tilt) {
  const project = kind === 'project',
    read = kind === 'literature';
  const turn = -0.4 + 0.14 * sin(t * 0.76) + tilt * 0.16;
  for (let i = 2; i >= 0; i--) {
    g.save();
    g.translate(-18 - i * (35 + 7 * sin(t)), i * 4 + 8 * sin(t * 1.23 - i * 0.7));
    g.transform(cos(turn), 0.104 + 0.045 * sin(t * 0.74), 0.02, 1, 0, 0);
    g.rotate((i - 1) * 0.11);
    const color =
      i === 2
        ? ['#3ccded', '#1559f2', '#232aab']
        : i === 1
          ? ['#ffffff', '#73ecff', '#0098e9']
          : ['#ffffff', '#fcfdff', '#c6dcff'];
    for (let j = 6; j >= 0; j -= 2)
      rect(
        g,
        -110 - j,
        -134 + j * 0.55,
        220,
        268,
        16,
        j ? '#6897eb' : gradient(g, -92, -137, 99, 150, ...color),
        j ? null : '#ffffff',
      );
    if (!i) {
      if (project) {
        circle(g, -69, -86, 18, gradient(g, -82, -110, -65, -66, '#83efff', '#1c59ea'));
        rect(g, -36, -98, 110, 12, 6, '#2f61df');
        rect(g, -36, -74, 79, 7, 3.5, '#adbcdf');
        rect(g, -50, -29, 134, 45, 15, '#3265e8');
        for (let k = 0; k < 3; k++) circle(g, -15 + k * 27, -7 - 4 * sin(t * 3 - k), 5, '#fff');
      } else {
        rect(g, -81, -104, 139, 17, 5, '#2354da');
        for (let j = 0; j < 4; j++) {
          const w = [156, 149, 135, 82][j];
          if (read && j === 2) rect(g, -86, -43, w + 9, 16, 4, '#72eafa');
          rect(g, -81, -75 + j * 18, w, 7, 3, j === 2 ? '#426bd6' : '#adc4e7');
        }
        for (let j = 0; j < 7; j++)
          rect(
            g,
            -81 + j * 12,
            28 + 16 * cos(j * 0.88 + t),
            8,
            39 - 16 * cos(j * 0.88 + t),
            4,
            j % 2 ? '#25b5db' : '#315ce3',
          );
        for (let j = 0; j < 4; j++) rect(g, 19, 15 + j * 16, 60, 6, 3, '#a7bee1');
        rect(g, -81, 90, 80 + 69 * sin(t * 1.4), 8, 4, '#6992f6');
      }
    }
    g.restore();
  }
  g.save();
  if (project) {
    g.translate(0, 7 * sin(t * 1.5));
    g.transform(0.99, 0.055, -0.21, 0.99, 0, 0);
    g.beginPath();
    g.roundRect(-160, 18, 119, 62, 15);
    g.fillStyle = '#2868e5';
    g.fill();
    rect(
      g,
      -160,
      42,
      307,
      113,
      18,
      gradient(g, -140, 60, 133, 130, '#2e4cdc', '#1b79f3', '#1ccbed'),
      '#c3eaff',
    );
    rect(g, -134, 70, 69, 9, 5, '#d3eeff');
    rect(g, -134, 91, 108, 7, 3, '#83daff');
    g.translate(145, -59 + 14 * sin(t * 1.22));
    rect(g, -55, -32, 110, 68, 23, gradient(g, -25, -28, 21, 39, '#87f8f9', '#009cdd'), 'white');
    for (let i = -1; i <= 1; i++) circle(g, i * 22, 2, 5, '#fff');
  } else if (read) {
    g.translate(25 + 34 * cos(t * 0.79), -22 + 21 * sin(t * 1.4));
    g.rotate(-0.76 + 0.11 * sin(t));
    rect(g, -14, 71, 28, 106, 13, gradient(g, -14, 0, 14, 0, '#152abc', '#538dff', '#1747d6', '#092793'));
    circle(g, 0, 0, 83, gradient(g, -67, -46, 62, 52, '#76eafa', '#2659ee', '#1c3886'));
    circle(g, 0, -3, 75, gradient(g, -60, -41, 52, 42, 'white', '#81b9ff', '#4065ff', '#8fe7ff'));
    circle(g, 0, -3, 68, gradient(g, -58, -41, 39, 48, '#ffffffdb', '#2eddff45', '#fff9'));
    g.strokeStyle = 'white';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, -3, 58, 3.26, 4.24);
    g.stroke();
  } else {
    g.translate(112 + 13 * sin(t * 1.4), -8 + 10 * sin(t * 2));
    g.rotate(0.54 + 0.08 * cos(t));
    rect(g, -17, -145, 34, 237, 12, gradient(g, -17, 0, 17, 0, '#002698', '#5195ff', '#1745db', '#0a2093'));
    rect(g, -17, -116, 34, 9, 2, '#9bfcff');
    g.beginPath();
    g.moveTo(-16, 88);
    g.lineTo(0, 143);
    g.lineTo(16, 88);
    g.closePath();
    g.fillStyle = gradient(g, -16, 0, 16, 0, '#6896cc', '#fff', '#31bcf2');
    g.fill();
    circle(g, 0, 142, 4, '#122eb3');
  }
  g.restore();
}

// Stacked glass compute planes with a moving signal on the interconnects.
function compute(g, t, tilt) {
  const yaw = 0.68 + sin(t * 0.54) * 0.28 + tilt * 0.28;
  const c = cos(yaw),
    s = sin(yaw);
  const lift = 30 + 6 * sin(t * 1.5);
  for (let i = 3; i >= 0; i--) {
    const y = (i - 1.5) * lift * 1.63 - 8;
    g.save();
    g.transform(c, s * 0.46, -s, c * 0.46, 0, y);
    for (let dz = 9; dz >= 0; dz -= 3)
      rect(
        g,
        -120 + s * dz,
        -120 + c * dz,
        240,
        240,
        16,
        dz ? '#2259ce' : gradient(g, -115, -115, 121, 117, '#c9faff', '#62c6ff', '#4261e9'),
        '#d7f1ff',
      );
    for (let j = -90; j <= 90; j += 30) {
      rect(g, j, -113, 1.5, 226, 0.6, '#fff6');
      rect(g, -113, j, 226, 1.5, 0.6, '#fff6');
    }
    g.restore();
    if (i) {
      for (const x of [-101, 101])
        for (const z of [-101, 101]) {
          const u = x * c - z * s,
            v = y + (x * s + z * c) * 0.46;
          rect(g, u - 1.5, v - lift * 1.63, 3, lift * 1.63, 1, '#3c72e8a6');
          circle(g, u, v - ((t * 0.65 + i / 3) % 1) * lift * 1.63, 5, '#fff');
        }
    } else {
      g.transform(c, s * 0.46, -s, c * 0.46, 0, y);
      rect(g, -57, -57, 114, 114, 8, '#1744c6', 'white');
      for (let x = -33; x <= 33; x += 22)
        for (let z = -33; z <= 33; z += 22) circle(g, x, z, 6 + 2 * cos(t * 2 + (x + z) * 0.04), '#83f0ff');
    }
  }
}

function orbits({ point, bead, link }, t) {
  bead(point(0, 0, 0), 66, 1);
  for (let ring = 0; ring < 3; ring++) {
    let last;
    const angle = (ring * PI) / 3 + t * 0.09;
    for (let i = 0; i <= 108; i++) {
      const a = (i * tau) / 108 + t * 0.62 + ring * 1.4;
      const x = 155 * cos(a),
        y = 53 * sin(a);
      const p = point(x * cos(angle) - y * sin(angle), y * cos(angle) + x * sin(angle), 142 * sin(a));
      if (last) link(p, last, 2.2, ring + 1, 0.76);
      if (i % 36 === 0 && i < 108) bead(p, i ? 12 : 23, [2, 4, 1][ring]);
      last = p;
    }
  }
}

function plot({ point, bead, link }, surface, t) {
  if (surface) {
    const grid = [];
    for (let i = 0; i <= 26; i++) {
      const row = [];
      for (let j = 0; j <= 20; j++) {
        const y = 48 * sin(i * 0.255 + t) * cos(j * 0.235 + t * 0.27) + 19 * sin(j * 0.48 + t);
        const p = point((i - 13) * 13, y, (j - 10) * 13);
        if (i) link(p, grid[i - 1][j], 1.55, 1, 0.52);
        if (j) link(p, row[j - 1], 1.55, 2, 0.65);
        bead(p, 4.7, y > 20 ? 4 : y < -10 ? 2 : 1);
        row.push(p);
      }
      grid.push(row);
    }
  } else {
    // A projected grid gives the moving clusters depth without implying measured values.
    for (let j = -4; j <= 4; j++) {
      const u = j * 34;
      link(point(u, 105, -136), point(u, 105, 136), 1.5, 1, 0.35);
      link(point(-136, 105, u), point(136, 105, u), 1.5, 1, 0.35);
    }
    for (let j = 0; j < 4; j++) {
      const a = j * PI * 0.5;
      for (let i = 0; i < 90; i++) {
        const u = i * 2.4,
          r = 54 * sqrt(i / 90);
        const v = point(
          96 * cos(a) + r * cos(u + t * 0.18),
          55 * sin(a) + r * sin(u + t * 0.18),
          81 * sin(a) + cos(i * 5.33 + t * 0.38) * r,
        );
        bead(v, i % 6 === 0 ? 8 : 5.7, [2, 1, 4, 3][j]);
      }
    }
  }
}

// Membrane contours are closed latitude curves in 3D, with independent
// orbital particles. The four states are illustrations, never measurements.
function cell({ point, bead, link }, t, step) {
  const phase = t * 0.72 + step * 1.3;
  bead(point(0, 0, 0), 63 + 4 * cos(phase), 4);
  for (let i = 0; i < 23; i++) {
    const a = i * 2.4 + t * 0.22,
      y = (i - 11) * 9;
    const r = sqrt(11600 - y * y);
    bead(point(r * cos(a), y, r * sin(a)), 6 + 8 * (1 + cos(a + i + phase)) * 0.5, i % 3 ? 2 : 1);
  }
  for (let i = 1; i < 25; i++) {
    const a = (PI * i) / 25;
    let last;
    for (let j = 0; j <= 64; j++) {
      const u = (tau * j) / 64;
      const r = 145 + 7 * sin(4 * a + phase) * cos(4 * u + phase) + 8 * sin(3 * a + phase * 0.52);
      const p = point(r * sin(a) * cos(u), r * cos(a), r * sin(a) * sin(u));
      const edge = 1 - Math.min(1, Math.abs(p[2]) / 146);
      if (last) link(p, last, 1.6, i % 2 ? 1 : 2, 0.18 + 0.66 * edge);
      if (j % 2 === 0 && j < 64) bead(p, 1.6 + 2.5 * edge, i % 4 ? 2 : 1, 0.25 + 0.7 * edge);
      last = p;
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4 + t * 0.43 + step;
    bead(point(209 * cos(a), 100 * sin(a * 2), 113 * sin(a)), i % 2 ? 7 : 12, i % 3 ? 3 : 4);
  }
}
function tissue({ point, bead, link }, t) {
  for (let i = 0; i < 3; i++) {
    for (let j = -5; j <= 5; j++)
      for (let k = -5; k <= 5; k++) {
        if (j * j + k * k > 27) continue;
        const y = (i - 1) * (76 + 10 * cos(t * 1.19)) + 8 * sin(j * 0.73 + k * 0.4 + t);
        const p = point(25 * j, y, 25 * k);
        bead(p, 11.5, (j * j + k * k < 9 ? [4, 1, 2] : [1, 2, 3])[i]);
        if (i > 0 && j * j + k * k === 25) link(p, point(j * 25, y - 76, k * 25), 1.75, 1, 0.38);
      }
  }
}
function molecule({ point, bead, link }, t) {
  const center = point(0, 0, 0);
  bead(center, 41, 1);
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3 + 0.3;
    const r = 104 + 8 * cos(t + i);
    const end = point(r * cos(a), r * sin(a), 72 * cos(i * PI));
    link(center, end, 13, 5, 0.95);
    bead(end, 25, i % 2 ? 2 : 4);
    for (let j = -1; j <= 1; j += 2) {
      const next = point(
        r * cos(a) + 61 * cos(a + j * 0.62),
        r * sin(a) + 45 * sin(a + j * 0.62),
        94 * cos(i * PI) + 34 * j,
      );
      link(end, next, 7, 3, 0.92);
      bead(next, 15, j === 1 ? 3 : 1);
    }
  }
}

export function drawScene(g, materials, scene, t, tilt, step) {
  g.save();
  g.translate(320, 152);
  g.scale(0.77, 0.77);
  shadow(g, 165, 201);
  g.translate(0, 5 * sin(t * 1.44));
  if (['literature', 'writing', 'project'].includes(scene)) {
    folios(g, scene, t, tilt);
  } else if (scene === 'data') {
    compute(g, t, tilt);
  } else {
    const yaw =
      { models: 0.25 * sin(t * 0.42), surface: 0.46 + 0.35 * sin(t * 0.46), cell: t * 0.27 + step * 0.49 }[
        scene
      ] ?? t * 0.29 + 0.36;
    const pitch = { figures: -0.32, surface: -0.53, omics: -0.55, cell: 0.49 + step * 0.35 }[scene] ?? 0.19;
    const camera = projector(g, materials, yaw + tilt * 0.3, pitch);
    if (scene === 'models') orbits(camera, t);
    if (scene === 'surface' || scene === 'figures') plot(camera, scene === 'surface', t);
    if (scene === 'cell') cell(camera, t, step);
    if (scene === 'omics') tissue(camera, t);
    if (scene === 'molecule') {
      g.scale(0.89, 0.89);
      molecule(camera, t);
    }
    camera.render();
  }
  g.restore();
}
