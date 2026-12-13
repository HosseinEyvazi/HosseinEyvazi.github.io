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

export function AmbientNeuralGraph() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = window.innerWidth < 768;
    const nodeCount = isNarrow ? 30 : 54;
    const rand = seededRandom(1998);

    const nodes: Node3D[] = Array.from({ length: nodeCount }, (_, idx) => {
      const tone: Node3D['tone'] =
        idx % 5 === 0 ? 'amber' : idx % 2 === 0 ? 'blue' : 'slate';
      return {
        x: (rand() - 0.5) * 2.4,
        y: (rand() - 0.5) * 1.4,
        z: (rand() - 0.5) * 1.6,
        vx: (rand() - 0.5) * 0.08,
        vy: (rand() - 0.5) * 0.055,
        vz: (rand() - 0.5) * 0.065,
        radius: tone === 'amber' ? 3.2 : tone === 'blue' ? 2.5 : 2.0,
        tone,
      };
    });

    const projected = new Float32Array(nodeCount * 4); // sx, sy, perspective, depthAlpha

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(Math.floor(rect.width), 300);
      height = Math.max(Math.floor(rect.height), 360);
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

    // Responsive 3D pointer parallax
    let targetYaw = 0;
    let targetPitch = 0;
    let currentYaw = 0;
    let currentPitch = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetYaw = nx * 0.45;
      targetPitch = ny * 0.28;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let isVisible = true;
    let isTabVisible = !document.hidden;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (dt: number, timeSec: number) => {
      const safeDt = Math.min(dt, 0.05);
      const damp = 1 - Math.exp(-5.5 * safeDt);
      currentYaw += (targetYaw - currentYaw) * damp;
      currentPitch += (targetPitch - currentPitch) * damp;

      if (!prefersReducedMotion) {
        for (let i = 0; i < nodeCount; i++) {
          const n = nodes[i];
          n.x += n.vx * safeDt;
          n.y += n.vy * safeDt;
          n.z += n.vz * safeDt;

          if (n.x > 1.25 || n.x < -1.25) n.vx *= -1;
          if (n.y > 0.72 || n.y < -0.72) n.vy *= -1;
          if (n.z > 0.85 || n.z < -0.85) n.vz *= -1;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const yaw = timeSec * 0.11 + currentYaw;
      const pitch = Math.sin(timeSec * 0.22) * 0.06 + currentPitch;
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);

      const cx = width * 0.5;
      const cy = height * 0.48;
      const scaleX = width * 0.48;
      const scaleY = height * 0.58;
      const cameraDist = 2.35;

      // Project 3D coordinates into perspective screen space
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        const rx = n.x * cosY - n.z * sinY;
        const rz1 = n.x * sinY + n.z * cosY;
        const ry = n.y * cosX - rz1 * sinX;
        const rz = n.y * sinX + rz1 * cosX;

        const perspective = cameraDist / (cameraDist + rz + 0.95);
        const sx = cx + rx * scaleX * perspective;
        const sy = cy + ry * scaleY * perspective;
        const depthAlpha = Math.max(0.22, Math.min(1.0, (perspective - 0.42) * 1.45));

        const base = i * 4;
        projected[base] = sx;
        projected[base + 1] = sy;
        projected[base + 2] = perspective;
        projected[base + 3] = depthAlpha;
      }

      // Draw 3D synaptic connections + subtle traveling signal pulses
      const maxDist = 0.72;
      const maxDistSq = maxDist * maxDist;
      let edgeCounter = 0;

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

          edgeCounter++;
          const proximity = 1 - Math.sqrt(d2) / maxDist;
          const bBase = j * 4;
          const depth = Math.min(projected[aBase + 3], projected[bBase + 3]);
          const isAmber = a.tone === 'amber' || b.tone === 'amber';
          const alpha = proximity * depth * (isAmber ? 0.44 : 0.3);

          if (alpha < 0.03) continue;

          ctx.lineWidth = isAmber ? 1.15 : 0.95;
          ctx.strokeStyle = isAmber
            ? `rgba(229, 169, 60, ${alpha.toFixed(3)})`
            : `rgba(116, 160, 232, ${alpha.toFixed(3)})`;

          const ax = projected[aBase];
          const ay = projected[aBase + 1];
          const bx = projected[bBase];
          const by = projected[bBase + 1];

          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();

          // Traveling neural impulse along selected active foreground edges
          if (!prefersReducedMotion && edgeCounter % 7 === 0 && depth > 0.55) {
            const t = (timeSec * 0.45 + (i * 0.17 + j * 0.11)) % 1;
            const px = ax + (bx - ax) * t;
            const py = ay + (by - ay) * t;
            ctx.fillStyle = isAmber
              ? `rgba(246, 211, 139, ${(depth * 0.85).toFixed(3)})`
              : `rgba(164, 200, 255, ${(depth * 0.72).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, 1.7, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw depth-scaled 3D nodes with soft atmospheric halo on foreground hubs
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        const base = i * 4;
        const sx = projected[base];
        const sy = projected[base + 1];
        const p = projected[base + 2];
        const alpha = projected[base + 3];
        const r = Math.max(1.2, n.radius * p);

        if (n.tone === 'amber' && alpha > 0.45) {
          ctx.fillStyle = `rgba(229, 169, 60, ${(alpha * 0.18).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        } else if (n.tone === 'blue' && alpha > 0.5) {
          ctx.fillStyle = `rgba(92, 138, 230, ${(alpha * 0.15).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        if (n.tone === 'amber') {
          ctx.fillStyle = `rgba(240, 188, 94, ${(alpha * 0.92).toFixed(3)})`;
        } else if (n.tone === 'blue') {
          ctx.fillStyle = `rgba(116, 160, 236, ${(alpha * 0.85).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(182, 198, 224, ${(alpha * 0.62).toFixed(3)})`;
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

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
      {/* Gentle bottom fade only so the 3D neural constellation stays crisp above */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#07090D] to-transparent" />
    </div>
  );
}
