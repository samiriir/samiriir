// Процедурные 3D-объекты для свидания: всё построено из примитивов Three.js.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const M = (color, o = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.35, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
};
// детерминированный «рандом», чтобы модели выглядели одинаково при каждой загрузке
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

export function heartShape(scale = 1) {
  const s = new THREE.Shape();
  const p = (x, y) => [x * scale, y * scale];
  s.moveTo(...p(0, -1));
  s.bezierCurveTo(...p(-0.5, -0.6), ...p(-1.2, -0.1), ...p(-1.2, 0.4));
  s.bezierCurveTo(...p(-1.2, 1.1), ...p(-0.3, 1.2), ...p(0, 0.7));
  s.bezierCurveTo(...p(0.3, 1.2), ...p(1.2, 1.1), ...p(1.2, 0.4));
  s.bezierCurveTo(...p(1.2, -0.1), ...p(0.5, -0.6), ...p(0, -1));
  return s;
}
export function heartGeometry(scale = 1, depth = 0.5) {
  const g = new THREE.ExtrudeGeometry(heartShape(scale), {
    depth, bevelEnabled: true, bevelThickness: 0.22 * scale, bevelSize: 0.18 * scale,
    bevelSegments: 8, curveSegments: 32,
  });
  g.center();
  return g;
}

function heart() {
  const g = new THREE.Group();
  g.add(mesh(heartGeometry(1, 0.5), M('#ff3d68', { clearcoat: 1, roughness: 0.25 })));
  return g;
}

/* ---------------- места ---------------- */
function popcorn() {
  const g = new THREE.Group();
  const c = document.createElement('canvas');
  c.width = 256; c.height = 8;
  const ctx = c.getContext('2d');
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#e8253f'; ctx.fillRect(i * 32, 0, 32, 8); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const bucket = mesh(new THREE.CylinderGeometry(0.95, 0.65, 1.7, 48, 1, true),
    M('#ffffff', { map: tex, side: THREE.DoubleSide, clearcoat: 0.3 }), 0, 0, 0);
  g.add(bucket);
  g.add(mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.04, 48), M('#e8253f'), 0, -0.85, 0));
  const r = rng(7);
  const kernel = new THREE.IcosahedronGeometry(0.17, 1);
  const kmat = M('#fff1c9', { roughness: 0.8, clearcoat: 0.1, flatShading: true });
  for (let i = 0; i < 70; i++) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.95;
    const y = 0.8 + (1 - rad) * 0.5 + r() * 0.2;
    const k = mesh(kernel, kmat, Math.cos(a) * rad, y, Math.sin(a) * rad);
    k.scale.setScalar(0.8 + r() * 0.6);
    k.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(k);
  }
  return g;
}

function cocktail() {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', transmission: 0.9, roughness: 0.05, thickness: 0.1,
    transparent: true, opacity: 0.45, side: THREE.DoubleSide,
  });
  g.add(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.06, 48), glass, 0, 0.03, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 16), glass, 0, 0.65, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.05, 0.03, 1.05, 48, 1, true), glass, 0, 1.25 + 0.525, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.86, 0.03, 0.86, 48), M('#ff4f8b', { transparent: true, opacity: 0.88, clearcoat: 1, roughness: 0.1 }), 0, 1.25 + 0.43, 0));
  const cherry = mesh(new THREE.SphereGeometry(0.17, 24, 16), M('#c8102e', { clearcoat: 1, roughness: 0.15 }), 0.35, 2.0, 0.1);
  g.add(cherry);
  const stem = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8), M('#4d7c2a'), 0.42, 2.25, 0.1);
  stem.rotation.z = -0.4;
  g.add(stem);
  const lemon = mesh(new THREE.TorusGeometry(0.28, 0.08, 12, 32), M('#ffd84a'), -0.85, 2.25, 0);
  lemon.rotation.y = Math.PI / 2;
  g.add(lemon);
  return g;
}

