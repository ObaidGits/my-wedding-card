import React from 'react';
import { BotanicalCorner } from './BotanicalCornerOrnaments';

interface BotanicalBorderFrameProps {
  children?: React.ReactNode;
  className?: string;
  goldColor?: string;
  leafColor?: string;
  blossomColor?: string;
  backgroundColor?: string;
  style?: React.CSSProperties;
}

/**
 * Botanical Heirloom Full Border Frame
 * Surrounds the wedding card with four intricate botanical corner clusters,
 * double gold hairline framing, and subtle olive vine motifs along the top and bottom.
 */
export const BotanicalBorderFrame: React.FC<BotanicalBorderFrameProps> = ({
  children,
  className = '',
  goldColor = '#C6A15B',
  leafColor = '#6A7D63',
  blossomColor = '#C79B79',
  backgroundColor = '#FAF7F2',
  style: customStyle,
}) => {
  return (
    <div
      className={`botanical-border-frame ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor, // Theme outer frame background
        backgroundImage: `radial-gradient(${goldColor}26 1px, transparent 1px), radial-gradient(${goldColor}1A 1px, transparent 1px)`,
        backgroundSize: '18px 18px',
        backgroundPosition: '0 0, 9px 9px',
        borderRadius: '18px',
        padding: 'clamp(6px, 1.3cqi, 10px)',
        boxShadow:
          '0 28px 65px -12px rgba(0, 0, 0, 0.45), 0 10px 24px -6px rgba(198, 161, 91, 0.22)',
        border: `2px solid ${goldColor}`,
        boxSizing: 'border-box',
        overflow: 'hidden',
        ...customStyle,
      }}
    >
      {/* Delicate Inner Gold Hairline */}
      <div
        style={{
          position: 'absolute',
          inset: '4px',
          border: `1px solid ${goldColor}88`,
          borderRadius: '14px',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Top Left Botanical Cluster */}
      <div style={{ position: 'absolute', top: 3, left: 3, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="top-left"
          size={46}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Top Right Botanical Cluster */}
      <div style={{ position: 'absolute', top: 3, right: 3, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="top-right"
          size={46}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Bottom Left Botanical Cluster */}
      <div style={{ position: 'absolute', bottom: 3, left: 3, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="bottom-left"
          size={46}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Bottom Right Botanical Cluster */}
      <div style={{ position: 'absolute', bottom: 3, right: 3, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="bottom-right"
          size={46}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Main Card Content */}
      <div style={{ position: 'relative', zIndex: 2, width: '100%', height: '100%' }}>
        {children}
      </div>
    </div>
  );
};
