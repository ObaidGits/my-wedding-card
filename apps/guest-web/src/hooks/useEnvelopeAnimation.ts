import { useState, useCallback } from 'react';
import { royalAudio } from '../components/AmbientAudio';

export type EnvelopeTransitionStage = 'idle' | 'unboxing' | 'emerging' | 'soaring' | 'completed';

interface UseEnvelopeAnimationProps {
  onComplete: () => void;
  isOpened?: boolean;
}

export function useEnvelopeAnimation({ onComplete, isOpened = false }: UseEnvelopeAnimationProps) {
  const [stage, setStage] = useState<EnvelopeTransitionStage>(isOpened ? 'completed' : 'idle');

  const startUnboxing = useCallback(() => {
    if (stage !== 'idle') return;

    // Phase 1: Play chime & unfold flap (0ms - 600ms)
    setStage('unboxing');
    royalAudio.playSealChime(true);

    // Phase 2: Card physically emerges and slides straight UP out of pocket (600ms - 1600ms)
    const emergeTimer = setTimeout(() => {
      setStage('emerging');
    }, 600);

    // Phase 3: Card accelerates upwards into sky & envelope recedes (1600ms - 2250ms)
    const soaringTimer = setTimeout(() => {
      setStage('soaring');
    }, 1600);

    // Phase 4: Seamless handover to CardSuite (2250ms)
    const completeTimer = setTimeout(() => {
      setStage('completed');
      onComplete();
    }, 2250);

    return () => {
      clearTimeout(emergeTimer);
      clearTimeout(soaringTimer);
      clearTimeout(completeTimer);
    };
  }, [stage, onComplete]);

  const skipIntro = useCallback(() => {
    setStage('completed');
    onComplete();
  }, [onComplete]);

  const reset = useCallback(() => {
    setStage('idle');
  }, []);

  return {
    stage,
    isUnboxing: stage === 'unboxing',
    isEmerging: stage === 'emerging',
    isSoaring: stage === 'soaring',
    isCompleted: stage === 'completed',
    startUnboxing,
    skipIntro,
    reset,
  };
}
