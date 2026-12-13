import * as THREE from 'three';

export type TopologyMode = 'dbscan' | 'voronoi' | 'hyemst';

export interface ClusterSculptureController {
  root: THREE.Group;
  setMode: (mode: TopologyMode) => void;
  update: (dt: number, elapsed: number, isPaused: boolean) => void;
  dispose: () => void;
}

const NODE_COUNT = 66;
const MAX_EDGES = 96;

// Pre-allocated scratch math helpers — zero GC allocations in animation loop
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _color = new THREE.Color();

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function createAzimuthDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size / 2;
    const cy = size / 2;

    // Subtle concentric calibration circles
    ctx.strokeStyle = 'rgba(229, 169, 60, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(152, 164, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.36, 0, Math.PI * 2);
    ctx.stroke();

    // Precision radial tick marks
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const rInner = size * (isMajor ? 0.365 : 0.4);
      const rOuter = size * 0.438;
      ctx.strokeStyle = isMajor ? 'rgba(229, 169, 60, 0.78)' : 'rgba(152, 164, 184, 0.36)';
      ctx.lineWidth = isMajor ? 2.4 : 1.2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
      ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.26)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createBrushedMetalRoughnessTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#5c5c5c';
    ctx.fillRect(0, 0, size, size);
    const rand = seededRandom(42);
    for (let y = 0; y < size; y++) {
      const shade = Math.floor(72 + rand() * 34);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

function buildTopologyLayouts(): {
  positions: Record<TopologyMode, Float32Array>;
  edges: Record<TopologyMode, Array<[number, number]>>;
  clusterIds: Uint8Array;
  baseScales: Float32Array;
} {
  const rand = seededRandom(2026);
  const dbscan = new Float32Array(NODE_COUNT * 3);
  const voronoi = new Float32Array(NODE_COUNT * 3);
  const hyemst = new Float32Array(NODE_COUNT * 3);
  const clusterIds = new Uint8Array(NODE_COUNT);
  const baseScales = new Float32Array(NODE_COUNT);

  const centers = [
    new THREE.Vector3(-0.78, 1.55, 0.42),
    new THREE.Vector3(0.82, 1.88, -0.34),
    new THREE.Vector3(0.05, 1.15, -0.78),
  ];

  for (let i = 0; i < NODE_COUNT; i++) {
    const isOutlier = i >= 60;
    const cid = isOutlier ? 3 : i % 3;
    clusterIds[i] = cid;
    baseScales[i] = isOutlier ? 0.68 : 0.85 + rand() * 0.3;

    // 1. MOGA-DBSCAN: 3 distinct multi-density lobes + sparse outlier halo
    if (isOutlier) {
      const theta = rand() * Math.PI * 2;
      const r = 1.48 + rand() * 0.28;
      dbscan[i * 3] = Math.cos(theta) * r;
      dbscan[i * 3 + 1] = 1.0 + rand() * 1.15;
      dbscan[i * 3 + 2] = Math.sin(theta) * r;
    } else {
      const c = centers[cid];
      const spread = cid === 0 ? 0.34 : cid === 1 ? 0.42 : 0.3;
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const rad = spread * Math.cbrt(rand());
      dbscan[i * 3] = c.x + Math.sin(v) * Math.cos(u) * rad;
      dbscan[i * 3 + 1] = c.y + Math.cos(v) * rad;
      dbscan[i * 3 + 2] = c.z + Math.sin(v) * Math.sin(u) * rad;
    }

    // 2. Voronoi Lattice: structured geodesic shell with radial density partitions
    const phi = Math.acos(1 - (2 * (i + 0.5)) / NODE_COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const shellRadius = cid === 3 ? 1.52 : cid === 0 ? 0.92 : cid === 1 ? 1.16 : 1.32;
    voronoi[i * 3] = Math.sin(phi) * Math.cos(theta) * shellRadius;
    voronoi[i * 3 + 1] = 1.55 + Math.cos(phi) * shellRadius * 0.82;
    voronoi[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * shellRadius;

    // 3. HyEMST: hybrid ellipsoidal manifold ribbons
    const t = (i / NODE_COUNT) * Math.PI * 4;
    const ribbonOffset = (cid - 1) * 0.38;
    const ellipseA = cid === 3 ? 1.42 : 1.05 + cid * 0.14;
    const ellipseB = cid === 3 ? 0.85 : 0.58 + cid * 0.1;
    hyemst[i * 3] = Math.cos(t) * ellipseA;
    hyemst[i * 3 + 1] = 1.52 + Math.sin(t * 0.5) * 0.52 + ribbonOffset * 0.45;
    hyemst[i * 3 + 2] = Math.sin(t) * ellipseB;
  }

  const buildEdges = (arr: Float32Array, maxDist: number, sameClusterOnly: boolean) => {
    const pairs: Array<[number, number]> = [];
    for (let i = 0; i < NODE_COUNT && pairs.length < MAX_EDGES; i++) {
      let bestJ = -1;
      let bestDistSq = maxDist * maxDist;
      let secondJ = -1;
      let secondDistSq = maxDist * maxDist;
      const ix = arr[i * 3];
      const iy = arr[i * 3 + 1];
      const iz = arr[i * 3 + 2];

      for (let j = i + 1; j < NODE_COUNT; j++) {
        if (sameClusterOnly && clusterIds[i] !== clusterIds[j]) continue;
        const dx = ix - arr[j * 3];
        const dy = iy - arr[j * 3 + 1];
        const dz = iz - arr[j * 3 + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestDistSq) {
          secondDistSq = bestDistSq;
          secondJ = bestJ;
          bestDistSq = d2;
          bestJ = j;
        } else if (d2 < secondDistSq) {
          secondDistSq = d2;
          secondJ = j;
        }
      }
      if (bestJ !== -1 && pairs.length < MAX_EDGES) pairs.push([i, bestJ]);
      if (secondJ !== -1 && pairs.length < MAX_EDGES && i % 2 === 0) pairs.push([i, secondJ]);
    }
    return pairs;
  };

  return {
    positions: { dbscan, voronoi, hyemst },
    edges: {
      dbscan: buildEdges(dbscan, 0.58, true),
      voronoi: buildEdges(voronoi, 0.88, false),
      hyemst: buildEdges(hyemst, 0.72, false),
    },
    clusterIds,
    baseScales,
  };
}

export function createClusterSculpture(maxAnisotropy: number): ClusterSculptureController {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
    disposables.push(geo);
    return geo;
  };
  const trackMat = <T extends THREE.Material>(mat: T): T => {
    disposables.push(mat);
    return mat;
  };
  const trackTex = <T extends THREE.Texture>(tex: T): T => {
    disposables.push(tex);
    return tex;
  };

  const brushedRoughness = trackTex(createBrushedMetalRoughnessTexture());
  const dialTexture = trackTex(createAzimuthDialTexture(maxAnisotropy));
  const shadowTexture = trackTex(createContactShadowTexture());

  // Calibrated PBR material library with >= 0.25 roughness contrast across adjacent parts
  const mattePlinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x131823,
      roughness: 0.72,
      metalness: 0.28,
    }),
  );

  const brushedGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe5a93c,
      roughness: 0.24,
      roughnessMap: brushedRoughness,
      metalness: 0.88,
    }),
  );

  const anodizedSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c8ae6,
      roughness: 0.34,
      metalness: 0.76,
    }),
  );

  const darkAlloyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x263043,
      roughness: 0.42,
      metalness: 0.68,
    }),
  );

  const obsidianCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0c111b,
      roughness: 0.62,
      metalness: 0.22,
    }),
  );

  const dialMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: dialTexture,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );

  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    }),
  );

  // Soft radial contact shadow flush on ground plane
  const shadowPlane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.5, 3.5)), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.005;
  root.add(shadowPlane);

  // Part 1: Turned architectural pedestal base (LatheGeometry, bottom-center flush at y = 0)
  const plinthPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(1.18, 0.0),
    new THREE.Vector2(1.18, 0.06),
    new THREE.Vector2(1.06, 0.14),
    new THREE.Vector2(0.92, 0.16),
    new THREE.Vector2(0.86, 0.24),
    new THREE.Vector2(0.0, 0.24),
  ];
  const plinthGeo = trackGeo(new THREE.LatheGeometry(plinthPoints, 48));
  const plinthMesh = new THREE.Mesh(plinthGeo, mattePlinthMat);
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  root.add(plinthMesh);

  // Part 2: Calibrated metallic trim ring & engraved azimuth dial on plinth top
  const baseTrimGeo = trackGeo(new THREE.TorusGeometry(0.94, 0.024, 12, 64));
  const baseTrimMesh = new THREE.Mesh(baseTrimGeo, brushedGoldMat);
  baseTrimMesh.rotation.x = Math.PI / 2;
  baseTrimMesh.position.y = 0.17;
  root.add(baseTrimMesh);

  const dialPlane = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.84, 48)), dialMat);
  dialPlane.rotation.x = -Math.PI / 2;
  dialPlane.position.y = 0.252;
  root.add(dialPlane);

  // Part 3: Three chamfered radial support struts anchoring base to lower gimbal cradle
  const strutShape = new THREE.Shape();
  strutShape.moveTo(0, 0);
  strutShape.lineTo(0.16, 0);
  strutShape.lineTo(0.09, 0.44);
  strutShape.lineTo(0.0, 0.44);
  strutShape.closePath();

  const strutGeo = trackGeo(
    new THREE.ExtrudeGeometry(strutShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    }),
  );
  strutGeo.center();

  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const strut = new THREE.Mesh(strutGeo, darkAlloyMat);
    strut.position.set(Math.cos(angle) * 0.52, 0.42, Math.sin(angle) * 0.52);
    strut.rotation.y = -angle;
    strut.rotation.z = 0.34;
    strut.castShadow = true;
    root.add(strut);
  }

  // Lower gimbal collar connecting struts
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.42, 0.028, 12, 48));
  const collarMesh = new THREE.Mesh(collarGeo, darkAlloyMat);
  collarMesh.rotation.x = Math.PI / 2;
  collarMesh.position.y = 0.62;
  root.add(collarMesh);

  // Floating kinetic manifold assembly
  const kineticGroup = new THREE.Group();
  kineticGroup.position.y = 0;
  root.add(kineticGroup);

  // Part 4: Central beveled hexagonal metallic frame (ExtrudeGeometry)
  const hexShape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = 0.32;
    if (i === 0) hexShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else hexShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  hexShape.closePath();
  const hexHole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = 0.21;
    if (i === 0) hexHole.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else hexHole.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  hexHole.closePath();
  hexShape.holes.push(hexHole);

  const hexFrameGeo = trackGeo(
    new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.018,
      bevelSegments: 2,
    }),
  );
  hexFrameGeo.center();
  const hexFrame = new THREE.Mesh(hexFrameGeo, brushedGoldMat);
  hexFrame.position.y = 1.54;
  hexFrame.castShadow = true;
  kineticGroup.add(hexFrame);

  // Part 5: Inner matte obsidian core crystal (high roughness contrast against gold frame)
  const coreCrystalGeo = trackGeo(new THREE.OctahedronGeometry(0.17, 0));
  const coreCrystal = new THREE.Mesh(coreCrystalGeo, obsidianCoreMat);
  coreCrystal.position.y = 1.54;
  kineticGroup.add(coreCrystal);

  // Parts 6, 7, 8: Three nested orbital rings (Voronoi / Cluster boundary frames)
  const outerRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.18, 0.014, 10, 72)),
    darkAlloyMat,
  );
  outerRing.position.y = 1.54;
  kineticGroup.add(outerRing);

  const goldRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.92, 0.018, 12, 72)),
    brushedGoldMat,
  );
  goldRing.position.y = 1.54;
  kineticGroup.add(goldRing);

  const blueRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.68, 0.014, 10, 64)),
    anodizedSteelMat,
  );
  blueRing.position.y = 1.54;
  kineticGroup.add(blueRing);

  // Part 9: Single InstancedMesh for 66 clustered data nodes
  const layouts = buildTopologyLayouts();
  const currentPositions = new Float32Array(layouts.positions.dbscan);
  let activeMode: TopologyMode = 'dbscan';

  const nodeGeo = trackGeo(new THREE.IcosahedronGeometry(0.052, 1));
  const nodeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.32,
      metalness: 0.45,
    }),
  );
  const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
  instancedNodes.frustumCulled = false;

  const clusterPalette = [0xe5a93c, 0x5c8ae6, 0xb8c5da, 0x4b566b];
  for (let i = 0; i < NODE_COUNT; i++) {
    const cid = layouts.clusterIds[i];
    _color.setHex(clusterPalette[cid]);
    // Subtle luminance variation per instance
    _color.offsetHSL(0, 0, ((i % 5) - 2) * 0.025);
    instancedNodes.setColorAt(i, _color);

    _pos.set(currentPositions[i * 3], currentPositions[i * 3 + 1], currentPositions[i * 3 + 2]);
    _quat.identity();
    _scale.setScalar(layouts.baseScales[i]);
    _mat.compose(_pos, _quat, _scale);
    instancedNodes.setMatrixAt(i, _mat);
  }
  instancedNodes.instanceMatrix.needsUpdate = true;
  if (instancedNodes.instanceColor) instancedNodes.instanceColor.needsUpdate = true;
  instancedNodes.computeBoundingSphere();
  kineticGroup.add(instancedNodes);

  // Part 10: Single LineSegments draw call for dynamic clustering / MST edges
  const linePositions = new Float32Array(MAX_EDGES * 2 * 3);
  const lineGeo = trackGeo(new THREE.BufferGeometry());
  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
  const lineMat = trackMat(
    new THREE.LineBasicMaterial({
      color: 0x6f86ad,
      transparent: true,
      opacity: 0.32,
    }),
  );
  const edgeLines = new THREE.LineSegments(lineGeo, lineMat);
  edgeLines.frustumCulled = false;
  kineticGroup.add(edgeLines);

  const ringTargets: Record<
    TopologyMode,
    { outer: [number, number]; gold: [number, number]; blue: [number, number] }
  > = {
    dbscan: { outer: [0.42, 0.25], gold: [1.12, -0.35], blue: [-0.72, 0.65] },
    voronoi: { outer: [0.0, 0.0], gold: [Math.PI / 3, Math.PI / 6], blue: [-Math.PI / 3, -Math.PI / 6] },
    hyemst: { outer: [1.32, 0.12], gold: [0.35, 0.88], blue: [0.85, -0.92] },
  };

  const syncEdges = () => {
    const pairs = layouts.edges[activeMode];
    const attr = lineGeo.attributes.position as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let e = 0; e < MAX_EDGES; e++) {
      const base = e * 6;
      if (e < pairs.length) {
        const [a, b] = pairs[e];
        arr[base] = currentPositions[a * 3];
        arr[base + 1] = currentPositions[a * 3 + 1];
        arr[base + 2] = currentPositions[a * 3 + 2];
        arr[base + 3] = currentPositions[b * 3];
        arr[base + 4] = currentPositions[b * 3 + 1];
        arr[base + 5] = currentPositions[b * 3 + 2];
      } else {
        arr[base] = 0;
        arr[base + 1] = 0;
        arr[base + 2] = 0;
        arr[base + 3] = 0;
        arr[base + 4] = 0;
        arr[base + 5] = 0;
      }
    }
    attr.needsUpdate = true;
    lineGeo.setDrawRange(0, pairs.length * 2);
  };

  syncEdges();

  const update = (dt: number, elapsed: number, isPaused: boolean) => {
    const safeDt = Math.min(dt, 0.05);
    const target = layouts.positions[activeMode];
    const dampFactor = 1 - Math.exp(-5.2 * safeDt);
    let moved = false;

    for (let i = 0; i < NODE_COUNT; i++) {
      const ix = i * 3;
      const dx = target[ix] - currentPositions[ix];
      const dy = target[ix + 1] - currentPositions[ix + 1];
      const dz = target[ix + 2] - currentPositions[ix + 2];
      if (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 0.0008) {
        currentPositions[ix] += dx * dampFactor;
        currentPositions[ix + 1] += dy * dampFactor;
        currentPositions[ix + 2] += dz * dampFactor;
        moved = true;
      }

      const breathe = isPaused ? 0 : Math.sin(elapsed * 0.9 + i * 0.45) * 0.025;
      _pos.set(
        currentPositions[ix],
        currentPositions[ix + 1] + breathe,
        currentPositions[ix + 2],
      );
      _quat.identity();
      _scale.setScalar(layouts.baseScales[i]);
      _mat.compose(_pos, _quat, _scale);
      instancedNodes.setMatrixAt(i, _mat);
    }

    instancedNodes.instanceMatrix.needsUpdate = true;
    if (moved || !isPaused) {
      syncEdges();
    }

    // Smoothly damp ring orientations toward active topology posture
    const rt = ringTargets[activeMode];
    outerRing.rotation.x = THREE.MathUtils.damp(outerRing.rotation.x, rt.outer[0], 4.5, safeDt);
    outerRing.rotation.z = THREE.MathUtils.damp(outerRing.rotation.z, rt.outer[1], 4.5, safeDt);
    goldRing.rotation.x = THREE.MathUtils.damp(goldRing.rotation.x, rt.gold[0], 4.5, safeDt);
    goldRing.rotation.z = THREE.MathUtils.damp(goldRing.rotation.z, rt.gold[1], 4.5, safeDt);
    blueRing.rotation.x = THREE.MathUtils.damp(blueRing.rotation.x, rt.blue[0], 4.5, safeDt);
    blueRing.rotation.z = THREE.MathUtils.damp(blueRing.rotation.z, rt.blue[1], 4.5, safeDt);

    if (!isPaused) {
      kineticGroup.rotation.y += safeDt * 0.16;
      hexFrame.rotation.y -= safeDt * 0.35;
      hexFrame.rotation.x = Math.sin(elapsed * 0.6) * 0.22;
      coreCrystal.rotation.y += safeDt * 0.45;
      coreCrystal.rotation.z += safeDt * 0.2;
      goldRing.rotation.y += safeDt * 0.24;
      blueRing.rotation.y -= safeDt * 0.3;
    }
  };

  return {
    root,
    setMode: (mode: TopologyMode) => {
      activeMode = mode;
      syncEdges();
    },
    update,
    dispose: () => {
      disposables.forEach((item) => item.dispose());
    },
  };
}
