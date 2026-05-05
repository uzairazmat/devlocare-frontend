import { memo, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils/cn';

interface PixelCanvasProps {
  /** Edge length of each pixel cell in CSS pixels. Default 14. */
  pixelSize?: number;
  /** Cells fade out by this factor every frame. 0..1. Default 0.96 (longer trail). */
  decay?: number;
  /** Brush radius (in cells) under the cursor. Default 5. */
  radius?: number;
  /** Max alpha at the brightest point of the halo, 0..1. Default 0.5. */
  intensity?: number;
  /** When true, the canvas auto-drives a soft idle motion. Default false. */
  autoDemo?: boolean;
  /** CSS variable name to read the brand color from. Default '--fx-pixel'. */
  colorVar?: string;
  /** Honour `prefers-reduced-motion` and freeze animation. Default true. */
  respectReducedMotion?: boolean;
  className?: string;
}

/**
 * Mouse-reactive pixel grid.
 *
 * Reads the brand primary color (a space-separated RGB triplet, e.g.
 * "40 90 72") from the CSS variable `--primary` so it follows the active
 * theme automatically. Implementation:
 *
 *  - 2D grid of intensity values stored in a ref (no React re-renders).
 *  - On mousemove, cells inside `radius` get topped up.
 *  - Each frame, every cell's intensity is multiplied by `decay`.
 *  - Cells with intensity > 0 are filled with rgba(--primary, intensity).
 *  - When idle and `autoDemo` is on, a slow Lissajous path drives the
 *    cursor so the panel never feels dead.
 *
 * No external deps. Cleans up RAF + listeners on unmount.
 */
function PixelCanvasBase({
  pixelSize = 14,
  decay = 0.96,
  radius = 5,
  intensity = 0.5,
  autoDemo = false,
  colorVar = '--fx-pixel',
  respectReducedMotion = true,
  className,
}: PixelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const gridRef = useRef<Float32Array>(new Float32Array(0));
  const sizeRef = useRef({ cols: 0, rows: 0, width: 0, height: 0, dpr: 1 });
  const mouseRef = useRef({ x: -1, y: -1, active: false, lastMoveAt: 0 });
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduceMotion =
      respectReducedMotion &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      const rect = container!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      canvas!.width = Math.floor(width * dpr);
      canvas!.height = Math.floor(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(width / pixelSize);
      const rows = Math.ceil(height / pixelSize);
      sizeRef.current = { cols, rows, width, height, dpr };
      gridRef.current = new Float32Array(cols * rows);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // Listen on `window` so the effect isn't blocked by overlays sitting on
    // top of the canvas (gradient layers, content with z-index, etc.).
    // We compute canvas-relative coordinates and only inject when the
    // pointer is actually inside the canvas bounds.
    function onPointerMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height;
      if (!inside) {
        mouseRef.current.active = false;
        return;
      }
      mouseRef.current = {
        x,
        y,
        active: true,
        lastMoveAt: performance.now(),
      };
    }
    function onPointerLeaveDocument() {
      mouseRef.current.active = false;
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveDocument);

    function readPrimaryRgb(): [number, number, number] {
      const raw = getComputedStyle(document.documentElement)
        .getPropertyValue(colorVar)
        .trim();
      // Tokens are space-separated RGB triplets, e.g. "40 90 72".
      const parts = raw.split(/\s+/).map((n) => parseInt(n, 10));
      if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
        return [parts[0]!, parts[1]!, parts[2]!];
      }
      // Fallback: forest brand.
      return [40, 90, 72];
    }

    function injectAt(px: number, py: number, weight: number) {
      const { cols, rows } = sizeRef.current;
      if (cols === 0 || rows === 0) return;
      const cx = Math.floor(px / pixelSize);
      const cy = Math.floor(py / pixelSize);
      const r2 = radius * radius;
      for (let dy = -radius; dy <= radius; dy++) {
        const y = cy + dy;
        if (y < 0 || y >= rows) continue;
        for (let dx = -radius; dx <= radius; dx++) {
          const x = cx + dx;
          if (x < 0 || x >= cols) continue;
          const d2 = dx * dx + dy * dy;
          if (d2 > r2) continue;
          // Donut/halo falloff: dim center, bright ring at d ≈ radius/2,
          // soft edge. This keeps text readable directly under the cursor
          // while still rendering a luminous halo around it.
          //   ringPeak     0..1..0   peaks at d = radius/2  (bright ring)
          //   centerSoft   1..0      keeps the center barely visible
          const dist = Math.sqrt(d2);
          const ringPeak = Math.sin((Math.PI * dist) / radius);
          const centerSoft = 1 - dist / radius;
          const falloff = 0.2 * centerSoft + 0.8 * ringPeak;
          const idx = y * cols + x;
          const next = gridRef.current[idx]! + weight * falloff * intensity;
          gridRef.current[idx] = Math.min(1, next);
        }
      }
    }

    startRef.current = performance.now();

    function frame(now: number) {
      const { cols, rows, width, height } = sizeRef.current;
      if (cols && rows) {
        const m = mouseRef.current;
        // Auto-demo: gentle figure-8 when the user has been idle.
        if (
          autoDemo &&
          !reduceMotion &&
          (!m.active || now - m.lastMoveAt > 1500)
        ) {
          const t = (now - startRef.current) / 1000;
          const ax = (Math.sin(t * 0.6) * 0.5 + 0.5) * width;
          const ay = (Math.sin(t * 0.9 + 1.3) * 0.5 + 0.5) * height;
          injectAt(ax, ay, 0.8);
        }
        if (m.active) {
          injectAt(m.x, m.y, 1);
        }

        // Clear and redraw with current primary color.
        ctx!.clearRect(0, 0, width, height);
        const [r, g, b] = readPrimaryRgb();

        const grid = gridRef.current;
        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const idx = y * cols + x;
            const v = grid[idx]!;
            if (v < 0.02) {
              if (v !== 0) grid[idx] = 0;
              continue;
            }
            ctx!.fillStyle = `rgba(${r}, ${g}, ${b}, ${v.toFixed(3)})`;
            ctx!.fillRect(x * pixelSize + 1, y * pixelSize + 1, pixelSize - 2, pixelSize - 2);
            grid[idx] = v * decay;
          }
        }
      }

      rafRef.current = requestAnimationFrame(frame);
    }
    rafRef.current = requestAnimationFrame(frame);

    return () => {
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeaveDocument);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [autoDemo, colorVar, decay, intensity, pixelSize, radius, respectReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={cn('relative h-full w-full overflow-hidden', className)}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
    </div>
  );
}

export const PixelCanvas = memo(PixelCanvasBase);
