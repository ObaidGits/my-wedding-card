import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedY: number;
  speedX: number;
  opacity: number;
  opacitySpeed: number;
  maxOpacity: number;
  hue: number;
  isStar: boolean;
  rotation: number;
  rotationSpeed: number;
}

export const GoldDustCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    // Respect user's reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize, { passive: true });

    // Initialize lightweight floating gold embers + twinkling stars
    const particleCount = Math.min(34, Math.max(20, Math.floor(width / 42)));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      const isStar = i % 4 === 0; // 25% are 4-point micro stars
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: isStar ? Math.random() * 2.5 + 2 : Math.random() * 2.0 + 0.8,
        speedY: -(Math.random() * 0.4 + 0.12),
        speedX: (Math.random() - 0.5) * 0.22,
        opacity: Math.random() * 0.4 + 0.1,
        opacitySpeed: (Math.random() * 0.008 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        maxOpacity: Math.random() * 0.45 + 0.45,
        hue: Math.random() * 12 + 42, // Rich warm imperial gold
        isStar,
        rotation: Math.random() * Math.PI,
        rotationSpeed: (Math.random() - 0.5) * 0.015,
      });
    }

    let isVisible = true;
    const handleVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Draw 4-point delicate star (compositor-only, zero CPU shadowBlur)
    const drawStar = (
      cx: number,
      cy: number,
      size: number,
      angle: number,
      color: string,
      glow: string,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      ctx.beginPath();
      ctx.arc(0, 0, size * 1.45, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.fillStyle = color;
      ctx.beginPath();
      // 4-point diamond star shape
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size * 0.35, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
      ctx.quadraticCurveTo(0, 0, -size * 0.35, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size);
      ctx.fill();

      // Center bright glint
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF0';
      ctx.fill();

      ctx.restore();
    };

    const render = () => {
      if (!isVisible) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.y += p.speedY;
        p.x += p.speedX;
        p.opacity += p.opacitySpeed;
        p.rotation += p.rotationSpeed;

        if (p.opacity >= p.maxOpacity || p.opacity <= 0.08) {
          p.opacitySpeed = -p.opacitySpeed;
        }

        // Wrap around screen boundaries smoothly
        if (p.y < -15) {
          p.y = height + 15;
          p.x = Math.random() * width;
        }
        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;

        const alpha = Math.max(0, p.opacity);
        const goldColor = `hsla(${p.hue}, 88%, 68%, ${alpha})`;
        const glowColor = `hsla(${p.hue}, 95%, 62%, ${alpha * 0.24})`;

        if (p.isStar) {
          drawStar(p.x, p.y, p.size, p.rotation, goldColor, glowColor);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.1, 0, Math.PI * 2);
          ctx.fillStyle = glowColor;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = goldColor;
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: 0.95,
      }}
      aria-hidden="true"
    />
  );
};
