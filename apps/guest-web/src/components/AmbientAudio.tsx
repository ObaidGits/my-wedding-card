import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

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
  private sourceAttached = false;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const audio = new Audio();
        audio.loop = true;
        // Defer downloading 1.3MB MP3 until user interacts so envelope & fonts load instantly
        audio.preload = 'none';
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
      if (!this.sourceAttached) {
        this.audio.src = '/audio/wedding-ambient.mp3';
        this.sourceAttached = true;
      }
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

/**
 * Clean Symmetrical Circular Audio Toggle Button
 * Tooltip popup removed completely per user instruction.
 */
export const AmbientAudioToggle: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const unsubscribe = royalAudio.subscribe((active) => {
      setIsPlaying(active);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  const toggleAudio = () => {
    if (isPlaying) {
      royalAudio.stop();
    } else {
      royalAudio.start();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: '1rem',
        right: '1rem',
        zIndex: 50,
      }}
    >
      <button
        onClick={toggleAudio}
        aria-label={isPlaying ? 'Mute ambient royal music' : 'Play ambient royal music'}
        title={isPlaying ? 'Mute ambient royal music' : 'Play ambient royal music'}
        style={{
          width: '42px',
          height: '42px',
          borderRadius: '50%',
          backgroundColor: isPlaying ? 'rgba(212, 175, 55, 0.22)' : 'rgba(17, 31, 26, 0.85)',
          border: '1.5px solid rgba(212, 175, 55, 0.55)',
          color: isPlaying ? '#F7E8AA' : '#C5A059',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          padding: 0,
          boxShadow: isPlaying
            ? '0 0 16px rgba(212, 175, 55, 0.4), inset 0 0 8px rgba(212, 175, 55, 0.2)'
            : '0 4px 12px rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {isPlaying ? (
          <Volume2 size={20} color="#F7E8AA" />
        ) : (
          <VolumeX size={20} style={{ opacity: 0.85 }} />
        )}
      </button>
    </div>
  );
};
