import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Locale } from '../data/resumeData';
import type { Theme } from './Navbar';

interface Portrait3DCanvasProps {
  src: string;
  alt: string;
  locale: Locale;
  theme: Theme;
  name: string;
  location: string;
  githubHandle: string;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createRoundedPlateGeometry(
  width: number,
  height: number,
  radius: number,
): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geo = new THREE.ShapeGeometry(shape, 20);

  // Normalize UVs cleanly to [0, 1] x [0, 1]
  const pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) + width / 2) / width;
    uv[i * 2 + 1] = (pos.getY(i) + height / 2) / height;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geo;
}

function createBezelRingGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  borderWidth: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const innerW = outerW - borderWidth * 2;
  const innerH = outerH - borderWidth * 2;
  const innerR = Math.max(0.01, outerR - borderWidth);
  const hole = new THREE.Path();
  const x = -innerW / 2;
  const y = -innerH / 2;
  hole.moveTo(x + innerR, y);
  hole.lineTo(x + innerW - innerR, y);
  hole.quadraticCurveTo(x + innerW, y, x + innerW, y + innerR);
  hole.lineTo(x + innerW, y + innerH - innerR);
  hole.quadraticCurveTo(x + innerW, y + innerH, x + innerW - innerR, y + innerH);
  hole.lineTo(x + innerR, y + innerH);
  hole.quadraticCurveTo(x, y + innerH, x, y + innerH - innerR);
  hole.lineTo(x, y + innerR);
  hole.quadraticCurveTo(x, y, x + innerR, y);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: false,
    curveSegments: 20,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

