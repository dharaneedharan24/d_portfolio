import { useEffect, useRef } from 'react';
import { useIsTouchDevice } from '../../hooks/useIsTouchDevice.js';
import { useReducedMotion } from '../../hooks/useReducedMotion.js';

export function ParticleBackground() {
  const canvasRef = useRef(null);
  const isTouchPrimary = useIsTouchDevice();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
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

    const getParticleCount = () => {
      if (reducedMotion) return 20;
      if (isTouchPrimary || width < 768) return 26;
      return 48;
    };

    const createParticles = () =>
      Array.from({ length: getParticleCount() }, () => {
        const baseVx = (Math.random() - 0.5) * 0.42;
        const baseVy = (Math.random() - 0.5) * 0.42;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: baseVx,
          vy: baseVy,
          baseVx,
          baseVy,
          radius: 1.3 + Math.random() * 1.7,
          alpha: 0.4 + Math.random() * 0.45,
          bright: Math.random() > 0.35,
        };
      });

    let particles = createParticles();
    const pointer = { x: -9999, y: -9999, active: false, isTouch: false, pulseUntil: 0 };
    let rafId = 0;

    const handleResize = () => {
      const prevWidth = width || 1;
      const prevHeight = height || 1;
      syncCanvasMetrics();
      const scaleX = width / prevWidth;
      const scaleY = height / prevHeight;
      for (let i = 0; i < particles.length; i += 1) {
        particles[i].x *= scaleX;
        particles[i].y *= scaleY;
      }
    };

    const toCanvasCoords = (clientX, clientY) => ({
      x: clientX - rectLeft,
      y: clientY - rectTop,
    });

    const handlePointerMove = (event) => {
      const coords = toCanvasCoords(event.clientX, event.clientY);
      pointer.x = coords.x;
      pointer.y = coords.y;
      pointer.active = true;
      pointer.isTouch = event.pointerType === 'touch';
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const handlePointerDown = (event) => {
      const coords = toCanvasCoords(event.clientX, event.clientY);
      pointer.x = coords.x;
      pointer.y = coords.y;
      pointer.active = true;
      pointer.isTouch = event.pointerType === 'touch';
      pointer.pulseUntil = performance.now() + 420;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const dx = p.x - coords.x;
        const dy = p.y - coords.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 130) {
          const strength = ((130 - dist) / 130) * 1.15;
          p.vx += (dx / dist) * strength;
          p.vy += (dy / dist) * strength;
        }
      }
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const now = performance.now();
      const isPulseActive = now < pointer.pulseUntil;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (!reducedMotion) {
          p.vx += (p.baseVx - p.vx) * 0.028;
          p.vy += (p.baseVy - p.vy) * 0.028;
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < 0) {
            p.x = 0;
            p.vx *= -1;
            p.baseVx *= -1;
          } else if (p.x > width) {
            p.x = width;
            p.vx *= -1;
            p.baseVx *= -1;
          }

          if (p.y < 0) {
            p.y = 0;
            p.vy *= -1;
            p.baseVy *= -1;
          } else if (p.y > height) {
            p.y = height;
            p.vy *= -1;
            p.baseVy *= -1;
          }

          if (pointer.active && (!pointer.isTouch || isPulseActive)) {
            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            const radius = isPulseActive ? 120 : 105;
            if (dist > 0 && dist < radius) {
              const force = ((radius - dist) / radius) * 0.36;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }
        }

        // Soft glowing emerald halo
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = p.bright
          ? `rgba(0, 255, 136, ${p.alpha * 0.15})`
          : `rgba(16, 185, 129, ${p.alpha * 0.13})`;
        ctx.fill();

        // Crisp glowing emerald core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.bright
          ? `rgba(0, 255, 136, ${p.alpha})`
          : `rgba(52, 211, 153, ${p.alpha})`;
        ctx.fill();

        // Thin glowing emerald connecting lines
        const maxDist = isTouchPrimary || width < 768 ? 115 : 145;
        for (let j = i + 1; j < particles.length; j += 1) {
          const other = particles[j];
          const dist = Math.hypot(p.x - other.x, p.y - other.y);
          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.25;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(other.x, other.y);
            ctx.strokeStyle = `rgba(16, 185, 129, ${opacity})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Subtle connection lines from nearby particles to mouse cursor
        if (!reducedMotion && pointer.active && !pointer.isTouch) {
          const cDist = Math.hypot(p.x - pointer.x, p.y - pointer.y);
          if (cDist < 110) {
            const opacity = (1 - cDist / 110) * 0.16;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(0, 255, 136, ${opacity})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    window.addEventListener('resize', handleResize);
    if (!reducedMotion) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('pointerdown', handlePointerDown, { passive: true });
      document.addEventListener('mouseleave', handlePointerLeave);
    }

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [isTouchPrimary, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
      aria-hidden="true"
    />
  );
}
