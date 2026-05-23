import { useEffect, useRef } from "react";
import logoUrl from "@assets/d274bc00-772a-4475-9b3c-4a49a5bcb076_1779461616788.png";

type Layer = {
  el: HTMLDivElement;
  depth: number;
  baseX: number;
  baseY: number;
  baseRot: number;
  baseScale: number;
  floatPhase: number;
  floatAmp: number;
};

export function LogoParallaxBg() {
  const containerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<Layer[]>([]);
  const mouseRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const scrollRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const layerEls = Array.from(container.querySelectorAll<HTMLDivElement>("[data-pbg-layer]"));
    layersRef.current = layerEls.map((el, i) => ({
      el,
      depth: Number(el.dataset.depth ?? "0.2"),
      baseX: Number(el.dataset.x ?? "0"),
      baseY: Number(el.dataset.y ?? "0"),
      baseRot: Number(el.dataset.rot ?? "0"),
      baseScale: Number(el.dataset.scale ?? "1"),
      floatPhase: i * 0.7,
      floatAmp: 6 + (i % 3) * 4,
    }));

    const onMove = (e: MouseEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      mouseRef.current.tx = (e.clientX / w - 0.5) * 2;
      mouseRef.current.ty = (e.clientY / h - 0.5) * 2;
    };
    const onScroll = () => { scrollRef.current = window.scrollY; };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.06;
      m.y += (m.ty - m.y) * 0.06;
      const scroll = scrollRef.current;

      for (const L of layersRef.current) {
        const parX = m.x * L.depth * 60;
        const parY = m.y * L.depth * 60 + scroll * L.depth * -0.3;
        const floatY = Math.sin(t * 0.6 + L.floatPhase) * L.floatAmp;
        const floatX = Math.cos(t * 0.4 + L.floatPhase) * L.floatAmp * 0.5;
        const rotY = m.x * L.depth * 14;
        const rotX = -m.y * L.depth * 14;
        const tz = L.depth * -120;

        L.el.style.transform =
          `translate3d(${L.baseX + parX + floatX}px, ${L.baseY + parY + floatY}px, ${tz}px) ` +
          `rotateX(${rotX}deg) rotateY(${rotY}deg) rotateZ(${L.baseRot}deg) ` +
          `scale(${L.baseScale})`;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // depth: 0 = far, 1 = near. opacity scales with depth.
  const layers = [
    { x: -480, y: -200, depth: 0.05, scale: 1.4, rot: -12, opacity: 0.06, blur: 8 },
    { x: 520, y: -260, depth: 0.08, scale: 1.1, rot: 18, opacity: 0.08, blur: 6 },
    { x: -280, y: 240, depth: 0.12, scale: 0.9, rot: 24, opacity: 0.10, blur: 5 },
    { x: 380, y: 280, depth: 0.16, scale: 0.75, rot: -28, opacity: 0.12, blur: 4 },
    { x: -640, y: 80, depth: 0.22, scale: 0.55, rot: 8, opacity: 0.14, blur: 3 },
    { x: 640, y: 60, depth: 0.28, scale: 0.5, rot: -6, opacity: 0.16, blur: 2 },
    { x: -120, y: -340, depth: 0.34, scale: 0.42, rot: 14, opacity: 0.18, blur: 2 },
    { x: 220, y: 380, depth: 0.42, scale: 0.36, rot: -22, opacity: 0.20, blur: 1 },
    { x: 0, y: 0, depth: 0.55, scale: 0.85, rot: 0, opacity: 0.22, blur: 0 },
    { x: -380, y: -60, depth: 0.7, scale: 0.28, rot: 32, opacity: 0.30, blur: 0 },
    { x: 420, y: 200, depth: 0.85, scale: 0.22, rot: -18, opacity: 0.35, blur: 0 },
  ];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
      style={{ perspective: "1400px", perspectiveOrigin: "50% 40%" }}
    >
      {/* deep glow behind everything */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 40%, hsl(240 95% 55% / 0.18) 0%, transparent 70%)",
        }}
      />

      <div
        className="absolute left-1/2 top-1/2"
        style={{ transformStyle: "preserve-3d", willChange: "transform" }}
      >
        {layers.map((L, i) => (
          <div
            key={i}
            data-pbg-layer
            data-depth={L.depth}
            data-x={L.x}
            data-y={L.y}
            data-rot={L.rot}
            data-scale={L.scale}
            className="absolute"
            style={{
              left: "-128px",
              top: "-128px",
              width: 256,
              height: 256,
              opacity: L.opacity,
              filter: `blur(${L.blur}px) drop-shadow(0 0 24px hsl(240 95% 55% / ${0.3 + L.depth * 0.4}))`,
              mixBlendMode: "screen",
              willChange: "transform",
            }}
          >
            <img
              src={logoUrl}
              alt=""
              className="w-full h-full object-contain select-none"
              draggable={false}
              style={{
                imageRendering: "auto",
              }}
            />
          </div>
        ))}
      </div>

      {/* vignette to fade edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 40%, hsl(var(--background)) 100%)",
        }}
      />
    </div>
  );
}
