import React, { useEffect, useState } from 'react';

interface RoyalPreloaderProps {
  onLoaded?: () => void;
  coupleNames?: string;
  minDurationMs?: number;
  isDataReady?: boolean;
}

const HERO_ENVELOPE_ASSETS = [
  '/assets/decorations/envelope_body_floral_clean.webp',
  '/assets/decorations/envelope_flap_embossed_clean.webp',
  '/assets/decorations/wax_seal_clean.webp',
  '/assets/decorations/ribbon_tails_clean.webp',
  '/assets/decorations/bismillah_gold.webp',
  '/assets/decorations/envelope_leatherette_texture.webp',
];

const AMBIENT_STAGE_ASSETS = [
  '/assets/decorations/lantern_hanging_clean.webp',
  '/assets/decorations/table_fanoos_silk_clean.webp',
  '/assets/decorations/floral_top_left_clean.webp',
  '/assets/decorations/floral_bottom_right_clean.webp',
];

function preloadImageAndDecode(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = done;
    img.src = src;
    if (img.complete) {
      if (typeof img.decode === 'function') {
        img.decode().then(done, done);
      } else {
        done();
      }
    }
  });
}

/**
 * Living Calligraphy Monogram Preloader
 *
 * Prioritizes instant readiness: preloads and decodes core envelope graphics (~150 KB WebP)
 * while streaming corner ambient props in parallel, without blocking on slow external fonts.
 */
