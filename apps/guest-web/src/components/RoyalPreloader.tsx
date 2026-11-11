import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface RoyalPreloaderProps {
  onLoaded?: () => void;
  coupleNames?: string;
  minDurationMs?: number;
}

/**
 * Royal Cinematic Preloader
 * Features:
 * - Deep imperial emerald velvet backdrop with radial gold ambient halo
 * - Pulsing antique gold crest medallion with bespoke calligraphy ligature (𝓗 ❦ 𝓩)
 * - Shimmering 24k gold foil progress bar
 * - Graceful fade-out transition
 * - Session-storage cache awareness for instantaneous re-entry
 */
export const RoyalPreloader: React.FC<RoyalPreloaderProps> = ({
  onLoaded,
  coupleNames = 'Hafsha & Zeeshan',
  minDurationMs = 1800,
}) => {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Check if already loaded in this session to respect repeat visitors
    const hasSeen = sessionStorage.getItem('wedding_preloaded');
    const targetDuration = hasSeen ? 500 : minDurationMs;

    const startTime = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const pct = Math.min(100, Math.round((elapsed / targetDuration) * 100));
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
        sessionStorage.setItem('wedding_preloaded', 'true');
        setIsFading(true);
        setTimeout(() => {
          setIsVisible(false);
          if (onLoaded) onLoaded();
        }, 500);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [minDurationMs, onLoaded]);

  if (!isVisible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#081711',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: isFading ? 0 : 1,
        transition: 'opacity 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        pointerEvents: isFading ? 'none' : 'auto',
      }}
      aria-label="Loading Royal Wedding Invitation"
    >
      {/* Background Radial Gold Glow */}
      <div
        style={{
          position: 'absolute',
          width: '360px',
          height: '360px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(198, 161, 91, 0.22) 0%, rgba(8, 23, 17, 0) 70%)',
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />

      {/* Central Regal Monogram Medallion */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          animation: 'pulseGlow 2.5s infinite ease-in-out',
        }}
      >
        <svg width="100" height="100" viewBox="0 0 100 100" fill="none">
          <defs>
            <radialGradient id="preloadGoldBody" cx="36%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#FFF6DB" />
              <stop offset="25%" stopColor="#E5C378" />
              <stop offset="55%" stopColor="#C6A15B" />
              <stop offset="85%" stopColor="#8C6721" />
              <stop offset="100%" stopColor="#4A340B" />
            </radialGradient>
            <linearGradient id="preloadInner" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#362507" />
              <stop offset="50%" stopColor="#6E5018" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
          </defs>

          {/* Scalloped Molten Wax Outer */}
          <path
            d="M 50 5 C 58 4, 67 8, 73 13 C 80 19, 86 25, 91 33 C 96 41, 97 50, 96 59 C 94 68, 90 76, 83 83 C 76 90, 67 95, 58 97 C 49 98, 39 97, 31 93 C 23 89, 16 83, 11 75 C 6 67, 4 58, 5 49 C 6 40, 10 31, 16 24 C 23 16, 31 10, 40 6 Z"
            fill="url(#preloadGoldBody)"
            filter="drop-shadow(0 8px 20px rgba(0,0,0,0.75))"
          />

          {/* Concentric Golden Impression Rings */}
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="url(#preloadInner)"
            strokeWidth="1.8"
            fill="none"
            opacity="0.9"
          />
          <circle
            cx="50"
            cy="50"
            r="36"
            stroke="url(#preloadInner)"
            strokeWidth="0.8"
            strokeDasharray="2 2.5"
            fill="none"
            opacity="0.75"
          />

          {/* Top Star Coronet */}
          <path
            d="M 50 19 L 51.5 22.5 L 55 23 L 52.5 25.5 L 53 29 L 50 27 L 47 29 L 47.5 25.5 L 45 23 L 48.5 22.5 Z"
            fill="url(#preloadInner)"
          />

          {/* Bespoke Calligraphy Monogram (H ❦ Z) */}
          <text
            x="38"
            y="58"
            textAnchor="middle"
            fill="url(#preloadInner)"
            style={{
              fontFamily: "'Great Vibes', cursive",
              fontSize: '28px',
              fontWeight: 600,
            }}
          >
            H
          </text>
          <path
            d="M 48 49 C 47.5 47, 49 45.5, 50.5 46.5 C 52 47.5, 50 51.5, 48.5 52.5 C 47.5 53.5, 52 54.5, 53.5 52.5"
            stroke="url(#preloadInner)"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <text
            x="63"
            y="58"
            textAnchor="middle"
            fill="url(#preloadInner)"
            style={{
              fontFamily: "'Great Vibes', cursive",
              fontSize: '28px',
              fontWeight: 600,
            }}
          >
            Z
          </text>
        </svg>

        {/* Couple Names */}
        <h2
          className="gold-foil-living"
          style={{
            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
            fontSize: '1.6rem',
            color: '#FFFDF9',
            fontStyle: 'italic',
            fontWeight: 700,
            marginTop: '1.25rem',
            marginBottom: '0.35rem',
          }}
        >
          {coupleNames}
        </h2>

        {/* Reverent Greeting */}
        <p
          style={{
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.68rem',
            letterSpacing: '2.5px',
            textTransform: 'uppercase',
            color: '#C6A15B',
            marginBottom: '1.5rem',
            fontWeight: 600,
          }}
        >
          ✦ Preparing Your Royal Farmaan ✦
        </p>

        {/* 24k Gold Foil Loading Bar */}
        <div
          style={{
            width: '220px',
            height: '4px',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '4px',
            overflow: 'hidden',
            border: '1px solid rgba(198, 161, 91, 0.3)',
            position: 'relative',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress}%`,
              background:
                'linear-gradient(90deg, #8C6721 0%, #C6A15B 50%, #FDEAA8 80%, #C6A15B 100%)',
              borderRadius: '4px',
              transition: 'width 0.1s linear',
              boxShadow: '0 0 10px rgba(198, 161, 91, 0.8)',
            }}
          />
        </div>

        {/* Progress Percentage */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            marginTop: '0.65rem',
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.65rem',
            letterSpacing: '1.5px',
            color: '#919780',
          }}
        >
          <Sparkles size={11} color="#C6A15B" />
          <span>{progress}%</span>
        </div>
      </div>
    </div>
  );
};
