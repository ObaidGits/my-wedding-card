import React, { useState, useRef, useCallback, useEffect } from 'react';

interface CardTiltProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

export const CardTilt: React.FC<CardTiltProps> = ({ children, className = '', maxTilt = 4.5 }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ x: number; y: number; shineX: number; shineY: number }>({
    x: 0,
    y: 0,
    shineX: 50,
    shineY: 50,
  });
  const [isInteracting, setIsInteracting] = useState(false);
  const animFrameRef = useRef<number | null>(null);

  // Desktop mouse tilt handler
  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const xPct = Math.max(0, Math.min(1, mouseX / width));
      const yPct = Math.max(0, Math.min(1, mouseY / height));

      const tiltX = (yPct - 0.5) * -maxTilt;
      const tiltY = (xPct - 0.5) * maxTilt;

      setTilt({
        x: tiltX,
        y: tiltY,
        shineX: xPct * 100,
        shineY: yPct * 100,
      });
    },
    [maxTilt],
  );

  // Mobile touch tilt handler
  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!containerRef.current || e.touches.length === 0) return;
      const touch = e.touches[0];
      if (!touch) return;
      const rect = containerRef.current.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      const touchX = touch.clientX - rect.left;
      const touchY = touch.clientY - rect.top;

      const xPct = Math.max(0, Math.min(1, touchX / width));
      const yPct = Math.max(0, Math.min(1, touchY / height));

      const tiltX = (yPct - 0.5) * -(maxTilt * 0.8);
      const tiltY = (xPct - 0.5) * (maxTilt * 0.8);

      setTilt({
        x: tiltX,
        y: tiltY,
        shineX: xPct * 100,
        shineY: yPct * 100,
      });
    },
    [maxTilt],
  );

  const handleStartInteraction = () => setIsInteracting(true);

  const handleEndInteraction = () => {
    setIsInteracting(false);
    setTilt({ x: 0, y: 0, shineX: 50, shineY: 50 });
  };

  // Subtle autonomous breathing tilt when not interacting
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const startTime = performance.now();
    const animateBreathing = (now: number) => {
      if (!isInteracting) {
        const elapsed = (now - startTime) / 1000;
        // Very gentle, soothing sine oscillation
        const breathX = Math.sin(elapsed * 0.8) * 1.2;
        const breathY = Math.cos(elapsed * 0.6) * 1.2;
        const shineX = 50 + Math.sin(elapsed * 0.5) * 15;
        const shineY = 50 + Math.cos(elapsed * 0.7) * 15;

        setTilt({
          x: breathX,
          y: breathY,
          shineX,
          shineY,
        });
      }
      animFrameRef.current = requestAnimationFrame(animateBreathing);
    };

    animFrameRef.current = requestAnimationFrame(animateBreathing);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isInteracting]);

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleStartInteraction}
      onMouseLeave={handleEndInteraction}
      onTouchStart={handleStartInteraction}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleEndInteraction}
      onTouchCancel={handleEndInteraction}
      className={className}
      style={{
        perspective: '1400px',
        transformStyle: 'preserve-3d',
        transition: isInteracting ? 'none' : 'transform 0.5s ease',
      }}
    >
      <div
        style={{
          transform: `rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg)`,
          transformStyle: 'preserve-3d',
          transition: isInteracting
            ? 'transform 0.08s ease-out'
            : 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
          position: 'relative',
        }}
      >
        {children}

        {/* Dynamic Specular Light Glint Overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '24px',
            pointerEvents: 'none',
            background: `radial-gradient(circle at ${tilt.shineX.toFixed(1)}% ${tilt.shineY.toFixed(1)}%, rgba(255, 255, 255, ${isInteracting ? 0.22 : 0.08}) 0%, rgba(212, 175, 55, 0.05) 40%, transparent 70%)`,
            mixBlendMode: 'overlay',
            transition: 'opacity 0.3s ease',
            opacity: 1,
          }}
          aria-hidden="true"
        />
      </div>
    </div>
  );
};
