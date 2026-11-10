import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';

interface CountdownTimerProps {
  eventDate: string; // YYYY-MM-DD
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
  eventTitle = 'Wedding Celebration',
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isToday: false,
    isPast: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      // Event date at 8:00 PM local time
      const target = new Date(`${eventDate}T20:00:00`);
      const now = new Date();
      const diffMs = target.getTime() - now.getTime();

      if (diffMs <= 0) {
        // Check if same calendar day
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
    };

    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [eventDate]);

  if (timeLeft.isToday) {
    return (
      <div
        style={{
          margin: '1.25rem auto',
          padding: '1rem',
          backgroundColor: '#FAF5ED',
          border: '1.5px solid #C5A059',
          borderRadius: '16px',
          textAlign: 'center',
          maxWidth: '420px',
          boxShadow: '0 8px 24px rgba(197, 160, 89, 0.25)',
        }}
      >
        <span
          style={{
            fontFamily: "'Cinzel', serif",
            color: '#8C6D33',
            fontSize: '1rem',
            fontWeight: 700,
            letterSpacing: '1px',
          }}
        >
          ✦ TODAY IS THE CELEBRATION DAY ✦
        </span>
        <p style={{ fontSize: '0.85rem', color: '#554A42', marginTop: '4px' }}>
          We eagerly await your gracious presence to celebrate our new beginning!
        </p>
      </div>
    );
  }

  if (timeLeft.isPast) {
    return null;
  }

  const timeUnits = [
    { label: 'DAYS', value: timeLeft.days },
    { label: 'HOURS', value: timeLeft.hours },
    { label: 'MINUTES', value: timeLeft.minutes },
    { label: 'SECONDS', value: timeLeft.seconds },
  ];

  return (
    <div
      style={{
        margin: '1.25rem auto 1.5rem',
        maxWidth: '440px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: '#8C6D33',
          fontFamily: "'Cinzel', serif",
          fontSize: '0.75rem',
          letterSpacing: '2px',
          fontWeight: 700,
          textTransform: 'uppercase',
          marginBottom: '0.75rem',
        }}
      >
        <Calendar size={14} color="#C5A059" />
        Countdown to {eventTitle}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '8px',
        }}
      >
        {timeUnits.map((u, i) => (
          <div
            key={i}
            style={{
              backgroundColor: '#FFFDFB',
              border: '1px solid rgba(197, 160, 89, 0.5)',
              borderRadius: '12px',
              padding: '10px 4px',
              boxShadow: '0 4px 12px rgba(90, 70, 30, 0.06)',
            }}
          >
            <div
              style={{
                fontFamily: "'Cinzel', serif",
                fontSize: 'clamp(1.2rem, 4vw, 1.6rem)',
                fontWeight: 700,
                color: '#C5A059',
                lineHeight: 1,
              }}
            >
              {String(u.value).padStart(2, '0')}
            </div>
            <div
              style={{
                fontSize: '0.62rem',
                letterSpacing: '1px',
                fontWeight: 600,
                color: '#7A6B5D',
                marginTop: '4px',
              }}
            >
              {u.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
