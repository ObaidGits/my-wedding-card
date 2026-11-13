import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

type AudioListener = (isPlaying: boolean) => void;

/**
 * Royal Wedding Background Audio Engine
 *
 * Plays the official wedding melody at a gentle, soothing background volume.
 * Features:
 * - High-fidelity streaming with loop support
 * - Soft, non-intrusive background volume level (18%)
 * - Smooth fade-in and fade-out transitions
 * - Wax seal chime integration on envelope break
 * - Auto-recovery and user-controlled toggle
 */
class RoyalAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private userMuted = false;
  private listeners: Set<AudioListener> = new Set();
  private readonly backgroundVolume = 0.18; // Soft background level

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio();
        audio.loop = true;
        audio.preload = 'auto';
        // Prefer lightweight 192kbps MP3 stream, with uncompressed WAV fallback
        const canPlayMp3 = audio.canPlayType('audio/mpeg');
        audio.src = canPlayMp3 ? '/audio/wedding-ambient.mp3' : '/audio/wedding-ambient.wav';
        audio.volume = this.backgroundVolume;
        this.audio = audio;

        audio.addEventListener('play', () => {
          this.isPlaying = true;
          this.notify();
        });

        audio.addEventListener('pause', () => {
          this.isPlaying = false;
          this.notify();
        });

        audio.addEventListener('ended', () => {
          this.isPlaying = false;
          this.notify();
        });
      } catch {
        // Audio element not supported in current environment
      }
    }
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.isPlaying);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.listeners.forEach((l) => l(this.isPlaying));
  }

  private getAudioContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  /**
   * Plays a delicate golden chime when breaking the wax seal,
   * then smoothly cross-fades into the background wedding melody.
   */
  public playSealChime(autoStartAmbience = true): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Golden chime arpeggio: C5, E5, G5, C6, E6
      const chimeFreqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chimeFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);

        gain.gain.setValueAtTime(0, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.16, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 1.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 1.5);
      });

      if (autoStartAmbience && !this.isPlaying && !this.userMuted) {
        setTimeout(() => {
          if (!this.userMuted) {
            this.start();
          }
        }, 500);
      }
    } catch {
      // AudioContext fallback
      if (autoStartAmbience && !this.isPlaying && !this.userMuted) {
        this.start();
      }
    }
  }

  public start(): void {
    if (this.isPlaying || !this.audio) return;
    this.userMuted = false;

    try {
      this.audio.volume = 0.01;
      const playPromise = this.audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            this.isPlaying = true;
            this.notify();
            this.fadeIn(this.backgroundVolume, 1200);
          })
          .catch(() => {
            // Autoplay restriction or user interaction required
            this.isPlaying = false;
            this.notify();
          });
      }
    } catch {
      this.isPlaying = false;
      this.notify();
    }
  }

  public stop(): void {
    this.userMuted = true;
    if (!this.audio) return;

    this.fadeOut(400, () => {
      this.audio?.pause();
      this.isPlaying = false;
      this.notify();
    });
  }

  public getStatus(): boolean {
    return this.isPlaying;
  }

  private fadeIn(targetVolume: number, durationMs: number): void {
    if (!this.audio) return;
    const startVolume = this.audio.volume;
    const startTime = performance.now();

    const step = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      if (this.audio) {
        this.audio.volume = startVolume + (targetVolume - startVolume) * progress;
      }
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }

  private fadeOut(durationMs: number, onDone?: () => void): void {
    if (!this.audio) return;
    const startVolume = this.audio.volume;
    const startTime = performance.now();

    const step = () => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      if (this.audio) {
        this.audio.volume = Math.max(0, startVolume * (1 - progress));
      }
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        onDone?.();
      }
    };
    requestAnimationFrame(step);
  }
}

export const royalAudio = new RoyalAudioEngine();

export const AmbientAudioToggle: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipTimeout = useRef<number | null>(null);

  useEffect(() => {
    const unsubscribe = royalAudio.subscribe((active) => {
      setIsPlaying(active);
    });
    return () => {
      unsubscribe();
      if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current);
    };
  }, []);

  const toggleAudio = () => {
    if (isPlaying) {
      royalAudio.stop();
    } else {
      royalAudio.start();
      setShowTooltip(true);
      if (tooltipTimeout.current) clearTimeout(tooltipTimeout.current);
      tooltipTimeout.current = window.setTimeout(() => setShowTooltip(false), 3500);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
      }}
    >
      {showTooltip && (
        <div
          style={{
            backgroundColor: 'rgba(17, 31, 26, 0.95)',
            color: '#F7E8AA',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontFamily: "'Cinzel', serif",
            letterSpacing: '0.5px',
            border: '1px solid rgba(212, 175, 55, 0.4)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
            animation: 'fadeIn 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Sparkles size={12} color="#D4AF37" />
          <span>Playing Royal Wedding Melody</span>
        </div>
      )}

      <button
        onClick={toggleAudio}
        aria-label={isPlaying ? 'Mute ambient royal music' : 'Play ambient royal music'}
        title={isPlaying ? 'Mute ambient royal music' : 'Play ambient royal music'}
        style={{
          height: '42px',
          padding: isPlaying ? '0 14px 0 10px' : '0 12px',
          borderRadius: '24px',
          backgroundColor: isPlaying ? 'rgba(212, 175, 55, 0.22)' : 'rgba(17, 31, 26, 0.85)',
          border: '1.5px solid rgba(212, 175, 55, 0.55)',
          color: isPlaying ? '#F7E8AA' : '#C5A059',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          boxShadow: isPlaying
            ? '0 0 16px rgba(212, 175, 55, 0.4), inset 0 0 8px rgba(212, 175, 55, 0.2)'
            : '0 4px 12px rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {isPlaying ? (
          <>
            <Volume2 size={18} color="#F7E8AA" />
            {/* Animated Equalizer Bars */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '2px',
                height: '14px',
              }}
              aria-hidden="true"
            >
              <span
                style={{
                  width: '2px',
                  backgroundColor: '#D4AF37',
                  borderRadius: '1px',
                  animation: 'eqPulse1 0.8s ease-in-out infinite alternate',
                  height: '10px',
                }}
              />
              <span
                style={{
                  width: '2px',
                  backgroundColor: '#F7E8AA',
                  borderRadius: '1px',
                  animation: 'eqPulse2 0.6s ease-in-out infinite alternate',
                  height: '14px',
                }}
              />
              <span
                style={{
                  width: '2px',
                  backgroundColor: '#D4AF37',
                  borderRadius: '1px',
                  animation: 'eqPulse3 0.9s ease-in-out infinite alternate',
                  height: '8px',
                }}
              />
            </div>
          </>
        ) : (
          <VolumeX size={18} style={{ opacity: 0.85 }} />
        )}
      </button>
    </div>
  );
};
