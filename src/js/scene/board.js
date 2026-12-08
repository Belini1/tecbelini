// Cena 3D: placa de circuito procedural com pulsos de luz correndo pelas trilhas.
// A câmera percorre 5 paradas conforme o progresso da rolagem (0 → 1).
// Three.js r170 (MIT) em vendor/three; HDRI CC0 do Poly Haven em assets/hdri.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const SIZE = 64;              // lado da placa em unidades
const TEX = 2048;             // resolução da textura da placa
const PX = TEX / SIZE;
const BG = 0x0b0a09;
const UP = new THREE.Vector3(0, 0, 1);

// Paradas da câmera: abertura, manutenção (chip), contratos (fileira de CIs),
// redes (rasante pelas trilhas) e impressão (vista de cima, como uma página).
const KEYS = [
  { pos: [0, 30, 34], look: [0, 0, 3] },
  { pos: [6.5, 8, 10.5], look: [0, 0.6, 0] },
  { pos: [-5, 7.5, 5], look: [-14, 0, -7] },
  { pos: [17, 2.3, 12], look: [0, 0.4, -12] },
  { pos: [0, 56, 7], look: [0, 0, 0] },
].map((k) => ({ pos: new THREE.Vector3(...k.pos), look: new THREE.Vector3(...k.look) }));

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export function createBoard(canvas, { quality = "high" } = {}) {
  const high = quality === "high";
  const rand = seeded(11);

  // ---------- Renderizador ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !high, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, high ? 1.5 : 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.022);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 300);

  scene.add(new THREE.HemisphereLight(0xfff1e0, 0x1a0f0c, 0.5));
  const key = new THREE.DirectionalLight(0xffe2c4, 1.7);
  key.position.set(-20, 30, 12);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7d93ff, 0.45);
  rim.position.set(25, 10, -25);
  scene.add(rim);
  const core = new THREE.PointLight(0xff3b30, 40, 26, 1.7);
  core.position.set(0, 2.4, 0);
  scene.add(core);

  // Reflexos realistas nos metais (HDRI CC0).
  let running = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load("assets/hdri/spiaggia_di_mondello_512.hdr", (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.4;
    hdr.dispose();
    pmrem.dispose();
    if (!running) render();
  });

  // ---------- Trilhas ----------
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const edge = SIZE / 2 - 1.5;
  const paths = [];
  for (let i = 0; i < 96; i++) {
    let x;
    let z;
    let d;
    if (i < 56) {
      // 14 trilhas saindo de cada lado do processador
      const side = i % 4;
      const off = (Math.floor(i / 4) - 6.5) * 0.48;
      d = dirs[side];
      x = d[0] ? d[0] * 3.95 : off;
      z = d[1] ? d[1] * 3.95 : off;
    } else {
      x = (rand() - 0.5) * SIZE * 0.85;
      z = (rand() - 0.5) * SIZE * 0.85;
      d = dirs[Math.floor(rand() * 4)];
    }
    const pts = [new THREE.Vector2(x, z)];
    const segs = 3 + Math.floor(rand() * 4);
    for (let s = 0; s < segs; s++) {
      const len = 2 + rand() * 9;
      x = clamp(x + d[0] * len, -edge, edge);
      z = clamp(z + d[1] * len, -edge, edge);
      pts.push(new THREE.Vector2(x, z));
      const turn = rand() < 0.5 ? 1 : -1;
      const nd = [-d[1] * turn, d[0] * turn];
      const diag = 0.8 + rand() * 1.6;
      x = clamp(x + (d[0] + nd[0]) * diag, -edge, edge);
      z = clamp(z + (d[1] + nd[1]) * diag, -edge, edge);
      pts.push(new THREE.Vector2(x, z));
      d = nd;
    }
    paths.push(pts);
  }

  // ---------- Textura da placa ----------
  const toPx = (v) => (v + SIZE / 2) * PX;
  const base = document.createElement("canvas");
  base.width = base.height = TEX;
  const g = base.getContext("2d");
  g.fillStyle = "#0d1310";
  g.fillRect(0, 0, TEX, TEX);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(255,255,255,${rand() * 0.03})`;
    g.fillRect(rand() * TEX, rand() * TEX, 2, 2);
  }
  const glow = document.createElement("canvas");
  glow.width = glow.height = TEX / 2;
  const gl2 = glow.getContext("2d");
  gl2.fillStyle = "#000";
  gl2.fillRect(0, 0, TEX / 2, TEX / 2);

  const strokePaths = (ctx, scale, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width * scale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const p of paths) {
      ctx.beginPath();
      p.forEach((pt, i) => {
        const px = toPx(pt.x) * (scale / PX);
        const pz = toPx(pt.y) * (scale / PX);
        if (i) ctx.lineTo(px, pz);
        else ctx.moveTo(px, pz);
      });
      ctx.stroke();
    }
  };
  strokePaths(g, PX, "#6a4826", 0.17);
  strokePaths(gl2, PX / 2, "#3d0f0b", 0.3);

  for (const p of paths) {
    const e = p[p.length - 1];
    g.fillStyle = "#a07a4c";
    g.beginPath();
    g.arc(toPx(e.x), toPx(e.y), 0.24 * PX, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#0d1310";
    g.beginPath();
    g.arc(toPx(e.x), toPx(e.y), 0.1 * PX, 0, Math.PI * 2);
    g.fill();
  }
  // Serigrafia
  g.fillStyle = "rgba(236,230,214,.5)";
  g.font = `600 ${0.5 * PX}px Archivo, sans-serif`;
  ["U1", "U2", "C14", "R7", "Q3", "J1", "L2", "C9", "R22", "U7", "D4", "C31", "R48", "U12"].forEach((t) => {
    g.fillText(t, toPx((rand() - 0.5) * 50), toPx((rand() - 0.5) * 50));
  });
  g.font = `700 ${0.8 * PX}px Archivo, sans-serif`;
  g.fillText("BELINI INFORMÁTICA · UBAÍRA-BA · REV 2026", toPx(-27), toPx(27.5));

  const map = new THREE.CanvasTexture(base);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const emissiveMap = new THREE.CanvasTexture(glow);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;

  const boardGeo = new THREE.PlaneGeometry(SIZE, SIZE);
  boardGeo.rotateX(-Math.PI / 2);
  const boardMat = new THREE.MeshStandardMaterial({
    map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 1, roughness: 0.6, metalness: 0.25,
  });
  scene.add(new THREE.Mesh(boardGeo, boardMat));

  // ---------- Componentes ----------
  const rb = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  const occupied = [{ x: 0, z: 0, r: 6 }];
  const place = (r, tries = 40, region) => {
    for (let t = 0; t < tries; t++) {
      const x = region ? region.x + (rand() - 0.5) * region.w : (rand() - 0.5) * SIZE * 0.8;
      const z = region ? region.z + (rand() - 0.5) * region.h : (rand() - 0.5) * SIZE * 0.8;
      if (occupied.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r)) {
        occupied.push({ x, z, r });
        return { x, z };
      }
    }
    return null;
  };

  // Processador central com a marca gravada
  const substrate = new THREE.Mesh(rb(7.4, 0.5, 7.4, 0.12), new THREE.MeshStandardMaterial({ color: 0x14171a, roughness: 0.5, metalness: 0.3 }));
  substrate.position.y = 0.25;
  const lidMat = new THREE.MeshStandardMaterial({ color: 0xbfc4cb, roughness: 0.26, metalness: 1 });
  const lid = new THREE.Mesh(rb(5.4, 0.32, 5.4, 0.18), lidMat);
  lid.position.y = 0.66;
  scene.add(substrate, lid);

  const lc = document.createElement("canvas");
  lc.width = lc.height = 512;
  const l = lc.getContext("2d");
  l.fillStyle = "rgba(30,32,36,.85)";
  l.textAlign = "center";
  l.font = "800 104px Archivo, sans-serif";
  l.fillText("BELINI", 256, 250);
  l.font = "600 34px Archivo, sans-serif";
  l.fillText("TI · UBAÍRA · BA", 256, 310);
  l.fillRect(96, 350, 320, 4);
  l.font = "500 26px Archivo, sans-serif";
  l.fillText("43.519.940/0001-02", 256, 400);
  const labelTex = new THREE.CanvasTexture(lc);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshStandardMaterial({ map: labelTex, transparent: true, roughness: 0.7, metalness: 0.5 }));
  label.rotation.x = -Math.PI / 2;
  label.position.y = 0.83;
  scene.add(label);

  const dummy = new THREE.Object3D();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd2a865, roughness: 0.3, metalness: 1 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xc8ccd2, roughness: 0.32, metalness: 1 });

  const cpuPins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.06, 0.55), gold, 56);
  for (let i = 0; i < 56; i++) {
    const side = i % 4;
    const off = (Math.floor(i / 4) - 6.5) * 0.48;
    const d = dirs[side];
    dummy.position.set(d[0] ? d[0] * 3.85 : off, 0.04, d[1] ? d[1] * 3.85 : off);
    dummy.rotation.set(0, d[0] ? Math.PI / 2 : 0, 0);
    dummy.updateMatrix();
    cpuPins.setMatrixAt(i, dummy.matrix);
  }
  scene.add(cpuPins);

  // Circuitos integrados: uma fileira organizada (parada "contratos") + avulsos
  const icSpots = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const spot = { x: -18 + c * 3.6, z: -10 + r * 2.8, rot: 0 };
    occupied.push({ x: spot.x, z: spot.z, r: 1.5 });
    icSpots.push(spot);
  }
  for (let i = 0; i < 10; i++) {
    const s = place(1.6);
    if (s) icSpots.push({ ...s, rot: rand() < 0.5 ? 0 : Math.PI / 2 });
  }
  const icBodies = new THREE.InstancedMesh(rb(2.4, 0.45, 1.5, 0.08), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.42, metalness: 0.2 }), icSpots.length);
  const icPins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.08, 0.42), silver, icSpots.length * 12);
  icSpots.forEach((s, i) => {
    dummy.position.set(s.x, 0.24, s.z);
    dummy.rotation.set(0, s.rot, 0);
    dummy.updateMatrix();
    icBodies.setMatrixAt(i, dummy.matrix);
    for (let p = 0; p < 12; p++) {
      const sideZ = p < 6 ? 0.88 : -0.88;
      const px = ((p % 6) - 2.5) * 0.38;
      const local = new THREE.Vector3(px, 0.05, sideZ).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.rot);
      dummy.position.set(s.x + local.x, local.y, s.z + local.z);
      dummy.rotation.set(0, s.rot, 0);
      dummy.updateMatrix();
      icPins.setMatrixAt(i * 12 + p, dummy.matrix);
    }
  });
  scene.add(icBodies, icPins);

  // Capacitores
  const capSpots = [];
  for (let i = 0; i < 18; i++) {
    const s = place(0.6);
    if (s) capSpots.push(s);
  }
  const capBody = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1.2, 28), new THREE.MeshStandardMaterial({ color: 0x1c2533, roughness: 0.35, metalness: 0.45 }), capSpots.length);
  const capTop = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.47, 0.47, 0.03, 28), silver, capSpots.length);
  capSpots.forEach((s, i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(s.x, 0.6, s.z);
    dummy.updateMatrix();
    capBody.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 1.215;
    dummy.updateMatrix();
    capTop.setMatrixAt(i, dummy.matrix);
  });
  scene.add(capBody, capTop);

  // Resistores SMD
  const resCount = high ? 90 : 50;
  const res = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.16, 0.28), new THREE.MeshStandardMaterial({ color: 0x1a1a1b, roughness: 0.5 }), resCount);
  for (let i = 0; i < resCount; i++) {
    const s = place(0.35, 20) || { x: 40, z: 40 };
    dummy.position.set(s.x, 0.08, s.z);
    dummy.rotation.set(0, rand() < 0.5 ? 0 : Math.PI / 2, 0);
    dummy.updateMatrix();
    res.setMatrixAt(i, dummy.matrix);
  }
  scene.add(res);

  // ---------- Pulsos de luz ----------
  const routes = paths.map((p) => {
    const pts = p.map((v) => new THREE.Vector3(v.x, 0.07, v.y));
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
    return { pts, lens, total: lens[lens.length - 1] };
  }).filter((r) => r.total > 1);

  const COUNT = high ? 190 : 100;
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), COUNT);
  const red = new THREE.Color(3.2, 0.45, 0.32);
  const amber = new THREE.Color(2.8, 1.35, 0.45);
  const cold = new THREE.Color(1.6, 1.9, 2.6);
  const state = [];
  for (let i = 0; i < COUNT; i++) {
    const route = Math.floor(rand() * routes.length);
    state.push({ route, d: rand() * routes[route].total, speed: 2.5 + rand() * 4.5, dir: rand() < 0.65 ? 1 : -1, len: 2.5 + rand() * 4 });
    const r = rand();
    pulses.setColorAt(i, r < 0.62 ? red : r < 0.92 ? amber : cold);
  }
  pulses.frustumCulled = false;
  scene.add(pulses);

  const tmp = new THREE.Vector3();
  const segDir = new THREE.Vector3();
  function placePulse(i, s) {
    const r = routes[s.route];
    const dist = s.dir > 0 ? s.d : r.total - s.d;
    let k = 1;
    while (k < r.lens.length - 1 && r.lens[k] < dist) k++;
    const a = r.pts[k - 1];
    const b = r.pts[k];
    const t = (dist - r.lens[k - 1]) / Math.max(r.lens[k] - r.lens[k - 1], 1e-4);
    tmp.lerpVectors(a, b, clamp(t, 0, 1));
    segDir.subVectors(b, a).normalize().multiplyScalar(s.dir);
    dummy.position.copy(tmp);
    dummy.quaternion.setFromUnitVectors(UP, segDir);
    dummy.scale.set(1, 1, s.len);
    dummy.updateMatrix();
    pulses.setMatrixAt(i, dummy.matrix);
  }

  // ---------- Pós-processamento (só em telas grandes) ----------
  let composer = null;
  let bloom = null;
  if (high) {
    const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    composer = new EffectComposer(renderer, rt);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.95, 0.55, 0.92);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  // ---------- Estado e quadro ----------
  let target = 0;
  let prog = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const wantPos = new THREE.Vector3();
  const wantLook = new THREE.Vector3();

  function pose(p, outPos, outLook) {
    const s = clamp(p, 0, 1) * (KEYS.length - 1);
    const i = Math.min(Math.floor(s), KEYS.length - 2);
    const t = ease(s - i);
    outPos.lerpVectors(KEYS[i].pos, KEYS[i + 1].pos, t);
    outLook.lerpVectors(KEYS[i].look, KEYS[i + 1].look, t);
    return s;
  }
  const weight = (s, i) => Math.max(0, 1 - Math.abs(s - i));

  pose(0, camPos, camLook);

  // Voo de entrada (depois da abertura): desce em espiral do alto até a primeira parada.
  const Y = new THREE.Vector3(0, 1, 0);
  const introPos = new THREE.Vector3();
  let intro = 1;
  const INTRO = 2.6;

  function update(dt, time) {
    // Suaviza a rolagem e o mouse (sensação de mola, sem saltos)
    prog += (target - prog) * (1 - Math.exp(-dt * 4.5));
    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt * 3));
    pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt * 3));

    const s = pose(prog, wantPos, wantLook);
    const drift = weight(s, 0);
    wantPos.x += pointer.x * 1.6 + Math.sin(time * 0.15) * 1.4 * drift;
    wantPos.y += -pointer.y * 1.1;
    let rush = 0;
    if (intro < 1) {
      intro = Math.min(1, intro + dt / INTRO);
      const e = 1 - Math.pow(1 - intro, 4);
      rush = 1 - e;
      introPos.copy(wantPos).applyAxisAngle(Y, rush * 1.6);
      introPos.y += rush * 40;
      introPos.z += rush * 16;
      camPos.copy(introPos);
      camLook.copy(wantLook);
    } else {
      camPos.lerp(wantPos, 1 - Math.exp(-dt * 6));
      camLook.lerp(wantLook, 1 - Math.exp(-dt * 6));
    }
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    // O processador "acorda" na parada de manutenção; os pulsos aceleram em redes
    // e disparam durante o voo de entrada.
    const cpu = weight(s, 1);
    core.intensity = 26 + cpu * 22 + rush * 90 + Math.sin(time * 2.2) * 5;
    lidMat.emissive.setRGB(0.06 * cpu, 0.005 * cpu, 0);
    const speedMul = 1 + weight(s, 3) * 2.6 + weight(s, 2) * 0.6 + rush * 5;

    for (let i = 0; i < COUNT; i++) {
      const st = state[i];
      st.d += dt * st.speed * speedMul;
      const r = routes[st.route];
      if (st.d > r.total) {
        st.route = Math.floor(rand() * routes.length);
        st.d = 0;
        st.dir = rand() < 0.65 ? 1 : -1;
      }
      placePulse(i, st);
    }
    pulses.instanceMatrix.needsUpdate = true;
  }

  function render() {
    if (composer) composer.render();
    else renderer.render(scene, camera);
  }

  let raf = 0;
  let last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt, now / 1000);
    render();
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 52 : camera.aspect < 1.2 ? 44 : 35;
    camera.updateProjectionMatrix();
    if (composer) {
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
    }
    if (!running) render();
  }
  resize();
  for (let i = 0; i < COUNT; i++) placePulse(i, state[i]);
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  return {
    setProgress(p) { target = clamp(p, 0, 1); },
    setPointer(x, y) { pointer.tx = clamp(x, -1, 1); pointer.ty = clamp(y, -1, 1); },
    playIntro() { intro = 0; },
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    renderOnce() {
      prog = target;
      pose(prog, camPos, camLook);
      camera.position.copy(camPos);
      camera.lookAt(camLook);
      render();
    },
    resize,
  };
}