function gamepad() {
  const g = new THREE.Group();
  const body = M('#2d2f3a', { roughness: 0.35, clearcoat: 0.8 });
  g.add(mesh(new RoundedBoxGeometry(2.4, 0.5, 1.15, 6, 0.24), body));
  [-1, 1].forEach((s) => {
    const grip = mesh(new THREE.CapsuleGeometry(0.42, 0.75, 8, 20), body, s * 0.98, -0.03, 0.55);
    grip.rotation.x = Math.PI / 2;
    grip.rotation.y = s * 0.45;
    g.add(grip);
    const stick = mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.22, 32), M('#1b1c23'), s * 0.45, 0.33, 0.32);
    g.add(stick);
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 32), M('#3b3e4d'), s * 0.45, 0.46, 0.32));
  });
  const dmat = M('#1b1c23');
  g.add(mesh(new THREE.BoxGeometry(0.42, 0.08, 0.13), dmat, -0.85, 0.28, -0.12));
  g.add(mesh(new THREE.BoxGeometry(0.13, 0.08, 0.42), dmat, -0.85, 0.28, -0.12));
  const cols = ['#4fd1c5', '#ff5d73', '#ff9ad5', '#9f7aea'];
  [[0, -0.22], [0.22, 0], [0, 0.22], [-0.22, 0]].forEach(([dx, dz], i) =>
    g.add(mesh(new THREE.SphereGeometry(0.09, 20, 14), M(cols[i], { clearcoat: 1, roughness: 0.2 }), 0.85 + dx, 0.27, -0.12 + dz)));
  g.add(mesh(new RoundedBoxGeometry(0.7, 0.04, 0.4, 2, 0.02), M('#3b3e4d'), 0, 0.26, -0.2));
  return g;
}

function tree() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.3, 12), M('#8a5a3b', { roughness: 0.9, clearcoat: 0 }), 0, 0.65, 0));
  const leaf = M('#6cc070', { flatShading: true, roughness: 0.7, clearcoat: 0.2 });
  [[0, 1.75, 0, 0.85], [-0.55, 1.45, 0.2, 0.6], [0.6, 1.5, -0.1, 0.62], [0.1, 2.35, 0.1, 0.55]].forEach(([x, y, z, r]) =>
    g.add(mesh(new THREE.IcosahedronGeometry(r, 1), leaf, x, y, z)));
  g.add(mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.08, 48), M('#a7e08f', { roughness: 0.9, clearcoat: 0 }), 0, 0, 0));
  const balloon = mesh(heartGeometry(0.28, 0.12), M('#ff3d68', { clearcoat: 1, roughness: 0.2 }), 1.0, 2.6, 0.4);
  g.add(balloon);
  const string = mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.6, 6), M('#ffffff'), 0.9, 1.75, 0.4);
  string.rotation.z = 0.12;
  g.add(string);
  return g;
}

function bowling() {
  const g = new THREE.Group();
  const pts = [[0, 0], [0.28, 0], [0.36, 0.25], [0.38, 0.6], [0.3, 0.95], [0.17, 1.25], [0.16, 1.45], [0.24, 1.7], [0.2, 1.92], [0.0, 2.0]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const pinGeo = new THREE.LatheGeometry(pts, 48);
  const pinMat = M('#ffffff', { clearcoat: 1, roughness: 0.2 });
  [[-0.35, -0.2], [0.35, -0.2], [0, 0.35]].forEach(([x, z]) => {
    g.add(mesh(pinGeo, pinMat, x, 0, z));
    const ring = mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 32), M('#e8253f'), x, 1.32, z);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  });
  const ball = mesh(new THREE.SphereGeometry(0.55, 48, 32), M('#6b2fbf', { clearcoat: 1, roughness: 0.15, metalness: 0.1 }), 0.9, 0.55, 0.7);
  g.add(ball);
  [[0.15, 0.32], [-0.12, 0.35], [0.02, 0.12]].forEach(([dx, dy]) => {
    const h = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.1, 16), M('#1a0b2e'), 0.9 + dx, 0.55 + dy, 0.7 + 0.5);
    h.rotation.x = Math.PI / 2;
    g.add(h);
  });
  return g;
}

function mic() {
  const g = new THREE.Group();
  const handle = mesh(new THREE.CylinderGeometry(0.16, 0.1, 1.6, 32), M('#2d2f3a', { clearcoat: 1, roughness: 0.25 }), 0, 0.8, 0);
  g.add(handle);
  const ring = mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 32), M('#ffc65c', { metalness: 0.8, roughness: 0.25 }), 0, 1.62, 0);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  g.add(mesh(new THREE.SphereGeometry(0.42, 40, 28), M('#c9ccd6', { metalness: 0.9, roughness: 0.35 }), 0, 1.95, 0));
  g.add(mesh(new THREE.SphereGeometry(0.43, 18, 12), new THREE.MeshBasicMaterial({ color: '#7d8191', wireframe: true }), 0, 1.95, 0));
  g.add(mesh(new THREE.SphereGeometry(0.05, 12, 8), M('#ff3d68', { emissive: '#ff3d68', emissiveIntensity: 0.6 }), 0, 1.1, 0.14));
  g.rotation.z = -0.25;
  return g;
}

