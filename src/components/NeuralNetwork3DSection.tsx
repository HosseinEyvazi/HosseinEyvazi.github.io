import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Sparkles } from 'lucide-react';
import { Locale } from '../data/resumeData';

type ArchitectureId = 'rag' | 'vision' | 'clustering';

interface LayerSpec {
  name: { en: string; fa: string };
  short: string;
  count: number;
  tone: 'blue' | 'slate' | 'amber';
}

interface ArchitectureSpec {
  id: ArchitectureId;
  tabLabel: { en: string; fa: string };
  subtitle: { en: string; fa: string };
  layers: LayerSpec[];
}

const ARCHITECTURES: Record<ArchitectureId, ArchitectureSpec> = {
  rag: {
    id: 'rag',
    tabLabel: { en: 'RAG & Transformer', fa: 'RAG و ترنسفورمر' },
    subtitle: {
      en: 'Multi-head attention & vector retrieval pipeline deployed at Neor',
      fa: 'پایپ‌لاین توجه چندسر و بازیابی برداری پیاده‌سازی‌شده در نئور',
    },
    layers: [
      { name: { en: 'Embeddings', fa: 'بردار متن' }, short: 'EMB', count: 4, tone: 'blue' },
      { name: { en: 'Attention', fa: 'توجه چندسر' }, short: 'MHA', count: 6, tone: 'slate' },
      { name: { en: 'Vector Index', fa: 'بازیابی برداری' }, short: 'VEC', count: 5, tone: 'amber' },
      { name: { en: 'Context Fusion', fa: 'تلفیق زمینه' }, short: 'FUS', count: 4, tone: 'slate' },
      { name: { en: 'LLM Output', fa: 'خروجی پاسخ' }, short: 'OUT', count: 3, tone: 'amber' },
    ],
  },
  vision: {
    id: 'vision',
    tabLabel: { en: 'Vision U-Net', fa: 'بینایی U-Net' },
    subtitle: {
      en: 'Encoder-decoder segmentation & pose estimation (Vision-AI-Booklet)',
      fa: 'معماری انکودر-دیکودر سگمنتیشن و تخمین وضعیت (Vision-AI-Booklet)',
    },
    layers: [
      { name: { en: 'Input Frame', fa: 'تصویر ورودی' }, short: 'IMG', count: 6, tone: 'blue' },
      { name: { en: 'Encoder Conv', fa: 'انکودر کانولوشن' }, short: 'ENC', count: 4, tone: 'slate' },
      { name: { en: 'Bottleneck', fa: 'گلوگاه ویژگی' }, short: 'LAT', count: 3, tone: 'amber' },
      { name: { en: 'Skip Decoder', fa: 'دیکودر پرشی' }, short: 'DEC', count: 4, tone: 'slate' },
      { name: { en: 'Seg. Mask', fa: 'ماسک نهایی' }, short: 'MSK', count: 6, tone: 'amber' },
    ],
  },
  clustering: {
    id: 'clustering',
    tabLabel: { en: 'MOGA-DBSCAN', fa: 'MOGA-DBSCAN' },
    subtitle: {
      en: 'Voronoi-guided evolutionary clustering & density outlier scoring (MLKD 2024)',
      fa: 'خوشه‌بندی تکاملی با کران ورونوی و شاخص پرت چگالی (مقاله برتر MLKD 2024)',
    },
    layers: [
      { name: { en: 'Feature Space', fa: 'فضای ویژگی' }, short: 'RAW', count: 5, tone: 'blue' },
      { name: { en: 'Voronoi Cells', fa: 'افراز ورونوی' }, short: 'VOR', count: 6, tone: 'slate' },
      { name: { en: 'Density Index', fa: 'شاخص چگالی' }, short: 'DEN', count: 5, tone: 'amber' },
      { name: { en: 'Pareto Front', fa: 'جبهه پارتو' }, short: 'OPT', count: 4, tone: 'slate' },
      { name: { en: 'Clusters', fa: 'خوشه‌ها' }, short: 'CLS', count: 3, tone: 'amber' },
    ],
  },
};

interface Neuron3D {
  id: number;
  layerIdx: number;
  x: number;
  y: number;
  z: number;
  tx: number;
  ty: number;
  tz: number;
  tone: 'blue' | 'slate' | 'amber';
  activation: number;
  ring: number;
}

