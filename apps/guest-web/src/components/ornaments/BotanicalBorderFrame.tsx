import React from 'react';
import { BotanicalCorner } from './BotanicalCornerOrnaments';

interface BotanicalBorderFrameProps {
  children?: React.ReactNode;
  className?: string;
  goldColor?: string;
  leafColor?: string;
  blossomColor?: string;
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
}) => {
  return (
    <div
      className={`botanical-border-frame ${className}`}
      style={{
        position: 'relative',
        backgroundColor: '#FAF7F2', // Warm Ivory Parchment
        borderRadius: '24px',
        padding: '1.25rem',
        boxShadow:
          '0 28px 65px -12px rgba(0, 0, 0, 0.45), 0 10px 24px -6px rgba(198, 161, 91, 0.18)',
        border: `2px solid ${goldColor}`,
        overflow: 'hidden',
      }}
    >
      {/* Delicate Inner Gold Hairline */}
      <div
        style={{
          position: 'absolute',
          inset: '6px',
          border: '1px solid rgba(198, 161, 91, 0.45)',
          borderRadius: '18px',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Top Left Botanical Cluster */}
      <div style={{ position: 'absolute', top: 4, left: 4, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="top-left"
          size={56}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Top Right Botanical Cluster */}
      <div style={{ position: 'absolute', top: 4, right: 4, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="top-right"
          size={56}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Bottom Left Botanical Cluster */}
      <div style={{ position: 'absolute', bottom: 4, left: 4, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="bottom-left"
          size={56}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Bottom Right Botanical Cluster */}
      <div style={{ position: 'absolute', bottom: 4, right: 4, pointerEvents: 'none', zIndex: 3 }}>
        <BotanicalCorner
          position="bottom-right"
          size={56}
          goldColor={goldColor}
          leafColor={leafColor}
          blossomColor={blossomColor}
        />
      </div>

      {/* Main Card Content */}
      <div style={{ position: 'relative', zIndex: 2 }}>{children}</div>
    </div>
  );
};
