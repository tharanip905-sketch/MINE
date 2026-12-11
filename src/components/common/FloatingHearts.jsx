import { useMemo } from 'react';
import './FloatingHearts.css';

export default function FloatingHearts({ count = 14 }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, idx) => ({
        id: idx,
        left: `${(idx * 7.3 + 5) % 94}%`,
        delay: `${(idx * 0.7) % 6}s`,
        duration: `${7 + (idx % 5) * 1.4}s`,
        size: 12 + (idx % 4) * 5,
        opacity: 0.2 + (idx % 4) * 0.12,
      })),
    [count]
  );

  return (
    <div className="floating-hearts-layer" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart-item"
          style={{
            left: h.left,
            animationDelay: h.delay,
            animationDuration: h.duration,
            fontSize: `${h.size}px`,
            opacity: h.opacity,
          }}
        >
          ♥
        </span>
      ))}
    </div>
  );
}