interface Synapse3D {
  from: number;
  to: number;
  layerIdx: number;
  highlight: boolean;
}

interface PulsePacket {
  synapseIdx: number;
  progress: number;
  speed: number;
  delay: number;
  amber: boolean;
}

interface NeuralNetwork3DSectionProps {
  locale: Locale;
}

function buildNetworkGraph(spec: ArchitectureSpec): {
  neurons: Neuron3D[];
  synapses: Synapse3D[];
  layerXPositions: number[];
} {
  const neurons: Neuron3D[] = [];
  const synapses: Synapse3D[] = [];
  const layerCount = spec.layers.length;
  const spanX = 2.55;
  const layerXPositions: number[] = [];

  const layerNeuronIds: number[][] = [];
  let nextId = 0;

  for (let l = 0; l < layerCount; l++) {
    const layer = spec.layers[l];
    const lx = -spanX / 2 + (l / (layerCount - 1)) * spanX;
    layerXPositions.push(lx);

    const ids: number[] = [];
    const cols = layer.count >= 5 ? 2 : 1;
    const rows = Math.ceil(layer.count / cols);

    for (let i = 0; i < layer.count; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const countInRow = Math.min(cols, layer.count - row * cols);

      const ly = rows === 1 ? 0 : ((row / (rows - 1)) - 0.5) * 0.96;
      const lz =
        countInRow === 1 ? 0 : ((col / (countInRow - 1)) - 0.5) * 0.68;

      neurons.push({
        id: nextId,
        layerIdx: l,
        x: lx,
        y: ly,
        z: lz,
        tx: lx,
        ty: ly,
        tz: lz,
        tone: layer.tone,
        activation: l === 0 ? 0.55 : 0.15,
        ring: 0,
      });
      ids.push(nextId);
      nextId++;
    }
    layerNeuronIds.push(ids);
  }

  // Clean structured forward connections (skip overly dense hairball lines)
  for (let l = 0; l < layerCount - 1; l++) {
    const src = layerNeuronIds[l];
    const dst = layerNeuronIds[l + 1];
    for (let i = 0; i < src.length; i++) {
      for (let j = 0; j < dst.length; j++) {
        // Keep ~68% structured connectivity for clean visual readability
        const keep =
          src.length <= 4 ||
          dst.length <= 4 ||
          (i + j) % 3 !== 2;
        if (!keep) continue;
        synapses.push({
          from: src[i],
          to: dst[j],
          layerIdx: l,
          highlight: (i + j + l) % 3 === 0,
        });
      }
    }
  }

  return { neurons, synapses, layerXPositions };
}

