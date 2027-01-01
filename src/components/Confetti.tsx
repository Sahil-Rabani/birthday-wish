import { useEffect, useRef } from "react";

type Particle = { x: number; y: number; vx: number; vy: number; size: number; color: string; rotation: number; spin: number };

export function Confetti({ active, onDone }: { active: boolean; onDone?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ["#ec4899", "#a78bfa", "#f59e0b", "#fb7185", "#ffffff"];
    const particles: Particle[] = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2,
      y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 14 - 5,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.25,
    }));
    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.19; p.vx *= 0.99; p.rotation += p.spin;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.55);
        ctx.restore();
      });
      if (++frame < 210) requestAnimationFrame(animate);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); onDone?.(); }
    };
    animate();
  }, [active, onDone]);
  return active ? <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[100] h-full w-full" /> : null;
}