export const RoyalPreloader: React.FC<RoyalPreloaderProps> = ({
  onLoaded,
  coupleNames = 'Zeeshan & Hafsha',
  minDurationMs = 950,
  isDataReady = true,
}) => {
  const [progress, setProgress] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [assetProgress, setAssetProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isFading, setIsFading] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  // Preload & decode core hero envelope assets first; warm corner ambient assets in background
  useEffect(() => {
    let cancelled = false;
    const totalSteps = HERO_ENVELOPE_ASSETS.length;
    let loadedSteps = 0;

    const bump = () => {
      loadedSteps += 1;
      if (!cancelled) {
        setAssetProgress(Math.round((loadedSteps / totalSteps) * 100));
      }
    };

    const heroPromises = HERO_ENVELOPE_ASSETS.map((src) => preloadImageAndDecode(src).then(bump));
    // Warm ambient corner props in parallel without blocking initial envelope reveal
    AMBIENT_STAGE_ASSETS.forEach((src) => {
      void preloadImageAndDecode(src);
    });

    const safetyTimeout = setTimeout(() => {
      if (!cancelled) {
        setAssetProgress(100);
        setAssetsReady(true);
      }
    }, 4000);

    Promise.all(heroPromises).then(() => {
      clearTimeout(safetyTimeout);
      if (!cancelled) {
        setAssetProgress(100);
        setAssetsReady(true);
      }
    });

    return () => {
      cancelled = true;
      clearTimeout(safetyTimeout);
    };
  }, []);

  useEffect(() => {
    const hasSeen = sessionStorage.getItem('wedding_preloaded');
    const targetDuration = hasSeen ? 350 : minDurationMs;
    const startTime = performance.now();
    let finishStarted = false;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const interval = setInterval(() => {
      const elapsed = performance.now() - startTime;
      const timePct = Math.min(100, Math.round((elapsed / targetDuration) * 100));
      const allReady = assetsReady && isDataReady;
      const gatedPct = allReady
        ? timePct
        : Math.min(94, Math.min(timePct, Math.max(25, assetProgress)));

      setProgress((prev) => Math.max(prev, gatedPct));

      if (((allReady && timePct >= 100) || elapsed >= 4500) && !finishStarted) {
        finishStarted = true;
        setProgress(100);
        clearInterval(interval);
        setIsComplete(true);
        sessionStorage.setItem('wedding_preloaded', 'true');

        fadeTimer = setTimeout(() => {
          setIsFading(true);
          hideTimer = setTimeout(() => {
            setIsVisible(false);
            if (onLoaded) onLoaded();
          }, 420);
        }, 220);
      }
    }, 25);

    return () => {
      clearInterval(interval);
      if (fadeTimer) clearTimeout(fadeTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [minDurationMs, onLoaded, assetsReady, assetProgress, isDataReady]);

  if (!isVisible) return null;

  // Mask path lengths
  const hLength = 220;
  const zLength = 160;

  // Phase progressions
  // Phase 1 (0% - 45%): Letter "H" is inscribed
  const hPct = Math.min(1, Math.max(0, progress / 45));
  const hOffset = hLength * (1 - hPct);

  // Phase 2 (45% - 55%): Central romantic heart floret "❦" is inscribed
  const knotPct = Math.min(1, Math.max(0, (progress - 45) / 10));

  // Phase 3 (55% - 92%): Letter "Z" is inscribed
  const zPct = Math.min(1, Math.max(0, (progress - 55) / 37));
  const zOffset = zLength * (1 - zPct);

  // Dynamic coordinates of the luminous molten gold quill nib
  let tipX = 0;
  let tipY = 0;
  let showTip = true;

  if (progress <= 45) {
    if (hPct < 0.35) {
      const t = hPct / 0.35;
      tipX = 44 + (50 - 44) * t;
      tipY = 66 + (101 - 66) * t;
    } else if (hPct < 0.6) {
      const t = (hPct - 0.35) / 0.25;
      tipX = 49 + (65 - 49) * t;
      tipY = 84 + (81 - 84) * t;
    } else {
      const t = (hPct - 0.6) / 0.4;
      tipX = 68 + (73 - 68) * t;
      tipY = 62 + (103 - 62) * t;
    }
  } else if (progress <= 55) {
    tipX = 80;
    tipY = 78;
  } else if (progress <= 92) {
    if (zPct < 0.3) {
      const t = zPct / 0.3;
      tipX = 87 + (112 - 87) * t;
      tipY = 64;
    } else if (zPct < 0.7) {
      const t = (zPct - 0.3) / 0.4;
      tipX = 112 + (88 - 112) * t;
      tipY = 64 + (100 - 64) * t;
    } else {
      const t = (zPct - 0.7) / 0.3;
      tipX = 88 + (115 - 88) * t;
      tipY = 100 + (94 - 100) * t;
    }
  } else {
    showTip = false;
  }

  // Width of the expanding royal golden flourish hairline
  const flourishWidth = Math.round((progress / 100) * 150);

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
      aria-label="Inscribing Royal Wedding Invitation"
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
          @keyframes royalMedallionLock {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }
          @keyframes sheenSweep {
            0% { transform: translateX(-150%); opacity: 0; }
            50% { opacity: 0.7; }
            100% { transform: translateX(150%); opacity: 0; }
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

      {/* Central Regal Calligraphy Medallion */}
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          animation: isComplete ? 'royalMedallionLock 0.4s ease-out' : 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '180px',
            height: '180px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg
            width="180"
            height="180"
            viewBox="0 0 160 160"
            fill="none"
            style={{ overflow: 'visible' }}
          >
            <defs>
              {/* 24K Living Gold Metallic Gradient */}
              <linearGradient id="monogramGold" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9B752E" />
                <stop offset="35%" stopColor="#C6A15B" />
                <stop offset="65%" stopColor="#FFEAA7" />
                <stop offset="100%" stopColor="#C6A15B" />
              </linearGradient>

              {/* Luminous Glow for Quill Nib */}
              <filter id="nibGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              {/* Dynamic Calligraphy Stroke Mask for "H" */}
              <mask id="calligraphyMaskH">
                <path
                  d="M 44 68 C 42 61, 48 54, 54 57 C 58 60, 56 70, 54 78 C 52 86, 51 95, 50 101 C 49.5 104, 46 105, 44 102 C 42 100, 45 96, 48 93 M 49 84 C 54 81, 60 78, 65 81 C 67 82, 68 84, 68 87 M 68 62 C 67 72, 65 86, 64 98 C 63.5 103, 67 105, 73 103"
                  stroke="white"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  strokeDasharray={hLength}
                  strokeDashoffset={hOffset}
                />
              </mask>

              {/* Dynamic Calligraphy Stroke Mask for "Z" */}
              <mask id="calligraphyMaskZ">
                <path
                  d="M 87 66 C 88 63, 91 62, 95 62 L 112 62 C 105 74, 96 87, 88 100 C 94 99, 103 99, 110 100 C 114 101, 116 98, 115 94"
                  stroke="white"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                  strokeDasharray={zLength}
                  strokeDashoffset={zOffset}
                />
              </mask>
            </defs>

            {/* Concentric Outer Regal Frame */}
            <circle
              cx="80"
              cy="80"
              r="64"
              stroke="rgba(198, 161, 91, 0.22)"
              strokeWidth="1.5"
              fill="none"
            />
            <circle
              cx="80"
              cy="80"
              r="56"
              stroke="rgba(198, 161, 91, 0.16)"
              strokeWidth="1"
              strokeDasharray="2.5 3.5"
              fill="none"
            />

            {/* Top Coronet Star Accent */}
            <path
              d="M 80 34 L 81.5 37 L 85 38 L 81.5 39 L 80 42 L 78.5 39 L 75 38 L 78.5 37 Z"
              fill="url(#monogramGold)"
              opacity={0.35 + (progress / 100) * 0.65}
            />

            {/* Ghost Monogram (Faint structural blueprint) */}
            <text
              x="61"
              y="91"
              textAnchor="middle"
              fill="#C6A15B"
              opacity="0.18"
              style={{
                fontFamily: "'Great Vibes', cursive",
                fontSize: '43px',
                fontWeight: 500,
              }}
            >
              H
            </text>
            <path
              d="M 77 78 C 76.5 75.5, 78 74, 80 75.5 C 82 74, 83.5 75.5, 83 78 C 82 81.5, 80 83.5, 80 83.5 C 80 83.5, 78 81.5, 77 78 Z"
              fill="#C6A15B"
              opacity="0.18"
            />
            <text
              x="99"
              y="91"
              textAnchor="middle"
              fill="#C6A15B"
              opacity="0.18"
              style={{
                fontFamily: "'Great Vibes', cursive",
                fontSize: '43px',
                fontWeight: 500,
              }}
            >
              Z
            </text>

            {/* Living Inscribed 24K Gold Monogram (Handwritten in real time) */}
            <g mask="url(#calligraphyMaskH)">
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
            </g>

            <g style={{ opacity: knotPct, transition: 'opacity 0.1s linear' }}>
              <path
                d="M 77 78 C 76.5 75.5, 78 74, 80 75.5 C 82 74, 83.5 75.5, 83 78 C 82 81.5, 80 83.5, 80 83.5 C 80 83.5, 78 81.5, 77 78 Z"
                fill="url(#monogramGold)"
              />
            </g>

            <g mask="url(#calligraphyMaskZ)">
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

            {/* Luminous Molten Gold Quill Nib (Moving pen tip) */}
            {showTip && progress > 0 && (
              <>
                <circle cx={tipX} cy={tipY} r="3" fill="#FFFFFF" filter="url(#nibGlow)" />
                <circle
                  cx={tipX}
                  cy={tipY}
                  r="5"
                  fill="#FFF4D0"
                  opacity="0.75"
                  filter="url(#nibGlow)"
                />
              </>
            )}
          </svg>
        </div>

        {/* Expanding Royal Golden Flourish Rule */}
        <div
          style={{
            height: '1.2px',
            width: `${flourishWidth}px`,
            maxWidth: '150px',
            background:
              'linear-gradient(90deg, transparent 0%, #8C6721 20%, #FDEAA8 50%, #8C6721 80%, transparent 100%)',
            marginTop: '0.9rem',
            marginBottom: '0.65rem',
            boxShadow: '0 0 8px rgba(198, 161, 91, 0.4)',
            transition: 'width 0.05s linear',
          }}
        />

        {/* Dignified Micro Status Caption */}
        <p
          style={{
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: '0.72rem',
            letterSpacing: '3px',
            textTransform: 'uppercase',
            color: '#C6A15B',
            fontWeight: 600,
            textShadow: '0 2px 10px rgba(0,0,0,0.6)',
          }}
        >
          ✦ Inscribing Royal Invitation ✦
        </p>

        {/* Couple Names Heirloom Accent */}
        <p
          style={{
            marginTop: '0.35rem',
            fontFamily: "var(--font-serif, 'Playfair Display', serif)",
            fontStyle: 'italic',
            fontSize: '0.92rem',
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
