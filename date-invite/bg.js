// Фон: падающие 3D-сердечки (розовый режим) и галактика-сердце из частиц (финал).
import * as THREE from 'three';
import { heartGeometry } from './objects.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createBackground(canvas) {
  // фон на весь экран: на телефоне без сглаживания и с меньшим разрешением, чтобы не тормозило
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: devicePixelRatio < 2 });
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 600 ? 1.25 : 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
  camera.position.set(0, 0, 18);

  scene.add(new THREE.HemisphereLight('#ffffff', '#ffb3c8', 2.2));
  const dir = new THREE.DirectionalLight('#ffffff', 2);
  dir.position.set(4, 8, 10);
  scene.add(dir);

  /* ---------- падающие сердечки ---------- */
  const COUNT = innerWidth < 600 ? 26 : 44;
  const hearts = new THREE.InstancedMesh(
    heartGeometry(0.5, 0.25),
    new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2 }),
    COUNT,
  );
  const palette = ['#ff4d6d', '#ff7fa3', '#ffb3c8', '#ff9ad5', '#c77dff', '#ffffff'].map((c) => new THREE.Color(c));
  const items = [];
  for (let i = 0; i < COUNT; i++) {
    items.push({
      x: (Math.random() - 0.5) * 34, y: (Math.random() - 0.5) * 26, z: -Math.random() * 14,
      s: 0.5 + Math.random() * 0.9, v: 0.6 + Math.random() * 1.2,
      rx: Math.random() * 6, ry: Math.random() * 6, vr: (Math.random() - 0.5) * 1.6, ph: Math.random() * 6,
    });
    hearts.setColorAt(i, palette[i % palette.length]);
  }
  scene.add(hearts);
  const dummy = new THREE.Object3D();

  /* ---------- галактика-сердце ---------- */
  const galaxy = new THREE.Group();
  galaxy.visible = false;
  scene.add(galaxy);

  const dot = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.25, 'rgba(255,190,220,.9)');
    grd.addColorStop(1, 'rgba(255,60,140,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const pmat = (size, color) => new THREE.PointsMaterial({
    size, map: dot, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    ...(color ? { color } : { vertexColors: true }),
  });

  // объёмное сердце: точки внутри кривой x=16sin³t, y=13cos t−5cos2t−2cos3t−cos4t
  const HN = 6000;
  const hp = new Float32Array(HN * 3), hc = new Float32Array(HN * 3);
  const cA = new THREE.Color('#ff2e6e'), cB = new THREE.Color('#ffd1e6'), tmp = new THREE.Color();
  for (let i = 0; i < HN; i++) {
    const t = Math.random() * Math.PI * 2;
    const edge = i < HN * 0.55;
    const k = edge ? 1 + (Math.random() - 0.5) * 0.06 : Math.pow(Math.random(), 0.6);
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    hp[i * 3] = x * 0.2 * k;
    hp[i * 3 + 1] = y * 0.2 * k + 0.6;
    hp[i * 3 + 2] = (Math.random() - 0.5) * 1.6 * (1 - k * 0.6);
    tmp.copy(cA).lerp(cB, edge ? Math.random() * 0.4 : 0.5 + Math.random() * 0.5);
    hc.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const hgeo = new THREE.BufferGeometry();
  hgeo.setAttribute('position', new THREE.BufferAttribute(hp, 3));
  hgeo.setAttribute('color', new THREE.BufferAttribute(hc, 3));
  const heartPts = new THREE.Points(hgeo, pmat(0.16));
  heartPts.position.y = 2.2;
  galaxy.add(heartPts);

  // вихрь-диск под сердцем
  const DN = 9000;
  const dp = new Float32Array(DN * 3), dc = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) {
    const r = 0.8 + Math.pow(Math.random(), 1.5) * 13;
    const arm = (i % 3) * ((Math.PI * 2) / 3);
    const a = arm + r * 0.45 + (Math.random() - 0.5) * 0.9;
    dp[i * 3] = Math.cos(a) * r;
    dp[i * 3 + 1] = (Math.random() - 0.5) * 0.25;
    dp[i * 3 + 2] = Math.sin(a) * r;
    tmp.set('#ff5aa5').lerp(new THREE.Color('#7b3cff'), Math.min(1, r / 13) * Math.random());
    dc.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  const dgeo = new THREE.BufferGeometry();
  dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dgeo.setAttribute('color', new THREE.BufferAttribute(dc, 3));
  const disc = new THREE.Points(dgeo, pmat(0.1));
  disc.position.y = -3.2;
  galaxy.add(disc);

  // звёзды
  const SN = 1500;
  const sp = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) sp.set([(Math.random() - 0.5) * 90, (Math.random() - 0.5) * 60, -10 - Math.random() * 50], i * 3);
  const sgeo = new THREE.BufferGeometry();
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  galaxy.add(new THREE.Points(sgeo, pmat(0.18, '#ffd6ea')));

  // летающие надписи
  const labels = new THREE.Group();
  galaxy.add(labels);
  function makeLabel(text) {
    const c = document.createElement('canvas');
    const ctx = c.getContext('2d');
    const font = '700 64px Caveat, cursive';
    ctx.font = font;
    c.width = Math.ceil(ctx.measureText(text).width) + 40;
    c.height = 96;
    ctx.font = font;
    ctx.fillStyle = '#ffd6ea';
    ctx.shadowColor = '#ff3d8b';
    ctx.shadowBlur = 18;
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 20, 50);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    s.scale.set(c.width / 96 * 0.9, 0.9, 1);
    return s;
  }
  function setLabels(list) {
    labels.clear();
    list.forEach((t, i) => {
      const s = makeLabel(t);
      const a = (i / list.length) * Math.PI * 2;
      const narrow = innerWidth < innerHeight;
      s.userData = { a, r: (narrow ? 4.2 : 6.5) + (i % 2) * (narrow ? 0.8 : 1.6), y: -2.2 + (i % 3) * 0.9 };
      if (narrow) s.scale.multiplyScalar(0.8);
      labels.add(s);
    });
  }

  /* ---------- режимы ---------- */
  let mode = 'pink';
  function setMode(m) {
    mode = m;
    hearts.visible = m === 'pink';
    galaxy.visible = m === 'night';
    camera.position.set(0, m === 'night' ? 3 : 0, m === 'night' ? 20 : 18);
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 62 : 50;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  let burst = 0;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (mode === 'pink') {
      items.forEach((it, i) => {
        if (!reduced) {
          it.y -= it.v * dt * (1 + burst * 3);
          it.rx += it.vr * dt;
          it.ry += it.vr * dt * 0.7;
        }
        if (it.y < -15) { it.y = 15; it.x = (Math.random() - 0.5) * 34; }
        dummy.position.set(it.x + Math.sin(t * 0.8 + it.ph) * 0.6, it.y, it.z);
        dummy.rotation.set(it.rx * 0.3, it.ry, Math.sin(t + it.ph) * 0.3);
        dummy.scale.setScalar(it.s);
        dummy.updateMatrix();
        hearts.setMatrixAt(i, dummy.matrix);
      });
      hearts.instanceMatrix.needsUpdate = true;
      burst = Math.max(0, burst - dt);
    } else {
      const sp = reduced ? 0 : 1;
      disc.rotation.y -= dt * 0.25 * sp;
      heartPts.rotation.y = Math.sin(t * 0.5) * 0.5 * sp;
      heartPts.scale.setScalar(1 + Math.sin(t * 3) * 0.035 * sp);
      labels.children.forEach((s) => {
        const a = s.userData.a + t * 0.25 * sp;
        s.position.set(Math.cos(a) * s.userData.r, s.userData.y + Math.sin(t + s.userData.a) * 0.3, Math.sin(a) * s.userData.r);
      });
      camera.position.x = Math.sin(t * 0.12) * 4 * sp;
      camera.lookAt(0, 0.5, 0);
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame();

  return { setMode, setLabels, burst: () => (burst = 1.5) };
}