/* ---------------- еда ---------------- */
function pizza() {
  const g = new THREE.Group();
  const theta = Math.PI * 2 * 0.86;
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.45, 0.2, 64, 1, false, 0, theta), M('#e3a157', { roughness: 0.85, clearcoat: 0.05 })));
  g.add(mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.06, 64, 1, false, 0.02, theta - 0.04), M('#ffd166', { roughness: 0.55 }), 0, 0.12, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.36, 1.36, 0.04, 64, 1, false, 0.01, theta - 0.02), M('#d9412b', { roughness: 0.7 }), 0, 0.1, 0));
  const r = rng(3);
  const pep = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 28);
  const pepMat = M('#b3202b', { roughness: 0.5 });
  const basil = M('#3f9b49', { roughness: 0.6 });
  let n = 0;
  for (let i = 0; i < 80 && n < 13; i++) {
    const a = 0.2 + r() * (theta - 0.4), rad = 0.25 + r() * 0.85;
    const x = rad * Math.sin(a), z = rad * Math.cos(a);
    const ok = g.children.slice(3).every((c) => c.position.distanceTo(new THREE.Vector3(x, 0.17, z)) > 0.38);
    if (!ok) continue;
    g.add(mesh(pep, pepMat, x, 0.17, z));
    n++;
  }
  for (let i = 0; i < 7; i++) {
    const a = 0.2 + r() * (theta - 0.4), rad = 0.3 + r() * 0.8;
    const b = mesh(new THREE.SphereGeometry(0.1, 12, 8), basil, rad * Math.sin(a), 0.18, rad * Math.cos(a));
    b.scale.set(1.4, 0.25, 0.8);
    b.rotation.y = r() * 3;
    g.add(b);
  }
  return g;
}

function burger() {
  const g = new THREE.Group();
  const bun = M('#d98a3a', { roughness: 0.55, clearcoat: 0.5 });
  g.add(mesh(new THREE.CylinderGeometry(1.25, 1.12, 0.34, 48), bun, 0, 0, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.32, 1.3, 0.32, 48), M('#5a3221', { roughness: 0.85, clearcoat: 0.1 }), 0, 0.33, 0));
  const cheese = mesh(new THREE.BoxGeometry(2.1, 0.06, 2.1), M('#ffbf2e', { roughness: 0.4 }), 0, 0.52, 0);
  cheese.rotation.y = Math.PI / 4;
  g.add(cheese);
  g.add(mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 48), M('#e3342f', { roughness: 0.4 }), 0, 0.62, 0));
  // волнистый салат
  const lg = new THREE.CylinderGeometry(1.4, 1.4, 0.07, 96);
  const pos = lg.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const a = Math.atan2(z, x);
    if (Math.hypot(x, z) > 1.3) pos.setY(i, pos.getY(i) + Math.sin(a * 14) * 0.06);
  }
  lg.computeVertexNormals();
  g.add(mesh(lg, M('#7cc25b', { roughness: 0.5 }), 0, 0.72, 0));
  const top = mesh(new THREE.SphereGeometry(1.3, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), bun, 0, 0.76, 0);
  top.scale.y = 0.72;
  g.add(top);
  const r = rng(11);
  const seed = new THREE.SphereGeometry(0.06, 10, 6);
  const sm = M('#fff4d6', { roughness: 0.6 });
  for (let i = 0; i < 26; i++) {
    const t = r() * 1.1, p = r() * Math.PI * 2;
    const s = mesh(seed, sm, Math.sin(t) * Math.cos(p) * 1.3, 0.76 + Math.cos(t) * 1.3 * 0.72, Math.sin(t) * Math.sin(p) * 1.3);
    s.scale.set(1.6, 0.8, 1);
    s.lookAt(0, -2, 0);
    g.add(s);
  }
  return g;
}

function club() {
  const g = new THREE.Group();
  const tri = new THREE.Shape();
  tri.moveTo(-1.2, -0.9); tri.lineTo(1.2, -0.9); tri.lineTo(-1.2, 1.3); tri.lineTo(-1.2, -0.9);
  const layer = (h, color, y, inset = 0, o = {}) => {
    const geo = new THREE.ExtrudeGeometry(tri, { depth: h, bevelEnabled: true, bevelSize: 0.06 + inset, bevelThickness: 0.04, bevelSegments: 3 });
    geo.rotateX(-Math.PI / 2);
    const m = mesh(geo, M(color, o), 0, y, 0);
    g.add(m);
  };
  const bread = { roughness: 0.75, clearcoat: 0.1 };
  let y = 0;
  const seq = [
    [0.26, '#f2d49b', bread], [0.08, '#7cc25b'], [0.1, '#f59aa8'], [0.05, '#ffc93c'],
    [0.26, '#f2d49b', bread], [0.08, '#e3342f'], [0.1, '#f7b26a'], [0.08, '#7cc25b'],
    [0.26, '#f2d49b', bread],
  ];
  seq.forEach(([h, c, o], i) => { layer(h, c, y, i % 4 === 0 ? 0 : 0.03, o || {}); y += h + 0.08; });
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.3, 8), M('#e9cf9e'), -0.4, y - 0.6, 0.0));
  g.add(mesh(new THREE.SphereGeometry(0.17, 24, 16), M('#6f8f2e', { clearcoat: 1, roughness: 0.2 }), -0.4, y + 0.45, 0.0));
  g.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), M('#d9412b'), -0.4, y + 0.45, 0.15));
  return g;
}

