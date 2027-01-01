import { Heart, Sparkles, Star } from "lucide-react";

export function Particles() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 18 }, (_, i) => {
        const Icon = i % 3 === 0 ? Heart : i % 3 === 1 ? Star : Sparkles;
        return (
          <Icon
            key={i}
            className="particle absolute text-pink-300/50"
            style={{
              left: `${(i * 37) % 96}%`,
              top: `${(i * 53) % 92}%`,
              animationDelay: `${(i % 7) * -1.3}s`,
              animationDuration: `${7 + (i % 5)}s`,
              width: 12 + (i % 4) * 7,
            }}
          />
        );
      })}
    </div>
  );
}
