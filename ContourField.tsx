import { useEffect, useRef } from "react";
import { useSettings } from "./settings";

/**
 * Animated topographic contour field rendered with marching squares.
 * The pointer pushes a soft blob through the field so lines bend around it.
 */
export function ContourField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { settings } = useSettings();
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    let dpr = 1;
    const cell = 14;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, power: 0 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.power = 1;
    };
    const onLeave = () => {
      pointer.power = 0;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);

    const field = (x: number, y: number, t: number, s: typeof settings) => {
      const k = 0.0058 / s.scale;
      let v =
        Math.sin((x + Math.sin(y * k * 1.7 + t * 0.6) * 180) * k * 1.6 + t * 0.35) * 0.9 +
        Math.sin((y - Math.cos(x * k * 1.2 - t * 0.4) * 220) * k * 1.9 - t * 0.22) * 0.8 +
        Math.sin((x * 0.8 + y * 1.1) * k * 1.1 + t * 0.18) * 0.7;

      // soft blobs that make closed rings, like an island on a map
      const blobs: Array<[number, number, number, number]> = [
        [w * 0.18 + Math.sin(t * 0.21) * 60, h * 0.35 + Math.cos(t * 0.17) * 50, 170, 2.4],
        [w * 0.72 + Math.cos(t * 0.13) * 90, h * 0.62 + Math.sin(t * 0.19) * 70, 210, -2.1],
      ];
      for (const [bx, by, r, amp] of blobs) {
        const dx = x - bx;
        const dy = y - by;
        v += amp * Math.exp(-(dx * dx + dy * dy) / (2 * r * r));
      }

      if (pointer.power > 0.01) {
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const r = 140;
        v +=
          3.2 *
          s.mouseStrength *
          pointer.power *
          Math.exp(-(dx * dx + dy * dy) / (2 * r * r));
      }
      return v;
    };

    const lerp = (a: number, b: number, va: number, vb: number, lv: number) =>
      a + ((lv - va) / (vb - va || 1e-6)) * (b - a);

    const start = performance.now();
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const s = settingsRef.current;
      const t = ((performance.now() - start) / 1000) * s.speed;

      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      ctx.clearRect(0, 0, w, h);

      const cols = Math.ceil(w / cell) + 1;
      const rows = Math.ceil(h / cell) + 1;
      const grid = new Float32Array(cols * rows);
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          grid[j * cols + i] = field(i * cell, j * cell, t, s);
        }
      }

      const levels = Math.max(3, Math.round(s.levels));
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (let l = 0; l < levels; l++) {
        const lv = -3 + (6 * (l + 0.5)) / levels;
        const fade = 0.28 + 0.6 * Math.abs(Math.sin(l * 1.3));
        ctx.strokeStyle = `oklch(0.97 ${0.09 * (s.hue ? 1 : 0)} ${s.hue} / ${fade})`;
        ctx.lineWidth = s.lineWidth * (0.7 + (l % 4 === 0 ? 0.9 : 0));
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const x0 = i * cell;
            const y0 = j * cell;
            const x1 = x0 + cell;
            const y1 = y0 + cell;
            const a = grid[j * cols + i]!;
            const b = grid[j * cols + i + 1]!;
            const c = grid[(j + 1) * cols + i + 1]!;
            const d = grid[(j + 1) * cols + i]!;
            let idx = 0;
            if (a > lv) idx |= 8;
            if (b > lv) idx |= 4;
            if (c > lv) idx |= 2;
            if (d > lv) idx |= 1;
            if (idx === 0 || idx === 15) continue;

            const top = () => [lerp(x0, x1, a, b, lv), y0] as const;
            const right = () => [x1, lerp(y0, y1, b, c, lv)] as const;
            const bottom = () => [lerp(x0, x1, d, c, lv), y1] as const;
            const left = () => [x0, lerp(y0, y1, a, d, lv)] as const;

            const seg = (p: readonly [number, number], q: readonly [number, number]) => {
              ctx.moveTo(p[0], p[1]);
              ctx.lineTo(q[0], q[1]);
            };

            switch (idx) {
              case 1:
              case 14:
                seg(left(), bottom());
                break;
              case 2:
              case 13:
                seg(bottom(), right());
                break;
              case 3:
              case 12:
                seg(left(), right());
                break;
              case 4:
              case 11:
                seg(top(), right());
                break;
              case 6:
              case 9:
                seg(top(), bottom());
                break;
              case 7:
              case 8:
                seg(left(), top());
                break;
              case 5:
                seg(left(), top());
                seg(bottom(), right());
                break;
              case 10:
                seg(left(), bottom());
                seg(top(), right());
                break;
            }
          }
        }
        ctx.stroke();
      }

      if (pointer.power > 0) pointer.power += (0 - pointer.power) * 0.004;
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
