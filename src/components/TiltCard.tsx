import { ReactNode, useEffect, useRef } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  sheenOpacity?: number;
}

export function TiltCard({
  children,
  className = '',
  maxTilt = 8,
  sheenOpacity = 0.24,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cardRef.current;
    const sheen = sheenRef.current;
    if (!el || !sheen) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let targetRx = 0;
    let targetRy = 0;
    let currentRx = 0;
    let currentRy = 0;
    let targetX = 50;
    let targetY = 50;
    let currentX = 50;
    let currentY = 50;
    let targetHover = 0;
    let currentHover = 0;
    let rafId = 0;
    let lastTime = performance.now();

    const animate = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const damp = 1 - Math.exp(-11 * dt);
      currentRx += (targetRx - currentRx) * damp;
      currentRy += (targetRy - currentRy) * damp;
      currentX += (targetX - currentX) * damp;
      currentY += (targetY - currentY) * damp;
      currentHover += (targetHover - currentHover) * damp;

      const scale = 1 + currentHover * 0.018;
      el.style.transform = `perspective(760px) rotateX(${currentRx.toFixed(3)}deg) rotateY(${currentRy.toFixed(3)}deg) scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;

      // Dynamic directional shadow shifting opposite tilt angle
      const shadowX = (-currentRy * 2.2).toFixed(1);
      const shadowY = (14 + currentRx * 2.2).toFixed(1);
      el.style.boxShadow =
        currentHover > 0.01
          ? `${shadowX}px ${shadowY}px 42px -14px rgba(0, 0, 0, ${(0.65 * currentHover).toFixed(3)}), 0 0 0 1px rgba(229, 169, 60, ${(0.24 * currentHover).toFixed(3)})`
          : '';

      // Crisp metallic specular sheen tracking cursor
      sheen.style.opacity = currentHover.toFixed(3);
      sheen.style.background = `radial-gradient(460px circle at ${currentX.toFixed(1)}% ${currentY.toFixed(1)}%, rgba(255, 232, 184, ${sheenOpacity}), rgba(229, 169, 60, ${(sheenOpacity * 0.42).toFixed(3)}) 28%, rgba(92, 138, 230, ${(sheenOpacity * 0.16).toFixed(3)}) 50%, transparent 72%)`;

      const settled =
        Math.abs(targetRx - currentRx) < 0.01 &&
        Math.abs(targetRy - currentRy) < 0.01 &&
        Math.abs(targetHover - currentHover) < 0.004;

      if (!settled) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = 0;
        if (targetHover === 0) {
          el.style.transform = '';
          el.style.boxShadow = '';
          sheen.style.opacity = '0';
        }
      }
    };

    const ensureLoop = () => {
      if (rafId === 0) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      targetRy = (px - 0.5) * 2 * maxTilt;
      targetRx = -(py - 0.5) * 2 * maxTilt;
      targetX = px * 100;
      targetY = py * 100;
      targetHover = 1;
      ensureLoop();
    };

    const onPointerLeave = () => {
      targetRx = 0;
      targetRy = 0;
      targetHover = 0;
      ensureLoop();
    };

    el.addEventListener('pointermove', onPointerMove, { passive: true });
    el.addEventListener('pointerleave', onPointerLeave, { passive: true });
    el.addEventListener('pointercancel', onPointerLeave, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerleave', onPointerLeave);
      el.removeEventListener('pointercancel', onPointerLeave);
      el.style.transform = '';
      el.style.boxShadow = '';
    };
  }, [maxTilt, sheenOpacity]);

  return (
    <div
      ref={cardRef}
      style={{ transformStyle: 'preserve-3d' }}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 mix-blend-screen"
      />
    </div>
  );
}
