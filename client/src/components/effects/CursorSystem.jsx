import { useEffect, useRef } from 'react';
import { useIsTouchDevice } from '../../hooks/useIsTouchDevice.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

const TRAIL_POOL_SIZE = 12;

export function CursorSystem() {
  const isTouchPrimary = useIsTouchDevice();
  const reducedMotion = useReducedMotion();

  const spotlightRef = useRef(null);
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (isTouchPrimary || reducedMotion) return undefined;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rectLeft = 0;
    let rectTop = 0;

    const syncCanvasMetrics = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      rectLeft = rect.left;
      rectTop = rect.top;
      width = rect.width || document.documentElement.clientWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasMetrics();

    const pointer = { x: 0, y: 0, active: false };
    const ring = { x: 0, y: 0 };
    const trail = [];
    let lastSpawnX = 0;
    let lastSpawnY = 0;
    let rafId = 0;

    const hideCursorVisuals = () => {
      pointer.active = false;
      if (spotlightRef.current) spotlightRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
      if (dotRef.current) dotRef.current.style.opacity = '0';
    };

    const handlePointerMove = (event) => {
      if (event.pointerType === 'touch') {
        hideCursorVisuals();
        return;
      }

      const x = event.clientX - rectLeft;
      const y = event.clientY - rectTop;

      if (!pointer.active) {
        // Snap immediately on first entry to avoid jumping from (0,0)
        ring.x = x;
        ring.y = y;
        lastSpawnX = x;
        lastSpawnY = y;
      }

      pointer.x = x;
      pointer.y = y;
      pointer.active = true;

      // Keep crisp 1:1 tracking for the inner dot directly on pointermove
      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      }

      const dist = Math.hypot(x - lastSpawnX, y - lastSpawnY);
      if (dist > 10) {
        trail.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          life: 1,
          size: 1.3 + Math.random() * 1.1,
        });
        if (trail.length > TRAIL_POOL_SIZE) {
          trail.shift();
        }
        lastSpawnX = x;
        lastSpawnY = y;
      }
    };

    const handlePointerDown = (event) => {
      if (event.pointerType === 'touch') {
        hideCursorVisuals();
      }
    };

    const animate = () => {
      if (pointer.active) {
        ring.x += (pointer.x - ring.x) * 0.22;
        ring.y += (pointer.y - ring.y) * 0.22;

        if (spotlightRef.current) {
          spotlightRef.current.style.opacity = '1';
          spotlightRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
        }
        if (ringRef.current) {
          ringRef.current.style.opacity = '1';
          ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
        }
        if (dotRef.current) {
          dotRef.current.style.opacity = '1';
          dotRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
        }
      }

      ctx.clearRect(0, 0, width, height);
      for (let i = trail.length - 1; i >= 0; i -= 1) {
        const p = trail[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.065;
        if (p.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 255, 136, ${p.life * 0.42})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('resize', syncCanvasMetrics);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', hideCursorVisuals);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasMetrics);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', hideCursorVisuals);
    };
  }, [isTouchPrimary, reducedMotion]);

  if (isTouchPrimary || reducedMotion) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      {/* Soft Emerald Cursor Spotlight (centered at exact cursor via translate(-50%, -50%)) */}
      <div
        ref={spotlightRef}
        className="fixed left-0 top-0 h-[280px] w-[280px] rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, rgba(0, 255, 136, 0.028) 42%, rgba(0, 29, 20, 0) 72%)',
        }}
      />

      {/* DPR-Scaled Canvas Particle Trail */}
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      {/* Smooth Interpolated Outer Ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-6 w-6 rounded-full border border-[#10b981]/50 opacity-0 transition-opacity duration-150 will-change-transform"
      />

      {/* Exact 1:1 Inner Cursor Dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-[#00ff88]/90 opacity-0 shadow-[0_0_8px_rgba(0,255,136,0.75)] transition-opacity duration-150 will-change-transform"
      />
    </div>
  );
}
