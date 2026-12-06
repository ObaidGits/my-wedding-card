import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  eventDate?: string; // YYYY-MM-DD
  eventTitle?: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isToday: boolean;
  isPast: boolean;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  eventDate,
  eventTitle = 'Celebration',
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    if (!eventDate || typeof eventDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
      setTimeLeft(null);
      return;
    }

    const calculateTime = () => {
      try {
        const parts = eventDate.split('-');
        if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
          setTimeLeft(null);
          return;
        }
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);

        const target = new Date(year, month, day, 20, 0, 0);
        if (isNaN(target.getTime())) {
          setTimeLeft(null);
          return;
        }

        const now = new Date();
        const diffMs = target.getTime() - now.getTime();

        if (diffMs <= 0) {
          const isSameDay =
            target.getFullYear() === now.getFullYear() &&
            target.getMonth() === now.getMonth() &&
            target.getDate() === now.getDate();

          setTimeLeft({
            days: 0,
            hours: 0,
            minutes: 0,
            seconds: 0,
            isToday: isSameDay,
            isPast: !isSameDay,
          });
          return;
        }

        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
        const seconds = Math.floor((diffMs / 1000) % 60);

        setTimeLeft({
          days,
          hours,
          minutes,
          seconds,
          isToday: false,
          isPast: false,
        });
      } catch {
        setTimeLeft(null);
      }
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [eventDate]);

  if (!timeLeft) {
    return null;
  }

  if (timeLeft.isToday) {
    return (
      <div
        style={{
          margin: '0.85rem auto 1.25rem',
          padding: '0.75rem 1.25rem',
          backgroundColor: 'rgba(198, 161, 91, 0.12)',
          border: '1.5px solid #C6A15B',
          borderRadius: '24px',
          textAlign: 'center',
          maxWidth: '380px',
          boxShadow: '0 4px 16px rgba(198, 161, 91, 0.2)',
        }}
      >
        <span
          style={{
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            color: '#8C6D33',
            fontSize: '0.88rem',
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          ✦ TODAY IS THE CELEBRATION DAY ✦
        </span>
        <p style={{ fontSize: '0.82rem', color: '#554A42', marginTop: '2px' }}>
          We eagerly await your gracious presence to celebrate our new beginning!
        </p>
      </div>
    );
  }

  if (timeLeft.isPast) {
    return null;
  }

  const timeUnits = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Mins', value: timeLeft.minutes },
    { label: 'Secs', value: timeLeft.seconds },
  ];

  return (
    <div
      style={{
        margin: '0.15rem auto 0.3rem',
        maxWidth: '420px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '0.25rem',
        }}
      >
        <div
          style={{
            width: '18px',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, #C6A15B)',
          }}
        />
        <span
          style={{
            fontFamily: "var(--font-display, 'Cinzel', serif)",
            fontSize: 'clamp(0.60rem, 1.85cqmin, 0.70rem)',
            letterSpacing: '1.1px',
            color: '#8C6D33',
            textTransform: 'uppercase',
            fontWeight: 700,
          }}
        >
          Countdown to {eventTitle}
        </span>
        <div
          style={{
            width: '18px',
            height: '1px',
            background: 'linear-gradient(90deg, #C6A15B, transparent)',
          }}
        />
      </div>

      {/* Slender Luxury Typographic Ribbon */}
      <div
        style={{
          display: 'inline-flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '8px',
          padding: '5px 12px',
          backgroundColor: 'rgba(198, 161, 91, 0.08)',
          borderRadius: '20px',
          border: '1px solid rgba(198, 161, 91, 0.35)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
          maxWidth: '100%',
          boxSizing: 'border-box',
        }}
      >
        {timeUnits.map((u, i) => (
          <React.Fragment key={u.label}>
            {i > 0 && (
              <span style={{ color: '#C6A15B', opacity: 0.6, fontSize: '0.78rem' }}>&bull;</span>
            )}
            <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: '3px' }}>
              <span
                style={{
                  fontFamily: "var(--font-serif, 'Playfair Display', serif)",
                  fontSize: 'clamp(1.02rem, 2.7cqh, 1.24rem)',
                  fontWeight: 700,
                  color: '#8C6D33',
                  lineHeight: 1,
                }}
              >
                {String(u.value).padStart(2, '0')}
              </span>
              <span
                style={{
                  fontSize: 'clamp(0.56rem, 1.65cqmin, 0.64rem)',
                  letterSpacing: '0.4px',
                  textTransform: 'uppercase',
                  color: '#7A6B5D',
                  fontWeight: 600,
                }}
              >
                {u.label}
              </span>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};
