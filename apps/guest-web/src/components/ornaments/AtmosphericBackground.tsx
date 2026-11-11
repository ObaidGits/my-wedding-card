import React, { useEffect, useRef } from 'react';

/**
 * Atmospheric Royal Emerald Environment with Botanical Silhouettes
 * Replaces the generic night-sky star particles with:
 * - Deep royal emerald atmospheric vignette (#19392B to #081310)
 * - Very subtle botanical branch and foliage silhouettes framing the edges
 * - Soft ambient golden illumination focused on the invitation
 * - Ultra-subtle, gentle golden floating warmth (respects prefers-reduced-motion)
 */
export const AtmosphericBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Sparse, gentle warm embers (NOT starry galaxy dots)
    const count = Math.min(22, Math.max(12, Math.floor(width / 70)));
    const embers = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.5 + 0.8,
      speedY: -(Math.random() * 0.25 + 0.08), // Very slow drift
      speedX: (Math.random() - 0.5) * 0.12,
      opacity: Math.random() * 0.25 + 0.1,
      opacityDelta: (Math.random() * 0.004 + 0.002) * (Math.random() > 0.5 ? 1 : -1),
    }));

    let isVisible = !document.hidden;
    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        cancelAnimationFrame(animationId);
        animationId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    const render = () => {
      if (!isVisible) return;

      ctx.clearRect(0, 0, width, height);

      for (const ember of embers) {
        ember.y += ember.speedY;
        ember.x += ember.speedX;
        ember.opacity += ember.opacityDelta;

        if (ember.opacity >= 0.45 || ember.opacity <= 0.08) {
          ember.opacityDelta = -ember.opacityDelta;
        }

        if (ember.y < -10) {
          ember.y = height + 10;
          ember.x = Math.random() * width;
        }
        if (ember.x < -10) ember.x = width + 10;
        if (ember.x > width + 10) ember.x = -10;

        ctx.beginPath();
        ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(223, 191, 122, ${Math.max(0, ember.opacity)})`;
        ctx.shadowColor = 'rgba(198, 161, 91, 0.4)';
        ctx.shadowBlur = ember.radius * 2;
        ctx.fill();
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        maxWidth: '100vw',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      {/* Deep Layered Emerald Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 30%, #19392B 0%, #10251E 55%, #081310 100%)',
        }}
      />

      {/* Subtle Warm Amber / Gold Central Illumination */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(900px, 100%)',
          height: 'min(700px, 90vh)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(198, 161, 91, 0.12) 0%, rgba(16, 37, 30, 0) 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Subtle Botanical Silhouettes: Left Foliage */}
      <svg
        style={{
          position: 'absolute',
          top: '-30px',
          left: '-40px',
          width: '320px',
          height: '480px',
          opacity: 0.1,
          pointerEvents: 'none',
        }}
        viewBox="0 0 320 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M -20 -20 Q 80 120 120 280 Q 150 400 110 500" stroke="#4D6B57" strokeWidth="3" />
        {/* Foliage leaves along branch */}
        <path d="M 40 80 Q 90 60 110 85 Q 70 105 40 80 Z" fill="#4D6B57" />
        <path d="M 70 140 Q 130 130 145 160 Q 95 175 70 140 Z" fill="#4D6B57" />
        <path d="M 95 210 Q 165 200 175 235 Q 120 250 95 210 Z" fill="#4D6B57" />
        <path d="M 115 280 Q 185 275 190 310 Q 135 325 115 280 Z" fill="#4D6B57" />
        <path d="M 118 360 Q 175 365 170 400 Q 125 405 118 360 Z" fill="#4D6B57" />
      </svg>

      {/* Subtle Botanical Silhouettes: Right Foliage */}
      <svg
        style={{
          position: 'absolute',
          top: '25%',
          right: '-50px',
          width: '320px',
          height: '520px',
          opacity: 0.08,
          pointerEvents: 'none',
          transform: 'scaleX(-1)',
        }}
        viewBox="0 0 320 480"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M -20 -20 Q 90 140 130 300 Q 150 420 120 500" stroke="#4D6B57" strokeWidth="3" />
        <path d="M 40 80 Q 90 60 110 85 Q 70 105 40 80 Z" fill="#4D6B57" />
        <path d="M 75 150 Q 135 140 150 170 Q 100 185 75 150 Z" fill="#4D6B57" />
        <path d="M 105 230 Q 170 220 180 255 Q 125 270 105 230 Z" fill="#4D6B57" />
        <path d="M 125 310 Q 185 310 185 345 Q 135 355 125 310 Z" fill="#4D6B57" />
      </svg>

      {/* Soft Floating Embers Canvas */}
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0 }} />
    </div>
  );
};
