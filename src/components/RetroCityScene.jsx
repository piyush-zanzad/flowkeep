import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const PALETTE = {
  ink: 0x13172b,
  skyTop: '#2cb5f5',
  skyMid: '#7fe3ff',
  skyHorizon: '#dff8ff',
  skyNightTop: '#0d132b',
  skyNightMid: '#18244d',
  skyNightHorizon: '#2a2257',
  cream: 0xfbf5e8,
  beige: 0xefe3ca,
  cyan: 0x22d3ee,
  skyBlue: 0x56ccf2,
  electricBlue: 0x2563eb,
  glassBlue: 0x38bdf8,
  lavender: 0xc4b5fd,
  purple: 0x8b5cf6,
  mint: 0x5eead4,
  emerald: 0x34d399,
  navy: 0x1b2240,
  charcoal: 0x262c47,
  orange: 0xff6b35,
  red: 0xef4444,
  white: 0xffffff,
};

function createToonGradientMap() {
  const colors = new Uint8Array([95, 175, 255]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createBillboardTexture(label, sublabel, bgHex, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 256);

  // Diagonal retro stripes
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(330, 0);
  ctx.lineTo(410, 0);
  ctx.lineTo(290, 256);
  ctx.lineTo(210, 256);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(430, 128, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#13172b';
  ctx.stroke();

  // Bold border
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#13172b';
  ctx.strokeRect(7, 7, 498, 242);

  // Typography
  ctx.fillStyle = '#13172b';
  ctx.fillRect(28, 44, 240, 56);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px Inter, system-ui, sans-serif';
  ctx.fillText(label, 42, 83);

  ctx.fillStyle = '#13172b';
  ctx.font = '800 22px Inter, system-ui, sans-serif';
  ctx.fillText(sublabel, 30, 145);

  ctx.fillStyle = '#ff6b35';
  ctx.fillRect(30, 175, 160, 22);
  ctx.strokeStyle = '#13172b';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 175, 160, 22);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSkyBackdropTexture(isDark) {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (isDark) {
    grad.addColorStop(0, PALETTE.skyNightTop);
    grad.addColorStop(0.55, PALETTE.skyNightMid);
    grad.addColorStop(1, PALETTE.skyNightHorizon);
  } else {
    grad.addColorStop(0, PALETTE.skyTop);
    grad.addColorStop(0.55, PALETTE.skyMid);
    grad.addColorStop(1, PALETTE.skyHorizon);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function RetroCityScene({ darkMode = false, interactive = true, className = '' }) {
  const mountRef = useRef(null);
  const [webglUnsupported, setWebglUnsupported] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnsupported(true);
      return undefined;
    }

    const disposables = [];
    const track = (item) => {
      if (item) disposables.push(item);
      return item;
    };

    const scene = new THREE.Scene();
    const skyTex = track(createSkyBackdropTexture(darkMode));
    scene.background = skyTex;
    scene.fog = new THREE.Fog(darkMode ? 0x22224c : 0xcff5ff, 46, 115);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    const baseCamPos = new THREE.Vector3(17.5, 6.2, 27.5);
    const lookTarget = new THREE.Vector3(0, 4.4, -4);
    camera.position.copy(baseCamPos);
    camera.lookAt(lookTarget);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.BasicShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const gradientMap = track(createToonGradientMap());
    const outlineMat = track(
      new THREE.MeshBasicMaterial({
        color: PALETTE.ink,
        side: THREE.BackSide,
      })
    );
    const edgeMat = track(new THREE.LineBasicMaterial({ color: PALETTE.ink }));

    const toonMat = (colorHex) =>
      track(
        new THREE.MeshToonMaterial({
          color: colorHex,
          gradientMap,
        })
      );

    const addToonObject = (
      parent,
      geometry,
      material,
      {
        position = [0, 0, 0],
        rotation = [0, 0, 0],
        scale = [1, 1, 1],
        outlineScale = 1.035,
        withEdges = false,
        castShadow = true,
        receiveShadow = true,
      } = {}
    ) => {
      track(geometry);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...position);
      mesh.rotation.set(...rotation);
      mesh.scale.set(...scale);
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;

      if (outlineScale > 1) {
        const hull = new THREE.Mesh(geometry, outlineMat);
        hull.scale.setScalar(outlineScale);
        mesh.add(hull);
      }

      if (withEdges) {
        const edges = track(new THREE.EdgesGeometry(geometry, 28));
        const lines = new THREE.LineSegments(edges, edgeMat);
        mesh.add(lines);
      }

      parent.add(mesh);
      return mesh;
    };

    // Lighting: Bright sunny daytime directional light + cool sky fill
    const hemiLight = new THREE.HemisphereLight(
      darkMode ? 0x93c5fd : 0xe0f7ff,
      darkMode ? 0x1e1b4b : 0xf2e7d0,
      darkMode ? 0.85 : 1.05
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7e6, darkMode ? 1.35 : 2.15);
    sunLight.position.set(28, 38, 20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 5;
    sunLight.shadow.camera.far = 110;
    sunLight.shadow.camera.left = -38;
    sunLight.shadow.camera.right = 38;
    sunLight.shadow.camera.top = 38;
    sunLight.shadow.camera.bottom = -38;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const world = new THREE.Group();
    scene.add(world);

    // Materials
    const creamMat = toonMat(PALETTE.cream);
    const beigeMat = toonMat(PALETTE.beige);
    const cyanMat = toonMat(PALETTE.cyan);
    const skyMat = toonMat(PALETTE.skyBlue);
    const electricMat = toonMat(PALETTE.electricBlue);
    const glassMat = toonMat(PALETTE.glassBlue);
    const lavenderMat = toonMat(PALETTE.lavender);
    const purpleMat = toonMat(PALETTE.purple);
    const mintMat = toonMat(PALETTE.mint);
    const emeraldMat = toonMat(PALETTE.emerald);
    const navyMat = toonMat(PALETTE.navy);
    const charcoalMat = toonMat(PALETTE.charcoal);
    const orangeMat = toonMat(PALETTE.orange);
    const redMat = toonMat(PALETTE.red);
    const whiteMat = toonMat(PALETTE.white);

    // 1. Geometric Concrete Plaza Floor
    addToonObject(world, new THREE.BoxGeometry(110, 1, 110), creamMat, {
      position: [0, -0.5, 0],
      outlineScale: 1,
      castShadow: false,
      receiveShadow: true,
    });

    // Plaza geometric tile grid lines
    const gridGroup = new THREE.Group();
    for (let i = -36; i <= 36; i += 6) {
      const stripH = new THREE.BoxGeometry(72, 0.04, 0.14);
      const stripV = new THREE.BoxGeometry(0.14, 0.04, 72);
      addToonObject(gridGroup, stripH, charcoalMat, {
        position: [0, 0.02, i],
        outlineScale: 1,
        castShadow: false,
      });
      addToonObject(gridGroup, stripV, charcoalMat, {
        position: [i, 0.02, 0],
        outlineScale: 1,
        castShadow: false,
      });
    }
    world.add(gridGroup);

    // Elevated central geometric plaza deck
    addToonObject(world, new THREE.BoxGeometry(26, 0.45, 20), beigeMat, {
      position: [-1, 0.22, 3],
      outlineScale: 1.01,
      withEdges: true,
      castShadow: false,
    });

    // 2. Modern Glass Skyscrapers (Background & Middle-Ground)
    const buildSkyscraper = (x, z, w, h, d, bodyMat, windowMat, crownMat) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      addToonObject(g, new THREE.BoxGeometry(w, h, d), bodyMat, {
        position: [0, h / 2, 0],
        outlineScale: 1.025,
        withEdges: true,
      });
      // Glass window facade bands
      const floors = Math.floor(h / 2.6);
      for (let f = 1; f < floors; f += 1) {
        addToonObject(g, new THREE.BoxGeometry(w * 0.84, 1.15, d + 0.16), windowMat, {
          position: [0, f * 2.5, 0],
          outlineScale: 1,
          withEdges: true,
          castShadow: false,
        });
      }
      // Roof crown
      addToonObject(g, new THREE.BoxGeometry(w * 0.72, 1.4, d * 0.72), crownMat, {
        position: [0, h + 0.7, 0],
        outlineScale: 1.04,
        withEdges: true,
      });
      world.add(g);
      return g;
    };

    buildSkyscraper(-20, -20, 7, 25, 7, creamMat, glassMat, electricMat);
    buildSkyscraper(-11, -24, 6.2, 31, 6.2, navyMat, cyanMat, orangeMat);
    buildSkyscraper(14, -22, 7.5, 28, 7.5, lavenderMat, electricMat, mintMat);
    buildSkyscraper(24, -17, 6.4, 21, 6.4, creamMat, skyMat, redMat);
    buildSkyscraper(-27, -7, 6, 18, 6.5, mintMat, glassMat, navyMat);

    // 3. Curved Futuristic Buildings
    const buildCurvedTower = (x, z, rTop, rBot, h, mainMat, accentMat) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      addToonObject(g, new THREE.CylinderGeometry(rTop, rBot, h, 24), mainMat, {
        position: [0, h / 2, 0],
        outlineScale: 1.03,
      });
      // Wraparound futuristic rings
      addToonObject(g, new THREE.TorusGeometry(rTop * 1.12, 0.32, 10, 28), accentMat, {
        position: [0, h * 0.65, 0],
        rotation: [Math.PI / 2, 0, 0],
        outlineScale: 1.06,
      });
      addToonObject(g, new THREE.SphereGeometry(rTop * 0.92, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), cyanMat, {
        position: [0, h, 0],
        outlineScale: 1.03,
      });
      world.add(g);
    };

    buildCurvedTower(2.5, -18, 3.3, 4.2, 17, lavenderMat, orangeMat);
    buildCurvedTower(23, -3, 2.8, 3.4, 13.5, mintMat, electricMat);

    // Curved futuristic arch portal
    addToonObject(world, new THREE.TorusGeometry(5.5, 0.72, 12, 32, Math.PI), purpleMat, {
      position: [-14, 0, -4],
      rotation: [0, Math.PI / 5, 0],
      outlineScale: 1.05,
    });

    // 4. Elevated Metro Track, Bridge & Animated Train
    const bridgeY = 7.4;
    const bridgeZ = -9.5;
    addToonObject(world, new THREE.BoxGeometry(68, 0.9, 3.2), creamMat, {
      position: [0, bridgeY, bridgeZ],
      outlineScale: 1.02,
      withEdges: true,
    });
    addToonObject(world, new THREE.BoxGeometry(68, 0.35, 3.45), orangeMat, {
      position: [0, bridgeY + 0.55, bridgeZ],
      outlineScale: 1.02,
      withEdges: true,
    });
    // Viaduct support pillars
    [-24, -12, 0, 12, 24].forEach((px) => {
      addToonObject(world, new THREE.CylinderGeometry(0.85, 1.15, bridgeY, 12), navyMat, {
        position: [px, bridgeY / 2, bridgeZ],
        outlineScale: 1.04,
      });
    });

    // Animated Metro Train
    const metroGroup = new THREE.Group();
    metroGroup.position.set(0, bridgeY + 1.45, bridgeZ);
    [-4.6, 0, 4.6].forEach((carX, idx) => {
      addToonObject(metroGroup, new THREE.BoxGeometry(4.1, 1.45, 1.75), idx === 1 ? electricMat : creamMat, {
        position: [carX, 0, 0],
        outlineScale: 1.04,
        withEdges: true,
      });
      addToonObject(metroGroup, new THREE.BoxGeometry(3.5, 0.55, 1.82), cyanMat, {
        position: [carX, 0.15, 0],
        outlineScale: 1,
        withEdges: true,
        castShadow: false,
      });
    });
    world.add(metroGroup);

    // 5. Skatepark-Inspired Ramps, Rails, Stairs & Platforms
    // Quarter-pipe curved ramp via ExtrudeGeometry
    const rampShape = new THREE.Shape();
    rampShape.moveTo(0, 0);
    rampShape.lineTo(5.5, 0);
    rampShape.lineTo(5.5, 2.8);
    rampShape.quadraticCurveTo(2.4, 2.5, 0, 0.2);
    rampShape.closePath();

    const rampGeo = new THREE.ExtrudeGeometry(rampShape, {
      depth: 5.5,
      bevelEnabled: false,
      curveSegments: 16,
    });
    addToonObject(world, rampGeo, mintMat, {
      position: [-10.5, 0.44, 2.5],
      outlineScale: 1.025,
      withEdges: true,
    });
    // Orange coping pipe on quarter-pipe
    addToonObject(world, new THREE.CylinderGeometry(0.16, 0.16, 5.7, 12), orangeMat, {
      position: [-5.0, 3.25, 5.25],
      rotation: [Math.PI / 2, 0, 0],
      outlineScale: 1.12,
    });

    // Skate platform + stairs + grind rail in foreground
    addToonObject(world, new THREE.BoxGeometry(7.2, 1.35, 5.2), lavenderMat, {
      position: [4.5, 1.1, 7.2],
      outlineScale: 1.03,
      withEdges: true,
    });
    // Stairs descending from platform
    [0, 1, 2, 3].forEach((step) => {
      addToonObject(world, new THREE.BoxGeometry(1.1, 0.32 * (4 - step), 3.6), creamMat, {
        position: [8.6 + step * 0.95, 0.44 + (0.32 * (4 - step)) / 2, 7.2],
        outlineScale: 1.03,
        withEdges: true,
      });
    });
    // Grind rail along stairs
    addToonObject(world, new THREE.CylinderGeometry(0.11, 0.11, 5.6, 10), redMat, {
      position: [9.8, 1.55, 5.6],
      rotation: [0, 0, -Math.PI / 2.65],
      outlineScale: 1.12,
    });

    // 6. Waterfall & Glowing Cyan Water Pool
    const waterGroup = new THREE.Group();
    waterGroup.position.set(14.5, 0, 4.5);
    addToonObject(waterGroup, new THREE.BoxGeometry(6.8, 6.2, 2.4), navyMat, {
      position: [0, 3.1, -2.5],
      outlineScale: 1.025,
      withEdges: true,
    });
    // Pool basin
    addToonObject(waterGroup, new THREE.BoxGeometry(8.5, 0.5, 6.5), beigeMat, {
      position: [0, 0.25, 1.2],
      outlineScale: 1.02,
      withEdges: true,
    });
    addToonObject(waterGroup, new THREE.BoxGeometry(7.4, 0.35, 5.4), cyanMat, {
      position: [0, 0.42, 1.2],
      outlineScale: 1.01,
      castShadow: false,
    });

    const waterfallStrips = [];
    [-1.6, -0.5, 0.6, 1.7].forEach((wx, idx) => {
      const strip = addToonObject(
        waterGroup,
        new THREE.BoxGeometry(0.85, 5.4, 0.35),
        idx % 2 === 0 ? cyanMat : skyMat,
        {
          position: [wx, 3.0, -1.2],
          outlineScale: 1.04,
          castShadow: false,
        }
      );
      strip.userData.baseY = 3.0;
      strip.userData.phase = idx * 1.4;
      waterfallStrips.push(strip);
    });
    world.add(waterGroup);

    // 7. Palm Trees & Oversized Greenery
    const buildPalmTree = (x, z, tilt = 0.08, heightScale = 1) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0.44, z);
      // Planter
      addToonObject(tree, new THREE.CylinderGeometry(1.15, 0.95, 0.8, 12), creamMat, {
        position: [0, 0.4, 0],
        outlineScale: 1.04,
      });
      // Segmented curved trunk
      for (let i = 0; i < 5; i += 1) {
        addToonObject(tree, new THREE.CylinderGeometry(0.28 - i * 0.02, 0.34 - i * 0.02, 1.3 * heightScale, 10), orangeMat, {
          position: [i * tilt * 1.2, 1.2 + i * 1.15 * heightScale, 0],
          rotation: [0, 0, -tilt * (i + 1)],
          outlineScale: 1.06,
        });
      }
      // Splayed palm fronds
      const crownX = 4 * tilt * 1.2;
      const crownY = 1.2 + 4.4 * heightScale;
      for (let a = 0; a < 6; a += 1) {
        const angle = (a / 6) * Math.PI * 2;
        const frond = new THREE.Group();
        frond.position.set(crownX, crownY, 0);
        frond.rotation.y = angle;
        addToonObject(frond, new THREE.ConeGeometry(0.65, 3.1, 6), a % 2 === 0 ? emeraldMat : mintMat, {
          position: [1.4, -0.25, 0],
          rotation: [0, 0, -Math.PI / 2.3],
          scale: [1, 1, 0.35],
          outlineScale: 1.06,
        });
        tree.add(frond);
      }
      world.add(tree);
    };

    buildPalmTree(-12.5, 11.5, 0.09, 1.05);
    buildPalmTree(-17.5, 6.2, -0.07, 0.95);
    buildPalmTree(19.5, 10.5, -0.08, 1.1);
    buildPalmTree(11.5, -1.5, 0.06, 0.9);

    // Oversized decorative bush clusters
    [
      [-7.5, 11.5, 1.3],
      [0.5, 12.2, 1.1],
      [18.2, 2.2, 1.2],
    ].forEach(([bx, bz, s]) => {
      addToonObject(world, new THREE.DodecahedronGeometry(s, 1), emeraldMat, {
        position: [bx, 0.44 + s * 0.7, bz],
        outlineScale: 1.05,
      });
    });

    // 8. Digital Billboards
    const billboardTex1 = track(createBillboardTexture('FLOWKEEP', 'SKATE // NOTES // FLOW', '#22d3ee', '#c4b5fd'));
    const billboardTex2 = track(createBillboardTexture('BUILD 24/7', 'RETRO FUTURE CITY', '#fbf5e8', '#5eead4'));

    const buildBillboard = (x, y, z, rotY, tex) => {
      const b = new THREE.Group();
      b.position.set(x, y, z);
      b.rotation.y = rotY;
      addToonObject(b, new THREE.CylinderGeometry(0.28, 0.34, 4.2, 10), charcoalMat, {
        position: [0, 2.1, 0],
        outlineScale: 1.06,
      });
      addToonObject(b, new THREE.BoxGeometry(8.6, 4.4, 0.45), navyMat, {
        position: [0, 5.2, 0],
        outlineScale: 1.03,
        withEdges: true,
      });
      const screenMat = track(new THREE.MeshBasicMaterial({ map: tex }));
      const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(8.1, 3.9)), screenMat);
      screen.position.set(0, 5.2, 0.24);
      b.add(screen);
      world.add(b);
    };

    buildBillboard(-3.5, 0.44, -4.5, 0.18, billboardTex1);
    buildBillboard(13.5, 11.5, -14.5, -0.35, billboardTex2);

    // 9. Stylized Fluffy Cel-Shaded Clouds
    const clouds = [];
    const cloudConfigs = [
      [-22, 23, -24, 1.2],
      [-4, 26, -28, 1.4],
      [17, 22, -20, 1.15],
      [29, 25, -30, 1.3],
      [-30, 20, -10, 1.0],
    ];
    cloudConfigs.forEach(([cx, cy, cz, cs], idx) => {
      const cloud = new THREE.Group();
      cloud.position.set(cx, cy, cz);
      cloud.scale.setScalar(cs);
      [
        [0, 0, 0, 2.2],
        [-1.9, -0.3, 0.2, 1.65],
        [2.0, -0.25, -0.1, 1.75],
        [0.4, 0.9, 0.1, 1.5],
      ].forEach(([px, py, pz, r]) => {
        addToonObject(cloud, new THREE.SphereGeometry(r, 14, 12), whiteMat, {
          position: [px, py, pz],
          outlineScale: 1.045,
          castShadow: false,
          receiveShadow: false,
        });
      });
      cloud.userData.baseX = cx;
      cloud.userData.speed = 0.22 + idx * 0.04;
      clouds.push(cloud);
      world.add(cloud);
    });

    // Subtle pointer parallax
    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e) => {
      if (!interactive) return;
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth metro glide across the elevated bridge
      metroGroup.position.x = Math.sin(t * 0.35) * 22;

      // Subtle waterfall shimmer
      waterfallStrips.forEach((strip) => {
        strip.scale.y = 0.95 + Math.sin(t * 6 + strip.userData.phase) * 0.06;
      });

      // Drifting clouds
      clouds.forEach((cloud) => {
        cloud.position.x = cloud.userData.baseX + Math.sin(t * 0.08 * cloud.userData.speed) * 4.5;
      });

      // Wide low third-person drifting camera + mouse parallax
      const targetX = baseCamPos.x + Math.sin(t * 0.14) * 3.8 + pointer.x * 2.2;
      const targetY = baseCamPos.y + Math.sin(t * 0.2) * 0.5 - pointer.y * 1.1;
      const targetZ = baseCamPos.z + Math.cos(t * 0.14) * 2.0;

      camera.position.x += (targetX - camera.position.x) * 0.04;
      camera.position.y += (targetY - camera.position.y) * 0.04;
      camera.position.z += (targetZ - camera.position.z) * 0.04;
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      disposables.forEach((d) => {
        if (typeof d?.dispose === 'function') d.dispose();
      });
      renderer.dispose();
      if (renderer.domElement?.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [darkMode, interactive]);

  if (webglUnsupported) {
    return (
      <div
        className={`pointer-events-none bg-gradient-to-b from-sky-300 via-cyan-200 to-amber-50 dark:from-slate-950 dark:via-indigo-950 dark:to-slate-900 ${className}`}
      />
    );
  }

  return <div ref={mountRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
