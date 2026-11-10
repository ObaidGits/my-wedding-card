import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';

type AudioListener = (isPlaying: boolean) => void;

/**
 * Procedural Royal Palace Ambient Sound Synthesizer.
 * 100% Free, Zero External Audio Files, 0 KB network payload.
 * Generates an ethereal, calming acoustic Santoor/Harp pentatonic melody using the Web Audio API.
 */
class RoyalAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private masterGain: GainNode | null = null;
  private listeners: Set<AudioListener> = new Set();
  private userMuted = false;

  // Gentle palace pentatonic scale (Hz)
  private readonly notes = [
    261.63, // C4
    293.66, // D4
    329.63, // E4
    392.0, // G4
    440.0, // A4
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.0, // A5
  ];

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

  public playSealChime(autoStartAmbience = true): void {
    try {
      const ctx = this.getAudioContext();
      const now = ctx.currentTime;

      // Golden chime arpeggio on seal break: C5, E5, G5, C6
      const chimeFreqs = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chimeFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);

        gain.gain.setValueAtTime(0, now + idx * 0.07);
        gain.gain.linearRampToValueAtTime(0.18, now + idx * 0.07 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 1.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 1.5);
      });

      if (autoStartAmbience && !this.isPlaying && !this.userMuted) {
        // Start melody smoothly after chime
        setTimeout(() => {
          if (!this.userMuted) {
            this.start();
          }
        }, 600);
      }
    } catch {
      // AudioContext restricted in environment
    }
  }

  public start(): void {
    if (this.isPlaying) return;
    try {
      const ctx = this.getAudioContext();
      this.isPlaying = true;
      this.userMuted = false;

      this.masterGain = ctx.createGain();
      // Gentle fade in
      this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 1.2);
      this.masterGain.connect(ctx.destination);

      let step = 0;
      const melodySequence = [0, 2, 4, 3, 5, 4, 2, 1, 3, 2, 0, 4, 6, 5, 3, 2, 7, 5, 4, 2];

      const playNextNote = () => {
        if (!this.isPlaying || !this.ctx || !this.masterGain) return;

        const noteIdx = melodySequence[step % melodySequence.length] ?? 0;
        const freq = this.notes[noteIdx % this.notes.length] ?? 440;
        step++;

        const now = this.ctx.currentTime;
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        // Santoor acoustic timbre: warm fundamental + delicate harmonic shimmer
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(freq, now);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 2, now); // Second harmonic shimmer

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1700, now);

        // Natural plucked acoustic envelope
        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.16, now + 0.03);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

        osc1.connect(noteGain);
        osc2.connect(noteGain);
        noteGain.connect(filter);
        filter.connect(this.masterGain);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 2.5);
        osc2.stop(now + 2.5);

        // Humanized tempo variation
        const delay = 680 + Math.random() * 240;
        this.timerId = window.setTimeout(playNextNote, delay);
      };

      playNextNote();
      this.notify();
    } catch {
      this.isPlaying = false;
      this.notify();
    }
  }

  public stop(): void {
    this.isPlaying = false;
    this.userMuted = true;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.masterGain && this.ctx) {
      try {
        this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
      } catch {
        // ignore
      }
    }
    this.notify();
  }

  public getStatus(): boolean {
    return this.isPlaying;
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
          <span>Playing Royal Palace Santoor</span>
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
