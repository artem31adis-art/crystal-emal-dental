import { useEffect } from 'react';

interface PreloaderProps {
  reducedMotion: boolean;
  onComplete: () => void;
}

export function Preloader({ reducedMotion, onComplete }: PreloaderProps) {
  useEffect(() => {
    if (reducedMotion) onComplete();
  }, [onComplete, reducedMotion]);

  if (reducedMotion) return null;

  return <div className="preloader" aria-hidden="true" onAnimationEnd={onComplete} />;
}