function sushi() {
  const g = new THREE.Group();
  const board = mesh(new RoundedBoxGeometry(3, 0.2, 1.3, 4, 0.06), M('#c8955f', { roughness: 0.8, clearcoat: 0.1 }), 0, -0.1, 0);
  g.add(board);
  [-0.9, 0, 0.9].forEach((x, i) => {
    g.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.55, 40), M('#1f2d23', { roughness: 0.6 }), x, 0.28, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 40), M('#fbf7ee', { roughness: 0.9, clearcoat: 0 }), x, 0.56, 0));
    g.add(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24), M(i === 1 ? '#7cc25b' : '#ff8552', { clearcoat: 1, roughness: 0.2 }), x, 0.58, 0));
  });
  [-0.06, 0.06].forEach((dz, i) => {
    const st = mesh(new THREE.CylinderGeometry(0.03, 0.05, 2.6, 10), M('#c0392b', { clearcoat: 1 }), 0.1, 0.22 + i * 0.05, 0.75 + dz);
    st.rotation.z = Math.PI / 2 - 0.08;
    g.add(st);
  });
  return g;
}

function pasta() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.6, 1.2, 0.14, 64), M('#ffffff', { clearcoat: 1, roughness: 0.15 })));
  const noodle = M('#f6cf6b', { roughness: 0.45 });
  const r = rng(5);
  for (let i = 0; i < 6; i++) {
    const k = mesh(new THREE.TorusKnotGeometry(0.5, 0.05, 180, 10, 2 + (i % 3), 3 + (i % 2)), noodle, (r() - 0.5) * 0.6, 0.35 + i * 0.03, (r() - 0.5) * 0.6);
    k.scale.y = 0.45;
    k.rotation.set(r() * 0.4, r() * 6, r() * 0.4);
    g.add(k);
  }
  const sauce = mesh(new THREE.SphereGeometry(0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M('#c8321f', { roughness: 0.5 }), 0, 0.45, 0);
  sauce.scale.y = 0.35;
  g.add(sauce);
  [[0.3, 0.2], [-0.35, 0.15], [0.05, -0.38]].forEach(([x, z]) =>
    g.add(mesh(new THREE.IcosahedronGeometry(0.2, 2), M('#6b3a24', { roughness: 0.9, clearcoat: 0, flatShading: true }), x, 0.62, z)));
  const leaf = mesh(new THREE.SphereGeometry(0.15, 12, 8), M('#3f9b49'), 0.05, 0.78, 0.05);
  leaf.scale.set(1.5, 0.3, 0.8);
  g.add(leaf);
  return g;
}

function shawarma() {
  const g = new THREE.Group();
  const wrap = mesh(new THREE.CylinderGeometry(0.55, 0.42, 2.2, 40), M('#ecc58a', { roughness: 0.8, clearcoat: 0.1 }), 0, 0, 0);
  g.add(wrap);
  g.add(mesh(new THREE.CylinderGeometry(0.58, 0.45, 1.2, 40, 1, true), M('#d9dde6', { metalness: 1, roughness: 0.3, side: THREE.DoubleSide }), 0, -0.5, 0));
  const r = rng(9);
  const cols = ['#7cc25b', '#e3342f', '#8a4b2c', '#fff4e0', '#8a4b2c'];
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2, rad = r() * 0.45;
    const b = mesh(new THREE.IcosahedronGeometry(0.11 + r() * 0.07, 0), M(cols[i % cols.length], { flatShading: true }), Math.cos(a) * rad, 1.1 + r() * 0.25, Math.sin(a) * rad);
    b.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(b);
  }
  g.rotation.z = 0.35;
  return g;
}

