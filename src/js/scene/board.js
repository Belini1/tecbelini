// Cena 3D: placa de circuito procedural com acabamento realista e pulsos de luz.
// Realismo sem modelos externos: máscara de solda brilhante (clearcoat), relevo das
// trilhas (normal map gerado), cobre/ouro metálicos, componentes detalhados, sombras,
// oclusão de ambiente (GTAO), foco de lente macro (Bokeh), grão de filme e AgX.
// Fluidez: resolução adaptativa conforme o tempo de quadro.
// Three.js r170 (MIT) em vendor/three; HDRI CC0 do Poly Haven em assets/hdri.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";

const SIZE = 64;
const BG = 0x0b0a09;
const UP = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);

const KEYS = [
  { pos: [0, 30, 34], look: [0, 0, 3] },
  { pos: [6.5, 8, 10.5], look: [0, 0.6, 0] },
  { pos: [-5, 7.5, 5], look: [-14, 0, -7] },
  { pos: [15, 5, 11], look: [3, 0, -5] },
  { pos: [0, 56, 7], look: [0, 0, 0] },
].map((k) => ({ pos: new THREE.Vector3(...k.pos), look: new THREE.Vector3(...k.look) }));

// Grão de filme, vinheta e aberração cromática bem leves (acabamento de câmera real).
const LensShader = {
  uniforms: {
    tDiffuse: { value: null },
    time: { value: 0 },
    grain: { value: 0.04 },
    vignette: { value: 0.38 },
    ca: { value: 0.0016 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float time, grain, vignette, ca; varying vec2 vUv;
    float rand(vec2 co) { return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
      vec2 c = vUv - 0.5; float r2 = dot(c, c);
      vec2 off = c * ca * (1.0 + r2 * 4.0);
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col *= 1.0 - vignette * smoothstep(0.08, 0.6, r2 * 1.6);
      col += (rand(vUv * vec2(1733.0, 977.0) + fract(time) * 91.7) - 0.5) * grain;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
const canvas2d = (w, h = w) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
};

// Converte um mapa de altura (tons de cinza) em normal map (convenção OpenGL).
function heightToNormal(src, strength) {
  const w = src.width;
  const h = src.height;
  const hd = src.getContext("2d").getImageData(0, 0, w, h).data;
  const [out, o] = canvas2d(w, h);
  const img = o.createImageData(w, h);
  const d = img.data;
  for (let y = 0; y < h; y++) {
    const ym = y > 0 ? y - 1 : y;
    const yp = y < h - 1 ? y + 1 : y;
    for (let x = 0; x < w; x++) {
      const xm = x > 0 ? x - 1 : x;
      const xp = x < w - 1 ? x + 1 : x;
      const dx = (hd[(y * w + xp) * 4] - hd[(y * w + xm) * 4]) / 255 * strength;
      const dy = (hd[(yp * w + x) * 4] - hd[(ym * w + x) * 4]) / 255 * strength;
      const l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * w + x) * 4;
      d[i] = (-dx * l * 0.5 + 0.5) * 255;
      d[i + 1] = (dy * l * 0.5 + 0.5) * 255;
      d[i + 2] = (l * 0.5 + 0.5) * 255;
      d[i + 3] = 255;
    }
  }
  o.putImageData(img, 0, 0);
  return out;
}

export function createBoard(canvas, { quality = "high" } = {}) {
  const high = quality === "high";
  const rand = seeded(11);
  const TEX = high ? 2048 : 1024;
  const PX = TEX / SIZE;
  const toPx = (v) => (v + SIZE / 2) * PX;

  // ---------- Renderizador ----------
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !high, powerPreference: "high-performance" });
  const MAX_DPR = Math.min(window.devicePixelRatio || 1, high ? 1.5 : 1.25);
  const MIN_DPR = high ? 0.75 : 0.6;
  let dpr = MAX_DPR;
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.6;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG);
  scene.fog = new THREE.FogExp2(BG, 0.017);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 300);

  // ---------- Luz: chave com sombra suave, preenchimento frio, núcleo vermelho ----------
  scene.add(new THREE.HemisphereLight(0xfff1e0, 0x140d0a, 0.35));
  const key = new THREE.DirectionalLight(0xffe6cc, 3);
  key.position.set(-18, 26, 14);
  key.castShadow = true;
  key.shadow.mapSize.set(high ? 2048 : 1024, high ? 2048 : 1024);
  Object.assign(key.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 90 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.03;
  key.shadow.radius = 3;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8aa0ff, 0.6);
  rim.position.set(25, 10, -25);
  scene.add(rim);
  const core = new THREE.PointLight(0xff3b30, 40, 26, 1.7);
  core.position.set(0, 2.4, 0);
  scene.add(core);

  let running = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load("assets/hdri/spiaggia_di_mondello_512.hdr", (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.75;
    hdr.dispose();
    pmrem.dispose();
    if (!running) render();
  });

  // ---------- Posições dos componentes (antes das texturas, para desenhar contornos e pads) ----------
  const occupied = [{ x: 0, z: 0, r: 6 }];
  const place = (r, tries = 40) => {
    for (let t = 0; t < tries; t++) {
      const x = (rand() - 0.5) * SIZE * 0.8;
      const z = (rand() - 0.5) * SIZE * 0.8;
      if (occupied.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + r)) {
        occupied.push({ x, z, r });
        return { x, z };
      }
    }
    return null;
  };
  const header = { x: 22, z: -24 };
  occupied.push({ x: header.x, z: header.z, r: 4 });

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
  const capSpots = [];
  for (let i = 0; i < 16; i++) {
    const s = place(0.65);
    if (s) capSpots.push(s);
  }
  const xtalSpots = [];
  for (let i = 0; i < 3; i++) {
    const s = place(0.8);
    if (s) xtalSpots.push({ ...s, rot: rand() * Math.PI });
  }
  const smdSpots = [];
  for (let i = 0; i < (high ? 150 : 80); i++) {
    const s = place(0.32, 20);
    if (s) smdSpots.push({ ...s, rot: rand() < 0.5 ? 0 : Math.PI / 2, mlcc: rand() < 0.45 });
  }

  // ---------- Trilhas ----------
  const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const edge = SIZE / 2 - 1.5;
  const paths = [];
  for (let i = 0; i < 110; i++) {
    let x;
    let z;
    let d;
    if (i < 56) {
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

  // ---------- Texturas da placa: cor, altura (→ normal), rugosidade+metal ----------
  // Três camadas pintadas com as mesmas formas. Cor: máscara verde-escura, trilhas sob a
  // máscara um pouco mais claras, pads e vias em ouro (ENIG), serigrafia branca.
  const [colC, col] = canvas2d(TEX);
  const [hgtC, hgt] = canvas2d(TEX);
  const [rmC, rm] = canvas2d(TEX);

  col.fillStyle = "#0b1712";
  col.fillRect(0, 0, TEX, TEX);
  hgt.fillStyle = "#000";
  hgt.fillRect(0, 0, TEX, TEX);
  rm.fillStyle = "rgb(0, 86, 0)"; // G = rugosidade (~0.34), B = metal (0)
  rm.fillRect(0, 0, TEX, TEX);

  // Trama sutil da fibra de vidro sob a máscara
  for (let i = 0; i < TEX * 4; i++) {
    const x = rand() * TEX;
    const y = rand() * TEX;
    col.fillStyle = `rgba(120,170,140,${rand() * 0.035})`;
    col.fillRect(x, y, 2 + rand() * 3, 1);
    hgt.fillStyle = `rgba(255,255,255,${rand() * 0.06})`;
    hgt.fillRect(x, y, 2, 2);
  }

  const strokeAll = (ctx, style, width) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width * PX;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const p of paths) {
      ctx.beginPath();
      p.forEach((pt, i) => (i ? ctx.lineTo(toPx(pt.x), toPx(pt.y)) : ctx.moveTo(toPx(pt.x), toPx(pt.y))));
      ctx.stroke();
    }
  };
  strokeAll(col, "#17382a", 0.2);
  strokeAll(hgt, "rgb(120,120,120)", 0.2);

  const pad = (x, z, w, h, rot = 0) => {
    for (const [ctx, fill] of [[col, "#c9a24f"], [hgt, "rgb(190,190,190)"], [rm, "rgb(0,46,255)"]]) {
      ctx.save();
      ctx.translate(toPx(x), toPx(z));
      ctx.rotate(rot);
      ctx.fillStyle = fill;
      ctx.fillRect((-w / 2) * PX, (-h / 2) * PX, w * PX, h * PX);
      ctx.restore();
    }
  };
  const via = (x, z, r = 0.24) => {
    for (const [ctx, fill, hole] of [[col, "#c9a24f", "#050505"], [hgt, "rgb(170,170,170)", "rgb(0,0,0)"], [rm, "rgb(0,46,255)", "rgb(0,200,0)"]]) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(toPx(x), toPx(z), r * PX, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hole;
      ctx.beginPath();
      ctx.arc(toPx(x), toPx(z), r * 0.42 * PX, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  for (const p of paths) via(p[p.length - 1].x, p[p.length - 1].y);
  for (let i = 0; i < 60; i++) via((rand() - 0.5) * 56, (rand() - 0.5) * 56, 0.16);

  // Serigrafia: contornos, pino 1, nomes dos componentes
  const silk = (fn) => {
    col.strokeStyle = col.fillStyle = "rgba(232,228,214,.82)";
    hgt.strokeStyle = hgt.fillStyle = "rgb(70,70,70)";
    rm.strokeStyle = rm.fillStyle = "rgb(0,200,0)";
    for (const ctx of [col, hgt, rm]) {
      ctx.lineWidth = 0.07 * PX;
      fn(ctx);
    }
  };
  icSpots.forEach((s, n) => {
    const w = s.rot ? 1.9 : 2.9;
    const h = s.rot ? 2.9 : 1.9;
    silk((ctx) => {
      ctx.strokeRect(toPx(s.x - w / 2), toPx(s.z - h / 2), w * PX, h * PX);
      ctx.beginPath();
      ctx.arc(toPx(s.x - w / 2 + 0.3), toPx(s.z - h / 2 + 0.3), 0.1 * PX, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `600 ${0.42 * PX}px Archivo, sans-serif`;
      ctx.fillText(`U${n + 1}`, toPx(s.x - w / 2), toPx(s.z - h / 2 - 0.15));
    });
    for (let p = 0; p < 12; p++) {
      const side = p < 6 ? 1.05 : -1.05;
      const px = ((p % 6) - 2.5) * 0.38;
      const lx = s.rot ? side : px;
      const lz = s.rot ? px : side;
      pad(s.x + lx, s.z + lz, s.rot ? 0.5 : 0.2, s.rot ? 0.2 : 0.5);
    }
  });
  capSpots.forEach((s, n) => silk((ctx) => {
    ctx.beginPath();
    ctx.arc(toPx(s.x), toPx(s.z), 0.62 * PX, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `600 ${0.4 * PX}px Archivo, sans-serif`;
    ctx.fillText(`C${n + 10}`, toPx(s.x + 0.7), toPx(s.z - 0.5));
    ctx.fillText("+", toPx(s.x - 0.95), toPx(s.z + 0.15));
  }));
  smdSpots.forEach((s) => {
    const dx = s.rot ? 0 : 0.28;
    const dz = s.rot ? 0.28 : 0;
    pad(s.x - dx, s.z - dz, 0.22, 0.32, s.rot);
    pad(s.x + dx, s.z + dz, 0.22, 0.32, s.rot);
  });
  for (let i = 0; i < 20; i++) pad(header.x - 2.25 + (i % 10) * 0.5, header.z + (i < 10 ? -0.25 : 0.25), 0.34, 0.34);
  silk((ctx) => {
    ctx.font = `700 ${0.75 * PX}px Archivo, sans-serif`;
    ctx.fillText("BELINI INFORMÁTICA · UBAÍRA-BA · REV 2026", toPx(-27), toPx(27.8));
    ctx.font = `600 ${0.5 * PX}px Archivo, sans-serif`;
    ctx.fillText("J1  PROG", toPx(header.x - 2.4), toPx(header.z - 0.9));
    ctx.strokeRect(toPx(-26.5), toPx(-26.5), 53 * PX, 53 * PX);
  });

  const hgtSoft = (() => {
    const [c, x] = canvas2d(TEX);
    x.filter = "blur(1.2px)";
    x.drawImage(hgtC, 0, 0);
    return c;
  })();

  const map = new THREE.CanvasTexture(colC);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = new THREE.CanvasTexture(heightToNormal(hgtSoft, high ? 7 : 5));
  const rmMap = new THREE.CanvasTexture(rmC);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const t of [map, normalMap, rmMap]) t.anisotropy = aniso;

  const boardGeo = new THREE.PlaneGeometry(SIZE, SIZE);
  boardGeo.rotateX(-Math.PI / 2);
  const boardMat = new THREE.MeshPhysicalMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(1, 1),
    roughnessMap: rmMap,
    metalnessMap: rmMap,
    roughness: 1,
    metalness: 1,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.receiveShadow = true;
  scene.add(board);

  // ---------- Materiais dos componentes ----------
  const dummy = new THREE.Object3D();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd6ad62, roughness: 0.28, metalness: 1 });
  const tin = new THREE.MeshStandardMaterial({ color: 0xcdd0d4, roughness: 0.34, metalness: 1 });
  const epoxy = new THREE.MeshPhysicalMaterial({ color: 0x0f1011, roughness: 0.58, clearcoat: 0.15, clearcoatRoughness: 0.6 });
  const shadowed = (mesh) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  const rb = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  const textTex = (draw, w = 512, h = 256) => {
    const [c, x] = canvas2d(w, h);
    draw(x, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
    return t;
  };

  // ---------- Processador: substrato, tampa de metal escovado, gravação e SMDs ----------
  const substrate = shadowed(new THREE.Mesh(rb(7.4, 0.5, 7.4, 0.1), new THREE.MeshPhysicalMaterial({ color: 0x103024, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 })));
  substrate.position.y = 0.25;
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xc6cad0, roughness: 0.34, metalness: 1, anisotropy: 0.85, anisotropyRotation: Math.PI / 2 });
  const lid = shadowed(new THREE.Mesh(rb(5.4, 0.32, 5.4, 0.18), lidMat));
  lid.position.y = 0.66;
  scene.add(substrate, lid);

  const labelTex = textTex((l, w) => {
    l.fillStyle = "rgba(28,30,34,.78)";
    l.textAlign = "center";
    l.font = "800 104px Archivo, sans-serif";
    l.fillText("BELINI", w / 2, 250);
    l.font = "600 34px Archivo, sans-serif";
    l.fillText("TI · UBAÍRA · BA", w / 2, 310);
    l.fillRect(96, 350, 320, 4);
    l.font = "500 26px Archivo, sans-serif";
    l.fillText("43.519.940/0001-02", w / 2, 400);
    l.fillText("◉ 2026", w / 2, 450);
  }, 512, 512);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshStandardMaterial({ map: labelTex, transparent: true, roughness: 0.75, metalness: 0.4 }));
  label.rotation.x = -Math.PI / 2;
  label.position.y = 0.83;
  scene.add(label);

  const cpuPins = shadowed(new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.06, 0.55), gold, 56));
  for (let i = 0; i < 56; i++) {
    const side = i % 4;
    const off = (Math.floor(i / 4) - 6.5) * 0.48;
    const d = dirs[side];
    dummy.position.set(d[0] ? d[0] * 3.85 : off, 0.04, d[1] ? d[1] * 3.85 : off);
    dummy.rotation.set(0, d[0] ? Math.PI / 2 : 0, 0);
    dummy.updateMatrix();
    cpuPins.setMatrixAt(i, dummy.matrix);
  }
  const cpuCaps = shadowed(new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.14, 0.18), new THREE.MeshStandardMaterial({ color: 0xa98457, roughness: 0.5 }), 24));
  for (let i = 0; i < 24; i++) {
    const side = i % 4;
    const off = (Math.floor(i / 4) - 2.5) * 0.9;
    const d = dirs[side];
    dummy.position.set(d[0] ? d[0] * 3.15 : off, 0.57, d[1] ? d[1] * 3.15 : off);
    dummy.rotation.set(0, d[0] ? 0 : Math.PI / 2, 0);
    dummy.updateMatrix();
    cpuCaps.setMatrixAt(i, dummy.matrix);
  }
  scene.add(cpuPins, cpuCaps);

  // ---------- Circuitos integrados: corpo, gravação a laser e pinos "asa de gaivota" ----------
  const icBodies = shadowed(new THREE.InstancedMesh(rb(2.4, 0.42, 1.5, 0.06), epoxy, icSpots.length));
  const icTex = textTex((x, w, h) => {
    x.fillStyle = "rgba(190,192,196,.55)";
    x.font = "600 64px Archivo, sans-serif";
    x.fillText("BL74HC595", 34, 110);
    x.font = "500 44px Archivo, sans-serif";
    x.fillText("2614  KR  ◆", 34, 180);
    x.beginPath();
    x.arc(w - 52, h - 44, 16, 0, Math.PI * 2);
    x.fill();
  });
  const icTopGeo = new THREE.PlaneGeometry(2.25, 1.35);
  icTopGeo.rotateX(-Math.PI / 2);
  const icTops = new THREE.InstancedMesh(icTopGeo, new THREE.MeshStandardMaterial({ map: icTex, transparent: true, roughness: 0.8 }), icSpots.length);
  const pinGeo = new THREE.BoxGeometry(0.13, 0.05, 0.44);
  const icPins = shadowed(new THREE.InstancedMesh(pinGeo, tin, icSpots.length * 12));
  icSpots.forEach((s, i) => {
    dummy.position.set(s.x, 0.23, s.z);
    dummy.rotation.set(0, s.rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    icBodies.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 0.442;
    dummy.updateMatrix();
    icTops.setMatrixAt(i, dummy.matrix);
    for (let p = 0; p < 12; p++) {
      const sign = p < 6 ? 1 : -1;
      const local = new THREE.Vector3(((p % 6) - 2.5) * 0.38, 0.1, sign * 0.92).applyAxisAngle(Y, s.rot);
      dummy.position.set(s.x + local.x, local.y, s.z + local.z);
      dummy.rotation.set(-sign * 0.42, s.rot, 0, "YXZ");
      dummy.updateMatrix();
      icPins.setMatrixAt(i * 12 + p, dummy.matrix);
    }
  });
  scene.add(icBodies, icTops, icPins);

  // ---------- Capacitores eletrolíticos: capa impressa e topo com vinco em cruz ----------
  const sleeveTex = textTex((x, w, h) => {
    x.fillStyle = "#16223a";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#9aa4b4";
    x.fillRect(w * 0.72, 0, w * 0.14, h);
    x.fillStyle = "#16223a";
    x.font = "700 36px Archivo, sans-serif";
    for (let yy = 40; yy < h; yy += 56) x.fillText("−", w * 0.76, yy);
    x.fillStyle = "#c9d0dc";
    x.font = "600 30px Archivo, sans-serif";
    x.fillText("470µF 16V", 40, h / 2);
  });
  const ventTex = textTex((x, w) => {
    const g = x.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2);
    g.addColorStop(0, "#d6dade");
    g.addColorStop(1, "#9aa0a6");
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
    x.strokeStyle = "rgba(60,64,70,.8)";
    x.lineWidth = 10;
    x.beginPath();
    x.moveTo(w * 0.2, w * 0.2); x.lineTo(w * 0.8, w * 0.8);
    x.moveTo(w * 0.8, w * 0.2); x.lineTo(w * 0.2, w * 0.8);
    x.stroke();
  }, 256, 256);
  const capBody = shadowed(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1.2, 32, 1, true), new THREE.MeshPhysicalMaterial({ map: sleeveTex, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.15 }), capSpots.length));
  const capTopGeo = new THREE.CircleGeometry(0.5, 32);
  capTopGeo.rotateX(-Math.PI / 2);
  const capTop = shadowed(new THREE.InstancedMesh(capTopGeo, new THREE.MeshStandardMaterial({ map: ventTex, roughness: 0.3, metalness: 0.9 }), capSpots.length));
  capSpots.forEach((s, i) => {
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.position.set(s.x, 0.6, s.z);
    dummy.updateMatrix();
    capBody.setMatrixAt(i, dummy.matrix);
    dummy.position.y = 1.2;
    dummy.updateMatrix();
    capTop.setMatrixAt(i, dummy.matrix);
  });
  scene.add(capBody, capTop);

  // ---------- Cristais osciladores ----------
  const xtal = shadowed(new THREE.InstancedMesh(rb(1.1, 0.42, 0.46, 0.2), new THREE.MeshStandardMaterial({ color: 0xd9dce0, roughness: 0.18, metalness: 1 }), xtalSpots.length));
  xtalSpots.forEach((s, i) => {
    dummy.position.set(s.x, 0.21, s.z);
    dummy.rotation.set(0, s.rot, 0);
    dummy.updateMatrix();
    xtal.setMatrixAt(i, dummy.matrix);
  });
  scene.add(xtal);

  // ---------- SMD: resistores pretos e capacitores cerâmicos com terminais estanhados ----------
  const resMat = new THREE.MeshStandardMaterial({ color: 0x151516, roughness: 0.5 });
  const mlccMat = new THREE.MeshStandardMaterial({ color: 0xa98457, roughness: 0.55 });
  const resList = smdSpots.filter((s) => !s.mlcc);
  const mlccList = smdSpots.filter((s) => s.mlcc);
  const smdGeo = new THREE.BoxGeometry(0.42, 0.16, 0.28);
  const resMesh = shadowed(new THREE.InstancedMesh(smdGeo, resMat, resList.length));
  const mlccMesh = shadowed(new THREE.InstancedMesh(smdGeo, mlccMat, mlccList.length));
  const ends = shadowed(new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.17, 0.29), tin, smdSpots.length * 2));
  let e = 0;
  const putSmd = (mesh, list) => list.forEach((s, i) => {
    dummy.rotation.set(0, s.rot, 0);
    dummy.position.set(s.x, 0.08, s.z);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    for (const k of [-1, 1]) {
      const off = new THREE.Vector3(k * 0.26, 0, 0).applyAxisAngle(Y, s.rot);
      dummy.position.set(s.x + off.x, 0.085, s.z + off.z);
      dummy.updateMatrix();
      ends.setMatrixAt(e++, dummy.matrix);
    }
  });
  putSmd(resMesh, resList);
  putSmd(mlccMesh, mlccList);
  scene.add(resMesh, mlccMesh, ends);

  // ---------- Barra de pinos (J1) ----------
  const headerBody = shadowed(new THREE.Mesh(rb(5.1, 0.5, 1.05, 0.05), epoxy));
  headerBody.position.set(header.x, 0.25, header.z);
  scene.add(headerBody);
  const headerPins = shadowed(new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 1.3, 0.13), gold, 20));
  for (let i = 0; i < 20; i++) {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(header.x - 2.25 + (i % 10) * 0.5, 0.7, header.z + (i < 10 ? -0.25 : 0.25));
    dummy.updateMatrix();
    headerPins.setMatrixAt(i, dummy.matrix);
  }
  scene.add(headerPins);

  // ---------- Pulsos de luz ----------
  const routes = paths.map((p) => {
    const pts = p.map((v) => new THREE.Vector3(v.x, 0.07, v.y));
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
    return { pts, lens, total: lens[lens.length - 1] };
  }).filter((r) => r.total > 1);

  const COUNT = high ? 170 : 90;
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), COUNT);
  const red = new THREE.Color(3.4, 0.45, 0.32);
  const amber = new THREE.Color(3, 1.45, 0.45);
  const cold = new THREE.Color(1.7, 2, 2.8);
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

  // ---------- Pós-processamento ----------
  // Telas grandes: oclusão de ambiente + foco macro + brilho + lente.
  // Celular: só brilho leve e lente, para manter a fluidez.
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: high ? 4 : 0 });
  const composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  let gtao = null;
  let bokeh = null;
  if (high) {
    try {
      gtao = new GTAOPass(scene, camera, 1, 1);
      gtao.updateGtaoMaterial({ radius: 0.6, distanceExponent: 1.2, thickness: 1.2, scale: 1.25, samples: 12 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
      gtao.blendIntensity = 0.9;
      composer.addPass(gtao);
    } catch (err) {
      console.warn("GTAO indisponível", err);
      gtao = null;
    }
    bokeh = new BokehPass(scene, camera, { focus: 30, aperture: 0.0006, maxblur: 0.006 });
    composer.addPass(bokeh);
  }
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), high ? 0.8 : 0.55, 0.5, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const lens = new ShaderPass(LensShader);
  if (!high) lens.uniforms.ca.value = 0;
  composer.addPass(lens);

  // ---------- Estado e quadro ----------
  let target = 0;
  let prog = 0;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  const wantPos = new THREE.Vector3();
  const wantLook = new THREE.Vector3();
  const introPos = new THREE.Vector3();
  let intro = 1;
  const INTRO = 2.6;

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

  function update(dt, time) {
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
      const k = 1 - Math.pow(1 - intro, 4);
      rush = 1 - k;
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

    // Foco da lente no ponto que a câmera observa (efeito macro nas paradas próximas).
    if (bokeh) {
      bokeh.uniforms.focus.value = camera.position.distanceTo(camLook);
      bokeh.uniforms.aperture.value = 0.00025 + weight(s, 1) * 0.0007 + weight(s, 3) * 0.00022 + weight(s, 2) * 0.0004;
    }
    lens.uniforms.time.value = time;

    const cpu = weight(s, 1);
    core.intensity = 22 + cpu * 18 + rush * 90 + Math.sin(time * 2.2) * 4;
    lidMat.emissive.setRGB(0.04 * cpu, 0.004 * cpu, 0);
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
    composer.render();
  }

  // ---------- Resolução adaptativa: mantém a fluidez trocando nitidez por quadros ----------
  let acc = 0;
  let frames = 0;
  let nextCheck = performance.now() + 2500; // ignora o início (compilação de shaders)
  let goodStreak = 0;
  function setDpr(v) {
    dpr = clamp(v, MIN_DPR, MAX_DPR);
    renderer.setPixelRatio(dpr);
    composer.setPixelRatio(dpr);
    resize();
  }
  function adapt(now, dt) {
    acc += dt;
    frames++;
    if (now < nextCheck) return;
    const avg = (acc / frames) * 1000;
    acc = 0;
    frames = 0;
    nextCheck = now + 1200;
    if (avg > 21 && dpr > MIN_DPR) {
      goodStreak = 0;
      setDpr(dpr - 0.25);
    } else if (avg < 13) {
      goodStreak++;
      if (goodStreak >= 3 && dpr < MAX_DPR) {
        goodStreak = 0;
        setDpr(dpr + 0.25);
      }
    } else {
      goodStreak = 0;
    }
  }

  let raf = 0;
  let last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    update(dt, now / 1000);
    render();
    adapt(now, dt);
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.8 ? 52 : camera.aspect < 1.2 ? 44 : 35;
    camera.updateProjectionMatrix();
    composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    if (bokeh) bokeh.uniforms.aspect.value = w / h;
    if (!running) render();
  }

  resize();
  for (let i = 0; i < COUNT; i++) placePulse(i, state[i]);
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  renderer.compile(scene, camera);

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
    get stats() { return { dpr, gtao: !!gtao, bokeh: !!bokeh }; },
  };
}