export function NeuralNetwork3DSection({ locale }: NeuralNetwork3DSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [architecture, setArchitecture] = useState<ArchitectureId>('rag');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [pulseCount, setPulseCount] = useState<number>(1);

  const archRef = useRef<ArchitectureId>(architecture);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const fireWaveRef = useRef<(() => void) | null>(null);
  const rebuildArchRef = useRef<((id: ArchitectureId) => void) | null>(null);

  useEffect(() => {
    archRef.current = architecture;
    rebuildArchRef.current?.(architecture);
  }, [architecture]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      autoRotateRef.current = false;
      setAutoRotate(false);
    }

    let graph = buildNetworkGraph(ARCHITECTURES[archRef.current]);
    let pulses: PulsePacket[] = [];

    const fireWave = (instant = false) => {
      const layerCount = ARCHITECTURES[archRef.current].layers.length;
      // Ignite input layer immediately
      for (const n of graph.neurons) {
        if (n.layerIdx === 0) {
          n.activation = 1.0;
          n.ring = 1.0;
        }
      }
      // Schedule cascading pulses layer by layer
      const newPulses: PulsePacket[] = [];
      for (let l = 0; l < layerCount - 1; l++) {
        const layerSynapses: number[] = [];
        for (let s = 0; s < graph.synapses.length; s++) {
          if (graph.synapses[s].layerIdx === l) layerSynapses.push(s);
        }
        // Pick up to 7 crisp active pathways per layer hop
        const stride = Math.max(1, Math.floor(layerSynapses.length / 7));
        for (let k = 0; k < layerSynapses.length; k += stride) {
          const synIdx = layerSynapses[k];
          newPulses.push({
            synapseIdx: synIdx,
            progress: instant ? 0.35 + (l % 2) * 0.25 : 0,
            speed: 1.55 + ((k * 13) % 5) * 0.08,
            delay: instant ? 0 : l * 0.34 + (k % 3) * 0.04,
            amber: l >= 1 || k % 2 === 0,
          });
        }
      }
      pulses = [...pulses.slice(-40), ...newPulses];
    };

    fireWaveRef.current = () => {
      fireWave(false);
      setPulseCount((c) => c + 1);
    };

    rebuildArchRef.current = (nextId: ArchitectureId) => {
      const prev = graph.neurons;
      const next = buildNetworkGraph(ARCHITECTURES[nextId]);
      // Start new neurons from prior positions for smooth 3D morph transition
      for (let i = 0; i < next.neurons.length; i++) {
        const src = prev[i % prev.length];
        if (src) {
          next.neurons[i].x = src.x;
          next.neurons[i].y = src.y;
          next.neurons[i].z = src.z;
        }
      }
      graph = next;
      pulses = [];
      fireWave(false);
    };

    // Initial wave so the scene opens alive
    fireWave(prefersReducedMotion);

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(Math.floor(rect.width), 280);
      height = Math.max(Math.floor(rect.height), 320);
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
        if (prefersReducedMotion) renderFrame(0);
      });
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Smooth damped 3D orbit (drag) + click-to-pulse
    let targetYaw = -0.34;
    let currentYaw = -0.34;
    let targetPitch = 0.22;
    let currentPitch = 0.22;
    let isDragging = false;
    let dragDist = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      dragDist += Math.abs(dx) + Math.abs(dy);
      targetYaw += dx * 0.0085;
      targetPitch = Math.max(-0.55, Math.min(0.6, targetPitch + dy * 0.006));
    };

    const onPointerUp = () => {
      if (isDragging && dragDist < 7) {
        fireWaveRef.current?.();
      }
      isDragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    let isVisible = true;
    let isTabVisible = !document.hidden;
    let frameId = 0;
    let lastTime = performance.now();
    let waveTimer = 0;

    const projectPoint = (
      x: number,
      y: number,
      z: number,
      cosY: number,
      sinY: number,
      cosX: number,
      sinX: number,
      cx: number,
      cy: number,
      scale: number,
    ) => {
      const rx = x * cosY - z * sinY;
      const rz1 = x * sinY + z * cosY;
      const ry = y * cosX - rz1 * sinX;
      const rz = y * sinX + rz1 * cosX;
      const camDist = 3.9;
      const p = camDist / (camDist + rz + 0.65);
      return {
        sx: cx + rx * scale * p,
        sy: cy + ry * scale * p,
        p,
        rz,
      };
    };

    const renderFrame = (dt: number) => {
      const safeDt = Math.min(dt, 0.05);
      const damp = 1 - Math.exp(-7.5 * safeDt);

      if (autoRotateRef.current && !isDragging && !prefersReducedMotion) {
        targetYaw += safeDt * 0.22;
      }

      currentYaw += (targetYaw - currentYaw) * damp;
      currentPitch += (targetPitch - currentPitch) * damp;

      // Morph neuron positions smoothly + decay activation energy
      const morphDamp = 1 - Math.exp(-8 * safeDt);
      for (const n of graph.neurons) {
        n.x += (n.tx - n.x) * morphDamp;
        n.y += (n.ty - n.y) * morphDamp;
        n.z += (n.tz - n.z) * morphDamp;
        if (!prefersReducedMotion) {
          n.activation = Math.max(0.16, n.activation - safeDt * 0.72);
          n.ring = Math.max(0, n.ring - safeDt * 1.4);
        }
      }

      // Advance forward-pass pulse packets
      if (!prefersReducedMotion) {
        waveTimer += safeDt;
        if (waveTimer > 2.7) {
          waveTimer = 0;
          fireWave(false);
        }

        for (let i = pulses.length - 1; i >= 0; i--) {
          const pkt = pulses[i];
          if (pkt.delay > 0) {
            pkt.delay -= safeDt;
            continue;
          }
          pkt.progress += pkt.speed * safeDt;
          if (pkt.progress >= 1) {
            const syn = graph.synapses[pkt.synapseIdx];
            if (syn && graph.neurons[syn.to]) {
              graph.neurons[syn.to].activation = 1.0;
              graph.neurons[syn.to].ring = 1.0;
            }
            pulses.splice(i, 1);
          }
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cosY = Math.cos(currentYaw);
      const sinY = Math.sin(currentYaw);
      const cosX = Math.cos(currentPitch);
      const sinX = Math.sin(currentPitch);

      const cx = width * 0.5;
      const cy = height * 0.49;
      const scale = Math.min(width * 0.34, height * 0.62);

      // Subtle studio radial floor glow behind center
      const bgGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, scale * 1.55);
      bgGlow.addColorStop(0, 'rgba(92, 138, 230, 0.09)');
      bgGlow.addColorStop(0.55, 'rgba(229, 169, 60, 0.04)');
      bgGlow.addColorStop(1, 'rgba(10, 14, 22, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      const spec = ARCHITECTURES[archRef.current];

      // 1. Project & depth-sort translucent 3D layer glass planes
      const planeEntries = graph.layerXPositions.map((lx, idx) => {
        const halfY = 0.68;
        const halfZ = 0.54;
        const c0 = projectPoint(lx, -halfY, -halfZ, cosY, sinY, cosX, sinX, cx, cy, scale);
        const c1 = projectPoint(lx, -halfY, halfZ, cosY, sinY, cosX, sinX, cx, cy, scale);
        const c2 = projectPoint(lx, halfY, halfZ, cosY, sinY, cosX, sinX, cx, cy, scale);
        const c3 = projectPoint(lx, halfY, -halfZ, cosY, sinY, cosX, sinX, cx, cy, scale);
        const center = projectPoint(lx, 0, 0, cosY, sinY, cosX, sinX, cx, cy, scale);
        const labelPos = projectPoint(lx, halfY + 0.16, 0, cosY, sinY, cosX, sinX, cx, cy, scale);
        return { idx, corners: [c0, c1, c2, c3], rz: center.rz, labelPos, layer: spec.layers[idx] };
      });
      planeEntries.sort((a, b) => b.rz - a.rz);

      for (const plane of planeEntries) {
        const [c0, c1, c2, c3] = plane.corners;
        const isAmberLayer = plane.layer.tone === 'amber';

        ctx.beginPath();
        ctx.moveTo(c0.sx, c0.sy);
        ctx.lineTo(c1.sx, c1.sy);
        ctx.lineTo(c2.sx, c2.sy);
        ctx.lineTo(c3.sx, c3.sy);
        ctx.closePath();
        ctx.fillStyle = isAmberLayer
          ? 'rgba(229, 169, 60, 0.045)'
          : 'rgba(22, 31, 48, 0.34)';
        ctx.fill();

        ctx.lineWidth = 1;
        ctx.strokeStyle = isAmberLayer
          ? 'rgba(229, 169, 60, 0.28)'
          : 'rgba(92, 138, 230, 0.22)';
        ctx.stroke();

        // Crisp monospace short code under each 3D layer plane
        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = isAmberLayer
          ? 'rgba(229, 169, 60, 0.8)'
          : 'rgba(152, 164, 184, 0.72)';
        ctx.fillText(plane.layer.short, plane.labelPos.sx, plane.labelPos.sy);
      }

      // 2. Project all neurons
      const projNeurons = graph.neurons.map((n) => ({
        neuron: n,
        ...projectPoint(n.x, n.y, n.z, cosY, sinY, cosX, sinX, cx, cy, scale),
      }));

      // 3. Draw 3D synaptic edges
      for (const syn of graph.synapses) {
        const a = projNeurons[syn.from];
        const b = projNeurons[syn.to];
        if (!a || !b) continue;
        const depthAlpha = Math.max(0.12, Math.min(0.45, ((a.p + b.p) * 0.5 - 0.55) * 0.9));
        const boost = Math.max(a.neuron.activation, b.neuron.activation) * 0.22;
        ctx.lineWidth = syn.highlight ? 1.05 : 0.8;
        ctx.strokeStyle = syn.highlight
          ? `rgba(116, 160, 232, ${(depthAlpha + boost).toFixed(3)})`
          : `rgba(88, 108, 144, ${(depthAlpha * 0.7 + boost * 0.6).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }

      // 4. Draw luminous traveling forward-pass pulse packets
      for (const pkt of pulses) {
        if (pkt.delay > 0) continue;
        const syn = graph.synapses[pkt.synapseIdx];
        if (!syn) continue;
        const a = projNeurons[syn.from];
        const b = projNeurons[syn.to];
        if (!a || !b) continue;

        const t = pkt.progress;
        const tailT = Math.max(0, t - 0.24);
        const hx = a.sx + (b.sx - a.sx) * t;
        const hy = a.sy + (b.sy - a.sy) * t;
        const tx = a.sx + (b.sx - a.sx) * tailT;
        const ty = a.sy + (b.sy - a.sy) * tailT;
        const pMid = a.p + (b.p - a.p) * t;

        const grad = ctx.createLinearGradient(tx, ty, hx, hy);
        if (pkt.amber) {
          grad.addColorStop(0, 'rgba(229, 169, 60, 0)');
          grad.addColorStop(1, 'rgba(246, 211, 139, 0.95)');
        } else {
          grad.addColorStop(0, 'rgba(92, 138, 230, 0)');
          grad.addColorStop(1, 'rgba(164, 205, 255, 0.95)');
        }

        ctx.lineWidth = Math.max(1.5, 2.4 * pMid);
        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(hx, hy);
        ctx.stroke();

        // Bright pulse head
        ctx.fillStyle = pkt.amber ? '#FCE2A6' : '#CFE3FF';
        ctx.beginPath();
        ctx.arc(hx, hy, Math.max(2.0, 2.9 * pMid), 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Depth-sort & draw 3D shaded spherical neurons + activation ripple rings
      const sortedNeurons = [...projNeurons].sort((a, b) => b.rz - a.rz);
      for (const item of sortedNeurons) {
        const { neuron, sx, sy, p } = item;
        const baseR = (neuron.tone === 'amber' ? 7.2 : 6.2) * p;
        const act = neuron.activation;

        // Expanding activation ripple when hit by a pulse
        if (neuron.ring > 0.04) {
          const ringR = baseR * (1.2 + (1 - neuron.ring) * 2.1);
          ctx.lineWidth = 1.25;
          ctx.strokeStyle =
            neuron.tone === 'blue'
              ? `rgba(116, 168, 245, ${(neuron.ring * 0.72).toFixed(3)})`
              : `rgba(229, 169, 60, ${(neuron.ring * 0.8).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Soft ambient glow halo scaled by activation
        const glowR = baseR * (2.1 + act * 1.15);
        const halo = ctx.createRadialGradient(sx, sy, baseR * 0.3, sx, sy, glowR);
        if (neuron.tone === 'amber' || act > 0.65) {
          halo.addColorStop(0, `rgba(229, 169, 60, ${(0.18 + act * 0.28).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(229, 169, 60, 0)');
        } else if (neuron.tone === 'blue') {
          halo.addColorStop(0, `rgba(92, 138, 230, ${(0.16 + act * 0.24).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(92, 138, 230, 0)');
        } else {
          halo.addColorStop(0, `rgba(148, 172, 212, ${(0.1 + act * 0.2).toFixed(3)})`);
          halo.addColorStop(1, 'rgba(148, 172, 212, 0)');
        }
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, glowR, 0, Math.PI * 2);
        ctx.fill();

        // 3D sphere shading (specular highlight top-left -> rich core -> dark rim)
        const sphereGrad = ctx.createRadialGradient(
          sx - baseR * 0.32,
          sy - baseR * 0.32,
          baseR * 0.12,
          sx,
          sy,
          baseR,
        );
        if (neuron.tone === 'amber' || act > 0.72) {
          sphereGrad.addColorStop(0, '#FFF3D1');
          sphereGrad.addColorStop(0.45, '#E5A93C');
          sphereGrad.addColorStop(1, '#5F3F0F');
        } else if (neuron.tone === 'blue') {
          sphereGrad.addColorStop(0, '#D8E9FF');
          sphereGrad.addColorStop(0.45, '#5C8AE6');
          sphereGrad.addColorStop(1, '#1C315C');
        } else {
          sphereGrad.addColorStop(0, '#DCE6F7');
          sphereGrad.addColorStop(0.5, '#6C7D9B');
          sphereGrad.addColorStop(1, '#1E2738');
        }

        ctx.fillStyle = sphereGrad;
        ctx.beginPath();
        ctx.arc(sx, sy, baseR, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (!isVisible || !isTabVisible) {
        frameId = 0;
        return;
      }
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      renderFrame(dt);
      frameId = requestAnimationFrame(tick);
    };

    const startIfActive = () => {
      if (isVisible && isTabVisible && frameId === 0) {
        lastTime = performance.now();
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        startIfActive();
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      startIfActive();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderFrame(0.016);
    if (!prefersReducedMotion) startIfActive();

    return () => {
      cancelAnimationFrame(frameId);
      cancelAnimationFrame(resizeRaf);
      fireWaveRef.current = null;
      rebuildArchRef.current = null;
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  const activeSpec = ARCHITECTURES[architecture];
  const tabs: ArchitectureId[] = ['rag', 'vision', 'clustering'];

  return (
    <section
      aria-label={locale === 'fa' ? 'معماری سه‌بعدی شبکه عصبی زنده' : 'Interactive 3D Neural Architecture'}
      className="border-t border-[#1E2634] py-14 lg:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-[#1E2634] bg-[#0A0E16]">
          {/* Header bar: Clean editorial title + active layer pipeline readout */}
          <div className="flex flex-col gap-3 border-b border-[#1E2634] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="font-display text-base font-semibold tracking-tight text-[#E6ECF5] sm:text-lg">
                {locale === 'fa'
                  ? 'معماری سه‌بعدی شبکه عصبی و استنتاج زنده'
                  : 'Interactive 3D Neural Architecture'}
              </h2>
              <p className="mt-0.5 text-xs text-[#98A4B8]">{activeSpec.subtitle[locale]}</p>
            </div>

            <p className="text-xs text-[#68758A] whitespace-nowrap">
              {locale === 'fa'
                ? 'برای چرخش بکشید · برای ارسال پالس کلیک کنید'
                : 'Drag to orbit · Click to fire forward pass'}
            </p>
          </div>

          {/* 3D Interactive Canvas Stage */}
          <div
            ref={containerRef}
            className="relative h-[320px] w-full sm:h-[380px] lg:h-[410px]"
          >
            <canvas
              ref={canvasRef}
              style={{ touchAction: 'pan-y' }}
              className="block h-full w-full cursor-grab active:cursor-grabbing"
            />

            {/* Subtle top-corner layer sequence metadata (zero pills) */}
            <div className="pointer-events-none absolute inset-x-5 top-3.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#68758A]">
              <span className="truncate">
                {activeSpec.layers.map((l) => l.name[locale]).join(' → ')}
              </span>
              <span className="font-mono tabular-nums text-[#98A4B8]">
                {locale === 'fa' ? `موج #${pulseCount}` : `Pass #${pulseCount}`}
              </span>
            </div>
          </div>

          {/* Compact bottom control dock — zero backdrop-filter, crisp single-line controls */}
          <div className="flex flex-col items-stretch justify-between gap-3 border-t border-[#1E2634] bg-[#0D121C] px-4 py-3 sm:flex-row sm:items-center sm:px-6">
            <div
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#1E2634] bg-[#07090D] p-1"
              role="tablist"
              aria-label="Neural architecture preset"
            >
              {tabs.map((id) => {
                const active = architecture === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setArchitecture(id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#1A2230] text-[#E6ECF5]'
                        : 'text-[#98A4B8] hover:text-[#E6ECF5]'
                    }`}
                  >
                    {ARCHITECTURES[id].tabLabel[locale]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fireWaveRef.current?.()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5A93C] px-3.5 py-2 text-xs font-semibold text-[#07090D] transition-colors hover:bg-[#F0BC5E] whitespace-nowrap shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{locale === 'fa' ? 'ارسال پالس استنتاج' : 'Fire Forward Pass'}</span>
              </button>

              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2634] bg-[#07090D] px-3 py-2 text-xs font-medium text-[#C7D2E4] transition-colors hover:border-[#2B3547] hover:text-[#E6ECF5] whitespace-nowrap shrink-0"
                aria-label={
                  autoRotate
                    ? locale === 'fa'
                      ? 'توقف چرخش'
                      : 'Pause rotation'
                    : locale === 'fa'
                      ? 'ادامه چرخش'
                      : 'Resume rotation'
                }
              >
                {autoRotate ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#98A4B8]" aria-hidden="true" />
                    <span>{locale === 'fa' ? 'توقف' : 'Pause'}</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#E5A93C]" aria-hidden="true" />
                    <span>{locale === 'fa' ? 'چرخش' : 'Orbit'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
