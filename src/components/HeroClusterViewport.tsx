import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Pause, Play } from 'lucide-react';
import { Locale, UI_COPY } from '../data/resumeData';
import { createClusterSculpture, TopologyMode } from '../three/clusterSculpture';

interface HeroClusterViewportProps {
  locale: Locale;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export function HeroClusterViewport({ locale }: HeroClusterViewportProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<TopologyMode>('dbscan');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [dockOpen, setDockOpen] = useState<boolean>(true);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  // Keep mutable flags in refs so React UI updates never tear down the WebGL context
  const modeRef = useRef<TopologyMode>(mode);
  const pausedRef = useRef<boolean>(isPaused);
  const setModeFnRef = useRef<((m: TopologyMode) => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
    setModeFnRef.current?.(mode);
  }, [mode]);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const mountEl = canvasMountRef.current;
    const outerEl = containerRef.current;
    if (!mountEl || !outerEl) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setWebglFailed(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      pausedRef.current = true;
      setIsPaused(true);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const getAdaptiveDpr = () => {
      if (isSoftwareGl) return 1;
      const isNarrow = window.innerWidth < 768;
      return Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2);
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(getAdaptiveDpr());
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x090c12, 1);

    const width = Math.max(mountEl.clientWidth, 300);
    const height = Math.max(mountEl.clientHeight, 320);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090c12);
    scene.fog = new THREE.FogExp2(0x090c12, 0.085);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 2.05, 5.15);
    camera.lookAt(0, 1.28, 0);

    // Mandatory procedural studio environment map via PMREMGenerator + RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-point warm/cool studio lighting rig (1 shadow caster, tight frustum)
    const keyLight = new THREE.DirectionalLight(0xfff1da, 2.1);
    keyLight.position.set(3.8, 5.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 15;
    keyLight.shadow.camera.left = -2.8;
    keyLight.shadow.camera.right = 2.8;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -2.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight(0x8eb4f0, 0x121621, 0.85);
    scene.add(hemiFill);

    const rimLight = new THREE.DirectionalLight(0x6d9af2, 0.85);
    rimLight.position.set(-4.0, 3.0, -3.5);
    scene.add(rimLight);

    const sculpture = createClusterSculpture(renderer.capabilities.getMaxAnisotropy());
    sculpture.setMode(modeRef.current);
    setModeFnRef.current = sculpture.setMode;
    scene.add(sculpture.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Gentle damped drag-to-orbit interaction without hijacking vertical mobile scroll
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetYaw = 0.28;
    let currentYaw = 0.28;
    let targetPitch = 0.08;
    let currentPitch = 0.08;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetYaw += dx * 0.008;
      targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.004, -0.35, 0.45);
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.floor(entry.contentRect.width), 240);
        const h = Math.max(Math.floor(entry.contentRect.height), 260);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(getAdaptiveDpr());
        renderer.setSize(w, h, false);
      }
    });
    resizeObserver.observe(mountEl);

    // Pause rendering whenever scrolled out of viewport or tab hidden (battery & mobile friendly)
    let isVisible = true;
    let isTabVisible = !document.hidden;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && isTabVisible && !loopScheduled) {
          lastTime = performance.now();
          scheduleNext();
        }
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(outerEl);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isVisible && isTabVisible && !loopScheduled) {
        lastTime = performance.now();
        scheduleNext();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let frameId = 0;
    let loopScheduled = false;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function scheduleNext() {
      if (disposed || !isVisible || !isTabVisible) {
        loopScheduled = false;
        return;
      }
      loopScheduled = true;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!pausedRef.current) {
        elapsed += dt;
      }

      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 6, dt);
      currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, 6, dt);
      sculpture.root.rotation.y = currentYaw;
      sculpture.root.rotation.x = currentPitch;

      sculpture.update(dt, elapsed, pausedRef.current);
      renderer.render(scene, camera);

      if (isVisible && isTabVisible) {
        scheduleNext();
      } else {
        loopScheduled = false;
      }
    }

    // Render initial frame immediately
    sculpture.update(0.016, 0, pausedRef.current);
    renderer.render(scene, camera);
    scheduleNext();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      setModeFnRef.current = null;
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      sculpture.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  const modes: Array<{ id: TopologyMode; label: string }> = [
    { id: 'dbscan', label: UI_COPY.hero.modes.dbscan[locale] },
    { id: 'voronoi', label: UI_COPY.hero.modes.voronoi[locale] },
    { id: 'hyemst', label: UI_COPY.hero.modes.hyemst[locale] },
  ];

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-[380px] lg:min-h-[520px] h-full w-full flex-col overflow-hidden rounded-2xl border border-[#1E2634] bg-[#090C12]"
    >
      {/* Top minimal spec caption — unobtrusive, zero pulsing dots */}
      <div className="pointer-events-none absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-4 text-xs text-[#98A4B8]">
        <span className="font-mono tracking-tight text-[#C7D2E4]">
          {UI_COPY.hero.sceneTitle[locale]}
        </span>
        <span className="hidden sm:inline text-[#68758A]">{UI_COPY.hero.dragHint[locale]}</span>
      </div>

      {/* Dedicated isolated mount container for Three.js WebGL canvas */}
      {!webglFailed ? (
        <div
          ref={canvasMountRef}
          className="h-full w-full flex-1 cursor-grab active:cursor-grabbing"
          aria-label={UI_COPY.hero.sceneTitle[locale]}
        />
      ) : (
        /* Graceful fallback visual if WebGL is unavailable */
        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
          <svg
            viewBox="0 0 280 220"
            className="h-52 w-64 text-[#E5A93C]"
            fill="none"
            aria-hidden="true"
          >
            <ellipse cx="140" cy="110" rx="92" ry="38" stroke="#2B3547" strokeWidth="1.2" />
            <ellipse
              cx="140"
              cy="110"
              rx="74"
              ry="48"
              transform="rotate(-24 140 110)"
              stroke="#E5A93C"
              strokeOpacity="0.65"
              strokeWidth="1.4"
            />
            <ellipse
              cx="140"
              cy="110"
              rx="56"
              ry="32"
              transform="rotate(32 140 110)"
              stroke="#5C8AE6"
              strokeOpacity="0.7"
              strokeWidth="1.2"
            />
            <polygon
              points="140,86 161,98 161,122 140,134 119,122 119,98"
              stroke="#E5A93C"
              strokeWidth="1.5"
              fill="#141A24"
            />
            <circle cx="96" cy="96" r="4" fill="#E5A93C" />
            <circle cx="108" cy="84" r="3" fill="#E5A93C" />
            <circle cx="182" cy="126" r="4" fill="#5C8AE6" />
            <circle cx="172" cy="138" r="3" fill="#5C8AE6" />
            <circle cx="146" cy="70" r="3.5" fill="#B8C5DA" />
          </svg>
          <p className="mt-2 font-mono text-xs text-[#98A4B8]">MOGA-DBSCAN · Voronoi · HyEMST</p>
        </div>
      )}

      {/* Collapsible compact bottom control dock (solid/rgba backing, zero backdrop-filter over WebGL) */}
      {!webglFailed && (
        <div
          dir="ltr"
          className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex flex-col items-center"
        >
          <button
            type="button"
            onClick={() => setDockOpen((prev) => !prev)}
            className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-[#1E2634] bg-[#0C1018]/95 px-2.5 py-1 text-[11px] font-medium text-[#98A4B8] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5] whitespace-nowrap"
            aria-expanded={dockOpen}
          >
            {dockOpen ? (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{UI_COPY.hero.hideControls[locale]}</span>
              </>
            ) : (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{UI_COPY.hero.showControls[locale]}</span>
              </>
            )}
          </button>

          {dockOpen && (
            <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-xl border border-[#1E2634] bg-[#0C1018]/95 p-1.5 shadow-lg">
              <div className="flex items-center gap-1" role="group" aria-label="Topology mode">
                {modes.map((item) => {
                  const active = mode === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#E5A93C] text-[#07090D]'
                          : 'text-[#98A4B8] hover:bg-[#141A24] hover:text-[#E6ECF5]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="mx-0.5 hidden h-4 w-px bg-[#1E2634] sm:block" aria-hidden="true" />

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#C7D2E4] transition-colors hover:bg-[#141A24] hover:text-[#E6ECF5] whitespace-nowrap shrink-0"
                aria-label={isPaused ? UI_COPY.hero.play[locale] : UI_COPY.hero.pause[locale]}
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                    <span>{UI_COPY.hero.play[locale]}</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#98A4B8]" aria-hidden="true" />
                    <span>{UI_COPY.hero.pause[locale]}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