/* ---------------- десерты ---------------- */
function icecream() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.62, 0.03, 1.6, 32), M('#d99b54', { roughness: 0.8, clearcoat: 0.1, flatShading: true }), 0, 0, 0));
  [['#ff9ab5', 0.95], ['#a8e6cf', 1.6], ['#7b4a35', 2.2]].forEach(([c, y], i) =>
    g.add(mesh(new THREE.SphereGeometry(0.62 - i * 0.06, 40, 28), M(c, { roughness: 0.6, clearcoat: 0.3 }), (i - 1) * 0.06, y, 0)));
  g.add(mesh(new THREE.SphereGeometry(0.15, 24, 16), M('#c8102e', { clearcoat: 1, roughness: 0.1 }), 0, 2.78, 0));
  return g;
}

function donut() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.TorusGeometry(0.85, 0.42, 32, 64), M('#e0a35f', { roughness: 0.7, clearcoat: 0.1 })));
  const icing = mesh(new THREE.TorusGeometry(0.85, 0.43, 32, 64, Math.PI * 2), M('#ff7fae', { clearcoat: 1, roughness: 0.2 }), 0, 0, 0.09);
  icing.scale.set(1.01, 1.01, 0.75);
  g.add(icing);
  const r = rng(21);
  const cols = ['#ffffff', '#ffd84a', '#7fd6b8', '#7c5cff', '#2b1335'];
  for (let i = 0; i < 46; i++) {
    const a = r() * Math.PI * 2, t = (r() - 0.5) * 1.6;
    const R = 0.85 + Math.cos(t) * 0.43;
    const s = mesh(new THREE.CapsuleGeometry(0.03, 0.1, 4, 8), M(cols[i % cols.length]), Math.cos(a) * R, Math.sin(a) * R, 0.09 + Math.sin(Math.abs(t)) * 0.38 + 0.08);
    s.rotation.set(r() * 3, r() * 3, r() * 3);
    g.add(s);
  }
  g.rotation.x = -1.1;
  return g;
}

function cheesecake() {
  const g = new THREE.Group();
  const th = Math.PI / 3;
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.18, 48, 1, false, 0, th), M('#b77b45', { roughness: 0.9, clearcoat: 0 }), 0, 0, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.85, 48, 1, false, 0, th), M('#fff1d6', { roughness: 0.6, clearcoat: 0.2 }), 0, 0.52, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 48, 1, false, 0, th), M('#d7263d', { clearcoat: 1, roughness: 0.1 }), 0, 1.0, 0));
  const berry = mesh(new THREE.ConeGeometry(0.2, 0.36, 20), M('#e8253f', { clearcoat: 1, roughness: 0.2 }), 0.55, 1.25, 0.9);
  berry.rotation.x = Math.PI;
  g.add(berry);
  g.add(mesh(new THREE.ConeGeometry(0.12, 0.08, 6), M('#4d9a3a'), 0.55, 1.45, 0.9));
  g.position.set(-0.4, 0, -0.6);
  const wrap = new THREE.Group();
  wrap.add(g);
  return wrap;
}

/* ---------------- когда ---------------- */
function clock() {
  const g = new THREE.Group();
  const face = mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.3, 64), M('#ffffff', { clearcoat: 1, roughness: 0.2 }));
  face.rotation.x = Math.PI / 2;
  g.add(face);
  const rim = mesh(new THREE.TorusGeometry(1.3, 0.12, 16, 64), M('#ff4d6d', { clearcoat: 1, roughness: 0.2 }));
  g.add(rim);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const d = mesh(new THREE.BoxGeometry(0.06, i % 3 ? 0.14 : 0.26, 0.04), M('#2b1335'), Math.sin(a) * 1.08, Math.cos(a) * 1.08, 0.17);
    d.rotation.z = -a;
    g.add(d);
  }
  const hour = new THREE.Group(), minute = new THREE.Group();
  hour.add(mesh(new THREE.BoxGeometry(0.1, 0.6, 0.05), M('#2b1335'), 0, 0.28, 0));
  minute.add(mesh(new THREE.BoxGeometry(0.06, 0.9, 0.05), M('#2b1335'), 0, 0.42, 0));
  hour.position.z = 0.19; minute.position.z = 0.22;
  hour.rotation.z = -Math.PI * 2 * (8 / 12);
  g.add(hour, minute);
  g.add(mesh(heartGeometry(0.12, 0.06), M('#ff4d6d'), 0, 0, 0.27));
  g.userData.tick = (t) => { minute.rotation.z = -t * 0.8; hour.rotation.z = -Math.PI * 2 * (8 / 12) - t * 0.066; };
  return g;
}

export const MODELS = {
  heart, popcorn, cocktail, gamepad, tree, bowling, mic,
  pizza, burger, club, sushi, pasta, shawarma,
  icecream, donut, cheesecake, clock,
};
