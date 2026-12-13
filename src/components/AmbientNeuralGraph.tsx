import { useEffect, useRef } from 'react';

interface Node3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  tone: 'slate' | 'blue' | 'amber';
}

function seededRandom(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

interface AmbientNeuralGraphProps {
  theme: 'dark' | 'light';
}

export function AmbientNeuralGraph({ theme }: AmbientNeuralGraphProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef<'dark' | 'light'>(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = window.innerWidth < 768;
    const nodeCount = isNarrow ? 22 : 36;
    const rand = seededRandom(1998);

    const nodes: Node3D[] = Array.from({ length: nodeCount }, (_, idx) => {
      const tone: Node3D['tone'] =
        idx % 5 === 0 ? 'amber' : idx % 2 === 0 ? 'blue' : 'slate';
      return {
        x: (rand() - 0.5) * 2.2,
        y: (rand() - 0.5) * 1.25,
        z: (rand() - 0.5) * 1.4,
        vx: (rand() - 0.5) * 0.036,
        vy: (rand() - 0.5) * 0.026,
        vz: (rand() - 0.5) * 0.028,
        radius: tone === 'amber' ? 2.8 : tone === 'blue' ? 2.3 : 1.85,
        tone,
      };
    });

    const projected = new Float32Array(nodeCount * 4);

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(Math.floor(rect.width), 300);
      height = Math.max(Math.floor(rect.height), 340);
      dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resize();
        if (prefersReducedMotion) renderFrame(0, 0);
      });
    };
    window.addEventListener('resize', onResize, { passive: true });

    let targetYaw = 0;
    let targetPitch = 0;
    let currentYaw = 0;
    let currentPitch = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetYaw = nx * 0.22;
      targetPitch = ny * 0.14;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let isVisible = true;
    let isTabVisible = !document.hidden;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number, timeSec: number) => {
      const isLight = themeRef.current === 'light';
      const safeDt = Math.min(dt, 0.05);
      const damp = 1 - Math.exp(-3.5 * safeDt);
      currentYaw += (targetYaw - currentYaw) * damp;
      currentPitch += (targetPitch - currentPitch) * damp;

      if (!prefersReducedMotion) {
        for (let i = 0; i < nodeCount; i++) {
          const n = nodes[i];
          n.x += n.vx * safeDt;
          n.y += n.vy * safeDt;
          n.z += n.vz * safeDt;

          if (n.x > 1.15 || n.x < -1.15) n.vx *= -1;
          if (n.y > 0.68 || n.y < -0.68) n.vy *= -1;
          if (n.z > 0.75 || n.z < -0.75) n.vz *= -1;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const yaw = timeSec * 0.042 + currentYaw;
      const pitch = currentPitch;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const scaleX = width * 0.46;
      const scaleY = height * 0.54;
      const cameraDist = 2.65;

      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        const rx = n.x * cosY - n.z * sinY;
        const rz1 = n.x * sinY + n.z * cosY;
        const ry = n.y * cosX - rz1 * sinX;
        const rz = n.y * sinX + rz1 * cosX;

        const perspective = cameraDist / (cameraDist + rz + 0.95);
        const sx = cx + rx * scaleX * perspective;
        const sy = cy + ry * scaleY * perspective;
        const depthAlpha = Math.max(0.28, Math.min(1, (perspective - 0.42) * 1.45));

        const base = i * 4;
        projected[base] = sx;
        projected[base + 1] = sy;
        projected[base + 2] = perspective;
        projected[base + 3] = depthAlpha;
      }

      // Crisp 3D graph connections adapted for dark & light surfaces
      const maxDist = 0.7;
      const maxDistSq = maxDist * maxDist;
      ctx.lineWidth = 1.05;

      for (let i = 0; i < nodeCount; i++) {
        const a = nodes[i];
        const aBase = i * 4;
        for (let j = i + 1; j < nodeCount; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dz = a.z - b.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > maxDistSq) continue;

          const proximity = 1 - Math.sqrt(d2) / maxDist;
          const bBase = j * 4;
          const depth = Math.min(projected[aBase + 3], projected[bBase + 3]);
          const isAmber = a.tone === 'amber' || b.tone === 'amber';
          const alpha = proximity * depth * (isAmber ? 0.36 : 0.27);

          if (alpha < 0.02) continue;

          if (isLight) {
            ctx.strokeStyle = isAmber
              ? `rgba(184, 122, 20, ${alpha.toFixed(3)})`
              : `rgba(46, 103, 204, ${alpha.toFixed(3)})`;
          } else {
            ctx.strokeStyle = isAmber
              ? `rgba(242, 184, 72, ${alpha.toFixed(3)})`
              : `rgba(104, 158, 245, ${alpha.toFixed(3)})`;
          }

          ctx.beginPath();
          ctx.moveTo(projected[aBase], projected[aBase + 1]);
          ctx.lineTo(projected[bBase], projected[bBase + 1]);
          ctx.stroke();
        }
      }

      // Luminous atmospheric nodes
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        const base = i * 4;
        const sx = projected[base];
        const sy = projected[base + 1];
        const p = projected[base + 2];
        const alpha = projected[base + 3];
        const r = Math.max(1.2, n.radius * p);

        if (n.tone === 'amber') {
          ctx.fillStyle = isLight
            ? `rgba(184, 122, 20, ${(alpha * 0.18).toFixed(3)})`
            : `rgba(242, 184, 72, ${(alpha * 0.24).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isLight
            ? `rgba(176, 112, 16, ${(alpha * 0.85).toFixed(3)})`
            : `rgba(248, 202, 98, ${(alpha * 0.9).toFixed(3)})`;
        } else if (n.tone === 'blue') {
          ctx.fillStyle = isLight
            ? `rgba(46, 103, 204, ${(alpha * 0.16).toFixed(3)})`
            : `rgba(96, 154, 250, ${(alpha * 0.2).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isLight
            ? `rgba(42, 96, 196, ${(alpha * 0.78).toFixed(3)})`
            : `rgba(124, 174, 255, ${(alpha * 0.84).toFixed(3)})`;
        } else {
          ctx.fillStyle = isLight
            ? `rgba(82, 98, 122, ${(alpha * 0.52).toFixed(3)})`
            : `rgba(196, 212, 238, ${(alpha * 0.62).toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (!isVisible || !isTabVisible || prefersReducedMotion) {
        frameId = 0;
        return;
      }
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      elapsed += Math.min(dt, 0.05);
      renderFrame(dt, elapsed);
      frameId = requestAnimationFrame(tick);
    };

    const startIfActive = () => {
      if (!prefersReducedMotion && isVisible && isTabVisible && frameId === 0) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        startIfActive();
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      startIfActive();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderFrame(0.016, 0);
    startIfActive();

    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRaf);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Re-render static frame immediately when theme changes under prefers-reduced-motion
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.dispatchEvent(new Event('resize'));
    }
  }, [theme]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div className="absolute inset-0 bg-gradient-to-b from-canvas/15 via-transparent to-canvas" />
    </div>
  );
}
