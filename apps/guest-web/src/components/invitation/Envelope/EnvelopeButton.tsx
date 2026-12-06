import React from 'react';
import { Hand, ChevronRight } from 'lucide-react';

interface EnvelopeButtonProps {
  onClick?: () => void;
  className?: string;
}

/**
 * Illuminated Champagne-Gold Pill Button: "Touch the Seal to Open >"
 *
 * Provides clear interactive call-to-action directly beneath the royal envelope,
 * matching the visual reference with tapping hand icon, golden aura glow, and Lucide ChevronRight.
 */
export const EnvelopeButton: React.FC<EnvelopeButtonProps> = ({
  onClick,
  className = '',
}) => {
  return (
    <button
      onClick={onClick}
      className={`envelope-primary-button ${className}`}
      aria-label="Touch the Seal to Open"
    >
      {/* Hand Tapping Icon */}
      <Hand
        size={17}
        strokeWidth={2}
        color="#34220A"
        style={{ flexShrink: 0, transform: 'rotate(-10deg)' }}
        aria-hidden="true"
      />

      {/* Primary Label */}
      <span>Touch the Seal to Open</span>

      {/* Right Chevron */}
      <ChevronRight
        size={18}
        strokeWidth={2.4}
        color="#34220A"
        style={{ flexShrink: 0, marginLeft: '-2px' }}
        aria-hidden="true"
      />
    </button>
  );
};