function buildFrontPortraitTexture(
  img: HTMLImageElement,
  theme: Theme,
  anisotropy: number,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const isLight = theme === 'light';

    // Clean photographic studio paper backdrop (zero artificial neon effects)
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.28, w * 0.08, w * 0.5, h * 0.45, h * 0.85);
    if (isLight) {
      bgGrad.addColorStop(0, '#EDF1F7');
      bgGrad.addColorStop(0.55, '#DCE3EE');
      bgGrad.addColorStop(1, '#C4CFDF');
    } else {
      bgGrad.addColorStop(0, '#222B3B');
      bgGrad.addColorStop(0.52, '#131924');
      bgGrad.addColorStop(1, '#090C12');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw untouched studio portrait flush to bottom with natural framing
    const drawSize = Math.max(w * 1.12, h * 0.9);
    const dx = (w - drawSize) / 2;
    const dy = h - drawSize;
    ctx.drawImage(img, dx, dy, drawSize, drawSize);

    // Subtle photographic vignette at bottom for crisp typography legibility
    const footGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
    footGrad.addColorStop(0, 'rgba(7, 9, 13, 0)');
    footGrad.addColorStop(0.6, 'rgba(7, 9, 13, 0.58)');
    footGrad.addColorStop(1, 'rgba(7, 9, 13, 0.92)');
    ctx.fillStyle = footGrad;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    // Subtle bottom hairline & executive label on the front print
    ctx.fillStyle = '#E5A93C';
    ctx.fillRect(68, h - 134, 48, 3);

    ctx.fillStyle = '#E6ECF5';
    ctx.font = '600 34px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Hossein Eyvazi', 68, h - 82);

    ctx.fillStyle = '#B8C4D8';
    ctx.font = '400 22px "DM Sans", system-ui, sans-serif';
    ctx.fillText('Data Scientist · AI Researcher', 68, h - 46);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function buildBackPlateTexture(
  theme: Theme,
  anisotropy: number,
  githubHandle: string,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const isLight = theme === 'light';

    // Brushed slate/anodized aluminum back plate
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (isLight) {
      grad.addColorStop(0, '#F5F7FB');
      grad.addColorStop(0.5, '#E7EDF6');
      grad.addColorStop(1, '#D8E1EE');
    } else {
      grad.addColorStop(0, '#141A24');
      grad.addColorStop(0.5, '#0D1119');
      grad.addColorStop(1, '#080B10');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle horizontal brushed micro-grain
    ctx.strokeStyle = isLight ? 'rgba(15, 23, 36, 0.025)' : 'rgba(255, 255, 255, 0.02)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Precision inset architectural hairline border
    ctx.strokeStyle = isLight ? 'rgba(9, 15, 26, 0.24)' : 'rgba(230, 236, 245, 0.16)';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, w - 112, h - 112);

    const primaryInk = isLight ? '#090F1A' : '#E6ECF5';
    const secondaryInk = isLight ? '#1C2738' : '#C2CDE0';
    const subtleInk = isLight ? '#2A384E' : '#9AA7BC';
    const accentInk = isLight ? '#8F5A06' : '#E5A93C';

    // Centered monogram emblem
    ctx.textAlign = 'center';
    ctx.strokeStyle = accentInk;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, 310, 68, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = accentInk;
    ctx.font = '700 44px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HE', w / 2, 326);

    // Name & title
    ctx.fillStyle = primaryInk;
    ctx.font = '700 48px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HOSSEIN EYVAZI', w / 2, 470);

    ctx.fillStyle = accentInk;
    ctx.fillRect(w / 2 - 44, 506, 88, 3.5);

    ctx.fillStyle = secondaryInk;
    ctx.font = '600 27px "DM Sans", system-ui, sans-serif';
    ctx.fillText('Data Scientist & AI Researcher', w / 2, 570);

    // Clean credential lines
    const lines = [
      'Data Scientist · Neor',
      'Lab Assistant · SIML Lab (IUST)',
      'MSc Data Mining · Tarbiat Modares University',
      'Peer Reviewer · IJECE',
    ];
    ctx.fillStyle = subtleInk;
    ctx.font = '500 24px "DM Sans", system-ui, sans-serif';
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, 680 + idx * 56);
    });

    // Bottom web handle
    ctx.strokeStyle = isLight ? 'rgba(9, 15, 26, 0.18)' : 'rgba(230, 236, 245, 0.12)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(180, 990);
    ctx.lineTo(w - 180, 990);
    ctx.stroke();

    ctx.fillStyle = primaryInk;
    ctx.font = '600 23px "JetBrains Mono", monospace';
    ctx.fillText(`github.com/${githubHandle}`, w / 2, 1054);

    ctx.fillStyle = subtleInk;
    ctx.font = '500 21px "JetBrains Mono", monospace';
    ctx.fillText('hosseineyvazi.github.io', w / 2, 1098);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function buildContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 8, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function Portrait3DCanvas({
  src,
  alt,
  locale,
  theme,
  name,
  githubHandle,
}: Portrait3DCanvasProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<Theme>(theme);
  const [webglReady, setWebglReady] = useState(false);
  const [imgError, setImgError] = useState(false);

  const themeSyncRef = useRef<((nextTheme: Theme) => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    themeSyncRef.current?.(theme);
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const mount = canvasMountRef.current;
    if (!container || !mount) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio environment map for realistic brushed titanium & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 25);
    camera.position.set(0, 0, 4.35);

    // Balanced studio 3-point lighting rig (warm key, cool fill, crisp edge rim)
    const hemiLight = new THREE.HemisphereLight(0xdce8ff, 0x161c26, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 1.55);
    keyLight.position.set(2.8, 3.2, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8bb6ff, 1.15);
    rimLight.position.set(-3.2, 1.6, -2.8);
    scene.add(rimLight);

    // Composite 3D Physical Portrait Slab Group
    const slabGroup = new THREE.Group();
    scene.add(slabGroup);

    const CARD_W = 1.72;
    const CARD_H = 2.15;
    const CARD_R = 0.12;
    const SLAB_DEPTH = 0.068;
    const BEVEL = 0.022;
    const HALF_TOTAL_Z = SLAB_DEPTH / 2 + BEVEL;

    // Part 1: Beveled anodized titanium chassis
    const bodyShape = createRoundedRectShape(CARD_W, CARD_H, CARD_R);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: SLAB_DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: BEVEL,
      bevelSegments: 5,
      curveSegments: 22,
    });
    bodyGeo.translate(0, 0, -SLAB_DEPTH / 2);

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: themeRef.current === 'dark' ? 0x262f3d : 0xb7c2d2,
      metalness: 0.9,
      roughness: 0.24,
      clearcoat: 0.35,
      clearcoatRoughness: 0.24,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    slabGroup.add(bodyMesh);

    // Part 2: Fine chamfered metallic bezel trim (front & back)
    const trimGeo = createBezelRingGeometry(CARD_W - 0.02, CARD_H - 0.02, CARD_R - 0.01, 0.022, 0.008);
    const trimMat = new THREE.MeshStandardMaterial({
      color: themeRef.current === 'dark' ? 0xd9a23b : 0xb87a14,
      metalness: 0.92,
      roughness: 0.22,
    });
    const frontTrim = new THREE.Mesh(trimGeo, trimMat);
    frontTrim.position.z = HALF_TOTAL_Z + 0.002;
    slabGroup.add(frontTrim);

    const backTrim = new THREE.Mesh(trimGeo, trimMat);
    backTrim.position.z = -(HALF_TOTAL_Z + 0.002);
    slabGroup.add(backTrim);

    // Part 3: Front untouched studio portrait sealed behind low-glare museum glass
    const faceW = CARD_W - 0.064;
    const faceH = CARD_H - 0.064;
    const faceR = Math.max(0.02, CARD_R - 0.032);
    const frontGeo = createRoundedPlateGeometry(faceW, faceH, faceR);
    const frontMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.38,
      metalness: 0.02,
      clearcoat: 0.42,
      clearcoatRoughness: 0.2,
    });
    const frontMesh = new THREE.Mesh(frontGeo, frontMat);
    frontMesh.position.z = HALF_TOTAL_Z + 0.003;
    frontMesh.visible = false;
    slabGroup.add(frontMesh);

    // Part 4: Back laser-etched executive researcher plate (visible when spun 180°)
    const backGeo = createRoundedPlateGeometry(faceW, faceH, faceR);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    let backTex = buildBackPlateTexture(themeRef.current, maxAniso, githubHandle);
    const isInitialLight = themeRef.current === 'light';
    const backMat = new THREE.MeshPhysicalMaterial({
      map: backTex,
      roughness: isInitialLight ? 0.72 : 0.44,
      metalness: isInitialLight ? 0.02 : 0.22,
      clearcoat: isInitialLight ? 0.08 : 0.24,
      clearcoatRoughness: isInitialLight ? 0.45 : 0.3,
      envMapIntensity: isInitialLight ? 0.45 : 1.0,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.position.z = -(HALF_TOTAL_Z + 0.003);
    backMesh.rotation.y = Math.PI;
    slabGroup.add(backMesh);

    // Part 5: Grounded radial contact shadow beneath the 3D slab
    const shadowTex = buildContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1.9, 0.55);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: themeRef.current === 'dark' ? 0.52 : 0.22,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -1.25, 0);
    scene.add(shadowMesh);

    // Load portrait image and generate front studio plate
    let disposed = false;
    let loadedImg: HTMLImageElement | null = null;
    let frontTex: THREE.CanvasTexture | null = null;

    const rebuildTexturesForTheme = (nextTheme: Theme) => {
      const isLight = nextTheme === 'light';
      bodyMat.color.setHex(isLight ? 0xb7c2d2 : 0x262f3d);
      trimMat.color.setHex(isLight ? 0xb87a14 : 0xd9a23b);
      shadowMat.opacity = isLight ? 0.22 : 0.52;

      const nextBack = buildBackPlateTexture(nextTheme, maxAniso, githubHandle);
      backMat.map = nextBack;
      backMat.roughness = isLight ? 0.72 : 0.44;
      backMat.metalness = isLight ? 0.02 : 0.22;
      backMat.clearcoat = isLight ? 0.08 : 0.24;
      backMat.clearcoatRoughness = isLight ? 0.45 : 0.3;
      backMat.envMapIntensity = isLight ? 0.45 : 1.0;
      backMat.needsUpdate = true;
      backTex.dispose();
      backTex = nextBack;

      if (loadedImg) {
        const nextFront = buildFrontPortraitTexture(loadedImg, nextTheme, maxAniso);
        frontMat.map = nextFront;
        frontMat.needsUpdate = true;
        frontTex?.dispose();
        frontTex = nextFront;
      }
    };
    themeSyncRef.current = rebuildTexturesForTheme;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (disposed) return;
      loadedImg = img;
      frontTex = buildFrontPortraitTexture(img, themeRef.current, maxAniso);
      frontMat.map = frontTex;
      frontMat.needsUpdate = true;
      frontMesh.visible = true;

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      setWebglReady(true);
    };
    img.onerror = () => {
      if (!disposed) setImgError(true);
    };
    img.src = src;

    // Responsive framing (no ResizeObserver loops)
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(Math.floor(rect.width), 240);
      const h = Math.max(Math.floor(rect.height), 320);
      const aspect = w / h;
      camera.aspect = aspect;

      const vFovRad = THREE.MathUtils.degToRad(camera.fov);
      // Fit full 360° diagonal clearance comfortably inside frame
      const fitHeightZ = (2.68 / 2) / Math.tan(vFovRad / 2);
      const fitWidthZ = (2.25 / (2 * aspect)) / Math.tan(vFovRad / 2);
      camera.position.z = Math.max(fitHeightZ, fitWidthZ);

      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(updateSize);
    };
    window.addEventListener('resize', onResize, { passive: true });

    // True 360° inertial drag rotation + tap-to-flip 180°
    let rotY = 0;
    let rotX = 0;
    let velY = 0;
    let targetRotX = 0;
    let flipTargetY: number | null = null;
    let isDragging = false;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let totalDragDist = 0;
    let lastInteractionTime = -10;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      flipTargetY = null;
      velY = 0;
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      totalDragDist = 0;
      container.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      totalDragDist += Math.hypot(dx, dy);

      const deltaYaw = dx * 0.0115;
      rotY += deltaYaw;
      velY = THREE.MathUtils.clamp(deltaYaw * 48, -14, 14);
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.0055, -0.42, 0.42);
      lastInteractionTime = performance.now() / 1000;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      container.releasePointerCapture?.(e.pointerId);
      lastInteractionTime = performance.now() / 1000;

      // Clean single tap/click without dragging flips smoothly 180° to show the other side
      const clickMove = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (totalDragDist < 8 && clickMove < 8) {
        velY = 0;
        const currentHalfTurns = Math.round(rotY / Math.PI);
        flipTargetY = (currentHalfTurns + 1) * Math.PI;
      }
    };

    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerup', onPointerUp, { passive: true });
    container.addEventListener('pointercancel', onPointerUp, { passive: true });

    let isVisible = true;
    let isTabVisible = !document.hidden;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 6);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const renderFrame = (dt: number) => {
      const safeDt = Math.min(dt, 0.05);
      const nowSec = performance.now() / 1000;
      if (!prefersReducedMotion) {
        elapsed += safeDt;
      }

      if (!isDragging) {
        if (flipTargetY !== null) {
          rotY = THREE.MathUtils.damp(rotY, flipTargetY, 6.5, safeDt);
          if (Math.abs(flipTargetY - rotY) < 0.004) {
            rotY = flipTargetY;
            flipTargetY = null;
          }
        } else if (Math.abs(velY) > 0.015) {
          // Physical inertia coasting after swipe/flick
          rotY += velY * safeDt;
          velY *= Math.exp(-3.2 * safeDt);
        } else if (!prefersReducedMotion && nowSec - lastInteractionTime > 2.8) {
          // Calm, continuous 360° studio turntable showcase when idle
          rotY += safeDt * 0.28;
        }

        // Gently settle vertical tilt back toward eye level
        targetRotX = THREE.MathUtils.damp(targetRotX, 0, 3.2, safeDt);
      }

      rotX = THREE.MathUtils.damp(rotX, targetRotX, 9, safeDt);

      slabGroup.rotation.y = rotY;
      slabGroup.rotation.x = rotX;
      slabGroup.position.y = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.025;

      // Grounded shadow compresses realistically as the slab turns edge-on
      const faceWidthFactor = 0.22 + 0.78 * Math.abs(Math.cos(rotY));
      shadowMesh.scale.set(faceWidthFactor, 1, 1);

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible || !isTabVisible) {
        frameId = 0;
        return;
      }
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      renderFrame(dt);

      if (prefersReducedMotion) {
        frameId = 0;
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      if (disposed || !isVisible || !isTabVisible || frameId !== 0) return;
      lastTime = performance.now();
      if (prefersReducedMotion) {
        renderFrame(0.016);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        startLoop();
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      startLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);

    renderFrame(0.016);
    startLoop();

    return () => {
      disposed = true;
      themeSyncRef.current = null;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      cancelAnimationFrame(resizeRaf);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerup', onPointerUp);
      container.removeEventListener('pointercancel', onPointerUp);

      bodyGeo.dispose();
      bodyMat.dispose();
      trimGeo.dispose();
      trimMat.dispose();
      frontGeo.dispose();
      frontMat.dispose();
      backGeo.dispose();
      backMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      frontTex?.dispose();
      backTex.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [src, githubHandle]);

  return (
    <figure
      ref={containerRef}
      className={`relative h-full min-h-[400px] sm:min-h-[450px] lg:min-h-[480px] w-full overflow-hidden rounded-2xl border border-hairline select-none touch-pan-y cursor-grab active:cursor-grabbing ${
        theme === 'dark'
          ? 'bg-[radial-gradient(ellipse_at_50%_40%,_#151C2A_0%,_#0A0D14_70%,_#07090D_100%)]'
          : 'bg-[radial-gradient(ellipse_at_50%_40%,_#FFFFFF_0%,_#EDF1F7_68%,_#E2E8F2_100%)]'
      }`}
    >
      {/* Instant fallback image while WebGL builds */}
      {!imgError ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom transition-opacity duration-400 ${
            webglReady ? 'opacity-0' : 'opacity-100'
          }`}
        />
      ) : (
        <div className="flex h-full min-h-[400px] w-full flex-col items-center justify-center bg-surface p-8 text-center">
          <span className="font-display text-4xl font-semibold tracking-tight text-accent">
            HE
          </span>
          <span className="mt-2 text-sm text-ink-muted">{name}</span>
        </div>
      )}

      {/* Isolated Three.js WebGL canvas mount */}
      <div
        ref={canvasMountRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-400 ${
          webglReady ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Quiet bottom interaction cue */}
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-3 z-10 text-center">
        <span className="text-[11px] font-medium tracking-wide text-ink-subtle">
          {locale === 'fa'
            ? '۳۶۰ درجه · برای چرخش بکشید یا برای برگرداندن لمس کنید'
            : '360° · Drag to spin or tap to flip'}
        </span>
      </figcaption>
    </figure>
  );
}
