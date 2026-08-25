import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useSettings } from "./settings";

type Props = {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onFocus: () => void;
  z: number;
  initial: { x: number; y: number; w: number; h: number };
};

/** Draggable window with a jelly (velocity based squash + skew) feel. */
export function OsWindow({ title, children, onClose, onFocus, z, initial }: Props) {
  const { settings } = useSettings();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: initial.x, y: initial.y });
  const state = useRef({
    dragging: false,
    offX: 0,
    offY: 0,
    vx: 0,
    vy: 0,
    sx: 0,
    sy: 0,
    lx: initial.x,
    ly: initial.y,
    raf: 0,
  });

  useEffect(() => {
    const s = state.current;
    const tick = () => {
      s.raf = requestAnimationFrame(tick);
      s.sx += (s.vx - s.sx) * 0.18;
      s.sy += (s.vy - s.sy) * 0.18;
      s.vx *= s.dragging ? 0.75 : 0.86;
      s.vy *= s.dragging ? 0.75 : 0.86;
      const el = ref.current;
      if (!el) return;
      const j = settings.jelly;
      const skewX = Math.max(-14, Math.min(14, -s.sx * 0.16 * j));
      const skewY = Math.max(-14, Math.min(14, -s.sy * 0.1 * j));
      const stretch = Math.min(0.09, (Math.abs(s.sx) + Math.abs(s.sy)) * 0.0012 * j);
      el.style.transform = `skew(${skewX}deg, ${skewY}deg) scale(${1 + stretch}, ${1 - stretch})`;
    };
    s.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(s.raf);
  }, [settings.jelly]);

  const onPointerDown = (e: React.PointerEvent) => {
    onFocus();
    const s = state.current;
    s.dragging = true;
    s.offX = e.clientX - pos.x;
    s.offY = e.clientY - pos.y;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    const nx = e.clientX - s.offX;
    const ny = Math.max(28, e.clientY - s.offY);
    s.vx = nx - s.lx;
    s.vy = ny - s.ly;
    s.lx = nx;
    s.ly = ny;
    setPos({ x: nx, y: ny });
  };
  const onPointerUp = () => {
    state.current.dragging = false;
  };

  return (
    <div
      className="absolute"
      style={{ left: pos.x, top: pos.y, width: initial.w, height: initial.h, zIndex: z }}
      onPointerDown={onFocus}
    >
      <div
        ref={ref}
        className="glass-panel flex h-full w-full flex-col overflow-hidden rounded-2xl"
        style={{ willChange: "transform" }}
      >
        <div
          className="flex cursor-grab items-center justify-between border-b border-border/40 px-4 py-2.5 active:cursor-grabbing"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
        >
          <span className="select-none text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            {title}
          </span>
          <button
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">{children}</div>
      </div>
    </div>
  );
}
