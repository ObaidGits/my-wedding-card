import { useEffect, useRef, useCallback, useImperativeHandle, forwardRef } from 'react';

export interface FlowerShowerHandle {
  burst: (count?: number) => void;
}

interface FlowerParticle {
  x: number;
  y: number;
  size: number;
  type: 'rose' | 'jasmine' | 'gold_dust';
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  scaleX: number;
  vScaleX: number;
  opacity: number;
  hueOffset: number;
}

/**
 * High-performance, zero-cost Flower Shower Particle Engine.
 * Simulates Damascus pink rose petals, fresh white jasmine blossoms, and gold stardust.
 * Runs 100% on HTML5 Canvas with GPU-assisted rendering and automatically shuts down
 * its requestAnimationFrame loop when idle (0% idle CPU footprint).
 */
export const FlowerShower = forwardRef<FlowerShowerHandle, { autoTrigger?: boolean }>(
  ({ autoTrigger = false }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<FlowerParticle[]>([]);
    const animIdRef = useRef<number | null>(null);
    const isRunningRef = useRef(false);

    // Spawn new burst of celebratory petals
    const burst = useCallback((count = 45) => {
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      const width = canvas.width || window.innerWidth;

      const types: ('rose' | 'jasmine' | 'gold_dust')[] = [
        'rose',
        'rose',
        'rose',
        'jasmine',
        'jasmine',
        'gold_dust',
      ];

      for (let i = 0; i < count; i++) {
        const type = types[Math.floor(Math.random() * types.length)] || 'rose';
        const baseSize =
          type === 'rose'
            ? 14 + Math.random() * 12
            : type === 'jasmine'
              ? 9 + Math.random() * 6
              : 4 + Math.random() * 4;

        particlesRef.current.push({
          x: Math.random() * width,
          y: -20 - Math.random() * 80,
          size: baseSize,
          type,
          vx: (Math.random() - 0.5) * 2.2,
          vy: 1.8 + Math.random() * 2.8,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.05,
          scaleX: 0.6 + Math.random() * 0.4,
          vScaleX: 0.03 + Math.random() * 0.04,
          opacity: 0.95,
          hueOffset: (Math.random() - 0.5) * 15,
        });
      }

      if (!isRunningRef.current) {
        isRunningRef.current = true;
        tick();
      }
    }, []);

    useImperativeHandle(ref, () => ({
      burst,
    }));

    // Main animation loop
    const tick = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        isRunningRef.current = false;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        isRunningRef.current = false;
        return;
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const particles = particlesRef.current;
      const height = canvas.height;
      const width = canvas.width;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        if (!p) continue;

        // Physics update: organic wind oscillation & gravity
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.9;
        p.rotation += p.vRot;
        p.scaleX = Math.cos(p.y * p.vScaleX);

        // Remove fallen petals
        if (p.y > height + 40 || p.x < -40 || p.x > width + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(p.scaleX, 1);
        ctx.globalAlpha = p.opacity;

        if (p.type === 'rose') {
          // Velvet Damascus Rose Petal
          const grad = ctx.createRadialGradient(0, -p.size * 0.2, p.size * 0.1, 0, 0, p.size);
          grad.addColorStop(0, '#FF8A9E');
          grad.addColorStop(0.45, '#E53950');
          grad.addColorStop(1, '#9B1124');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.9, p.size * 0.9, p.size * 0.6, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.9, p.size * 0.6, -p.size * 0.85, -p.size * 0.9, 0, -p.size);
          ctx.fill();

          // Subtle petal vein highlight
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(0, -p.size * 0.7);
          ctx.lineTo(0, p.size * 0.6);
          ctx.stroke();
        } else if (p.type === 'jasmine') {
          // Royal Mogra / Jasmine Flower (4 delicate ivory petals with gold center)
          ctx.fillStyle = '#FFFDF5';
          for (let r = 0; r < 4; r++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath();
            ctx.ellipse(0, p.size * 0.55, p.size * 0.35, p.size * 0.55, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          // Blossom golden pistil center
          ctx.fillStyle = '#D4AF37';
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.25, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Shimmering Golden Stardust
          ctx.fillStyle = '#FFD700';
          ctx.shadowColor = '#FFE082';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        animIdRef.current = requestAnimationFrame(tick);
      } else {
        isRunningRef.current = false;
      }
    };

    // Resize listener
    useEffect(() => {
      const handleResize = () => {
        if (!canvasRef.current) return;
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      };

      handleResize();
      window.addEventListener('resize', handleResize);

      if (autoTrigger) {
        const timer = setTimeout(() => {
          burst(35);
        }, 1200);
        return () => {
          clearTimeout(timer);
          window.removeEventListener('resize', handleResize);
        };
      }

      return () => {
        window.removeEventListener('resize', handleResize);
        if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
      };
    }, [autoTrigger, burst]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 9999,
        }}
      />
    );
  },
);

FlowerShower.displayName = 'FlowerShower';
