import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface RoyalPreloaderProps {
  onLoaded?: () => void;
  coupleNames?: string;
  minDurationMs?: number;
}

/**
 * The Imperial Halo & Living Monogram Preloader
 *
 * Designed specifically for universal layman recognition and royal wedding elegance:
 * - Full-screen immersive Imperial Emerald canvas (zero card / zero box container)
 * - 24K Liquid Gold 360° circular progress ring with luminous leading head
 * - Living calligraphy monogram (H ❦ Z) that awakens as loading completes
 * - Crystal-clear Cinzel numeric progress counter (0% -> 100%)
 * - Seamless fade-and-expand dissolution into the Royal Sealed Envelope
 */
export const RoyalPreloader: React.FC<RoyalPreloaderProps> = ({
  onLoaded,
  coupleNames = 'Hafsha & Zeeshan',
  minDurationMs = 1800,
}) => {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem('wedding_preloaded');
    // First-time guests experience the full 1.8s royal ceremony; subsequent loads fast-track to 600ms
    const targetDuration = hasSeen ? 600 : minDurationMs;

    const startTime = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / targetDuration) * 100));
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
        setIsLocked(true);
        sessionStorage.setItem('wedding_preloaded', 'true');

        // Graceful completion hold for 320ms, then seamless dissolve
        setTimeout(() => {
          setIsFading(true);
          setTimeout(() => {
            setIsVisible(false);
            if (onLoaded) onLoaded();
          }, 500);
        }, 320);
      }
    }, 25);

    return () => clearInterval(interval);
  }, [minDurationMs, onLoaded]);

  if (!isVisible) return null;

  // Circular ring geometry calculations
  const ringRadius = 64;
  const circumference = 2 * Math.PI * ringRadius; // ~402.124
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // Calculate coordinates for the luminous molten gold leading tip
  const angleDeg = (progress / 100) * 360 - 90;
  const angleRad = (angleDeg * Math.PI) / 180;
  const tipX = 80 + ringRadius * Math.cos(angleRad);
  const tipY = 80 + ringRadius * Math.sin(angleRad);

  // Background floating stardust coordinates
  const ambientStars = [
    { top: '16%', left: '18%', delay: '0s', size: 3 },
    { top: '22%', right: '20%', delay: '1.2s', size: 2.5 },
    { top: '74%', left: '22%', delay: '0.8s', size: 2.5 },
    { top: '80%', right: '19%', delay: '1.9s', size: 3 },
    { top: '42%', left: '10%', delay: '2.3s', size: 2 },
    { top: '60%', right: '12%', delay: '1.5s', size: 2 },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#06140E', // Deepest Imperial Emerald Noir
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isFading ? 0 : 1,
        transform: isFading ? 'scale(1.06)' : 'scale(1)',
        filter: isFading ? 'blur(6px)' : 'none',
        transition:
          'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1), transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), filter 0.5s ease-out',
        pointerEvents: isFading ? 'none' : 'auto',
        overflow: 'hidden',
      }}
      aria-label="Loading Royal Wedding Invitation"
    >
      <style>
        {`
          @keyframes ambientGlowPulse {
            0%, 100% { opacity: 0.22; transform: scale(1); }
            50% { opacity: 0.38; transform: scale(1.15); }
          }
          @keyframes starTwinkle {
            0%, 100% { opacity: 0.25; transform: scale(0.85); }
            50% { opacity: 0.95; transform: scale(1.3); }
          }
          @keyframes ringLockPulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.04); }
            100% { transform: scale(1); }
          }
          @keyframes sheenSweep {
            0% { transform: translateX(-120%); }
            100% { transform: translateX(120%); }
          }
        `}
      </style>

      {/* Floating Ambient Stardust */}
      {ambientStars.map((star, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            top: star.top,
            left: star.left,
            right: star.right,
            width: `${star.size}px`,
            height: `${star.size}px`,
            borderRadius: '50%',
            backgroundColor: '#C6A15B',
            boxShadow: '0 0 8px rgba(198, 161, 91, 0.85)',
            animation: `starTwinkle 3s infinite ease-in-out ${star.delay}`,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Central Ambient Radial Warmth Glow */}
      <div
        style={{
          position: 'absolute',
          width: '420px',
          height: '420px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(198, 161, 91, 0.24) 0%, rgba(6, 20, 14, 0) 70%)',
          filter: 'blur(35px)',
          animation: 'ambientGlowPulse 4s infinite ease-in-out',
          pointerEvents: 'none',
        }}
      />

      {/* Main Preloader Content (No Box / No Card) */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          animation: isLocked ? 'ringLockPulse 0.4s ease-out' : 'none',
        }}
      >
        {/* Imperial Circular Progress Medallion */}
        <div
          style={{
            position: 'relative',
            width: '160px',
            height: '160px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="160"
            height="160"
            viewBox="0 0 160 160"
            fill="none"
            style={{ overflow: 'visible' }}
          >
            <defs>
              {/* 24K Liquid Gold Metallic Gradient */}
              <linearGradient id="imperialLiquidGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF9E6" />
                <stop offset="30%" stopColor="#E6C47E" />
                <stop offset="65%" stopColor="#C6A15B" />
                <stop offset="100%" stopColor="#8C6721" />
              </linearGradient>

              {/* Monogram Lustrous Calligraphy Gold */}
              <linearGradient id="monogramGold" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9B752E" />
                <stop offset="35%" stopColor="#C6A15B" />
                <stop offset="65%" stopColor="#FFEAA7" />
                <stop offset="100%" stopColor="#C6A15B" />
              </linearGradient>

              {/* Luminous Glow Filter for Progress Stroke */}
              <filter id="royalGoldGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Inactive Background Track Ring */}
            <circle
              cx="80"
              cy="80"
              r={ringRadius}
              stroke="rgba(198, 161, 91, 0.16)"
              strokeWidth="2.5"
              fill="none"
            />

            {/* Inner Concentric Decorative Dashed Halo */}
            <circle
              cx="80"
              cy="80"
              r="55"
              stroke="rgba(198, 161, 91, 0.22)"
              strokeWidth="1"
              strokeDasharray="2.5 4"
              fill="none"
            />

            {/* Active Molten Gold Progress Stroke */}
            <circle
              cx="80"
              cy="80"
              r={ringRadius}
              stroke="url(#imperialLiquidGold)"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 80 80)"
              filter="url(#royalGoldGlow)"
              style={{
                transition: 'stroke-dashoffset 0.08s linear',
              }}
            />

            {/* Luminous Leading Head Tip (Molten gold beacon) */}
            {progress > 0 && progress < 100 && (
              <circle
                cx={tipX}
                cy={tipY}
                r="4.5"
                fill="#FFF9E6"
                filter="url(#royalGoldGlow)"
              />
            )}

            {/* Top Star Coronet Accent */}
            <path
              d="M 80 34 L 81.5 37 L 85 38 L 81.5 39 L 80 42 L 78.5 39 L 75 38 L 78.5 37 Z"
              fill="url(#monogramGold)"
              opacity={0.45 + (progress / 100) * 0.55}
            />

            {/* Living Regal Calligraphy Monogram (H ❦ Z) */}
            <g
              style={{
                opacity: 0.32 + (progress / 100) * 0.68,
                transition: 'opacity 0.15s ease',
              }}
            >
              {/* Calligraphic H */}
              <text
                x="61"
                y="91"
                textAnchor="middle"
                fill="url(#monogramGold)"
                style={{
                  fontFamily: "'Great Vibes', cursive",
                  fontSize: '43px',
                  fontWeight: 500,
                }}
              >
                H
              </text>

              {/* Central Romantic Floral Floret */}
              <path
                d="M 77 78 C 76.5 75.5, 78 74, 80 75.5 C 82 74, 83.5 75.5, 83 78 C 82 81.5, 80 83.5, 80 83.5 C 80 83.5, 78 81.5, 77 78 Z"
                fill="url(#monogramGold)"
              />

              {/* Calligraphic Z */}
              <text
                x="99"
                y="91"
                textAnchor="middle"
                fill="url(#monogramGold)"
                style={{
                  fontFamily: "'Great Vibes', cursive",
                  fontSize: '43px',
                  fontWeight: 500,
                }}
              >
                Z
              </text>
            </g>
          </svg>
        </div>

        {/* Crisp Numeric Progress Percentage */}
        <div
          style={{
            marginTop: '1.5rem',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '1.35rem',
            fontWeight: 700,
            letterSpacing: '3px',
            color: '#FFFDF9',
            textShadow: '0 2px 14px rgba(198, 161, 91, 0.45)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <Sparkles size={14} color="#C6A15B" />
          <span>{progress}%</span>
          <Sparkles size={14} color="#C6A15B" />
        </div>

        {/* Dignified Micro Status Caption */}
        <p
          style={{
            marginTop: '0.45rem',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.68rem',
            letterSpacing: '2.8px',
            textTransform: 'uppercase',
            color: '#C6A15B',
            fontWeight: 600,
          }}
        >
          ✦ Preparing Royal Invitation ✦
        </p>

        {/* Couple Names Heirloom Accent */}
        <p
          style={{
            marginTop: '0.35rem',
            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
            fontStyle: 'italic',
            fontSize: '0.88rem',
            letterSpacing: '0.8px',
            color: '#919780',
            fontWeight: 500,
          }}
        >
          {coupleNames}
        </p>
      </div>
    </div>
  );
};
