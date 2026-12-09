import React, { useState, useEffect } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

interface FullscreenControlProps {
  className?: string;
}

/**
 * Top-Right Circular Fullscreen Control Button
 *
 * Minimalist circular gold glassmorphic icon button matching the reference design.
 * Uses official Lucide Maximize2 / Minimize2 icons with consistent gold styling.
 */
export const FullscreenControl: React.FC<FullscreenControlProps> = ({ className = '' }) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
    };
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Fullscreen not supported or blocked
    }
  };

  return (
    <button
      onClick={handleToggle}
      className={`royal-glass-btn ${className}`}
      aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
      style={{
        width: 'clamp(36px, 4.5vw, 42px)',
        height: 'clamp(36px, 4.5vw, 42px)',
        borderRadius: '50%',
        background: 'rgba(5, 25, 18, 0.65)',
        border: '1.2px solid rgba(212, 175, 55, 0.6)',
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.7), inset 0 0 8px rgba(212, 175, 55, 0.15)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        padding: 0,
        position: 'relative',
        transition: 'transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease',
        color: '#DFC373',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.08)';
        e.currentTarget.style.borderColor = '#FFF2BF';
        e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 230, 150, 0.5)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.borderColor = 'rgba(212, 175, 55, 0.6)';
        e.currentTarget.style.boxShadow =
          '0 4px 15px rgba(0, 0, 0, 0.7), inset 0 0 8px rgba(212, 175, 55, 0.15)';
      }}
    >
      {isFullscreen ? (
        <Minimize2 size={18} strokeWidth={2} color="#DFC373" aria-hidden="true" />
      ) : (
        <Maximize2 size={18} strokeWidth={2} color="#DFC373" aria-hidden="true" />
      )}
    </button>
  );
};
