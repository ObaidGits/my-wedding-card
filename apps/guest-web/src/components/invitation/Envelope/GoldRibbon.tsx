import React from 'react';

interface GoldRibbonProps {
  isParted?: boolean;
  className?: string;
}

/**
 * 24K Champagne Gold Silk Satin Ribbon & Cascading Swallowtail Tails
 *
 * Implements authentic physical satin fabric:
 * - Wide horizontal champagne-gold satin ribbon band spanning the envelope equator
 * - Multi-stop specular highlights creating natural silk weave luster
 * - Layered silk satin tails cascading downwards with natural flowing folds and V-notch cuts
 * - Smooth parting/relaxing transition when the ceremonial wax seal is released
 */
export const GoldRibbon: React.FC<GoldRibbonProps> = ({ isParted = false, className = '' }) => {
  return (
    <div
      className={`envelope-ribbon-wrapper ${className}`}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 28,
        overflow: 'visible',
        opacity: isParted ? 0 : 1,
        transform: isParted
          ? 'translateZ(6px) scaleY(0.75)'
          : 'translateZ(6px) scaleY(1)',
        transition: 'opacity 0.4s ease, transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      aria-hidden="true"
    >
      {/* 1. Slender Woven Silk Satin Ribbon Band */}
      <div className="envelope-ribbon-band">
        {/* Subtle Central Compression / Cinch behind the Wax Seal */}
        <div className="envelope-ribbon-cinch" />
      </div>

      {/* 2. Refined, Delicate Silk Satin Swallowtail Tails branching neatly beneath the seal */}
      <div className="envelope-ribbon-tails-container">
        <img
          src="/assets/decorations/ribbon_tails_clean.webp"
          alt=""
          decoding="async"
          style={{
            width: '100%',
            height: 'auto',
            display: 'block',
            filter:
              'drop-shadow(0 6px 12px rgba(0, 0, 0, 0.8)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.55))',
            pointerEvents: 'none',
          }}
        />
      </div>
    </div>
  );
};
