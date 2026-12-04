import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export function ClickRippleLayer() {
  const reducedMotion = useReducedMotion();
  const [ripples, setRipples] = useState([]);
  const timersRef = useRef(new Map());

  useEffect(() => {
    if (reducedMotion) return undefined;

    const timers = timersRef.current;

    const handlePointerDown = (event) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const x = event.clientX;
      const y = event.clientY;
      const isTouch = event.pointerType === 'touch';

      setRipples((prev) => [
        ...prev.slice(-5),
        { id, x, y, size: isTouch ? 88 : 96 },
      ]);

      const timeoutId = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
        timers.delete(id);
      }, 950);

      timers.set(id, timeoutId);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timers.forEach((tid) => window.clearTimeout(tid));
      timers.clear();
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden="true">
      {ripples.map((ripple) => (
        <div
          key={ripple.id}
          className="pointer-events-none fixed left-0 top-0 will-change-transform"
          style={{ transform: `translate3d(${ripple.x}px, ${ripple.y}px, 0)` }}
        >
          {/* Primary Subtle Emerald Ring */}
          <span
            className="cyber-ripple-ring absolute left-0 top-0 rounded-full border border-[#10b981]/65"
            style={{
              width: ripple.size,
              height: ripple.size,
              background:
                'radial-gradient(circle, rgba(16, 185, 129, 0.11) 0%, transparent 72%)',
            }}
          />

          {/* Secondary Inner Delayed Ring */}
          <span
            className="cyber-ripple-ring-delayed absolute left-0 top-0 rounded-full border border-[#34d399]/50"
            style={{
              width: ripple.size * 0.65,
              height: ripple.size * 0.65,
            }}
          />
        </div>
      ))}
    </div>
  );
}
