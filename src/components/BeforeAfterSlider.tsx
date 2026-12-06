import { MoveHorizontal } from 'lucide-react';
import { type ReactNode, useCallback, useRef, useState } from 'react';

interface BeforeAfterSliderProps {
  beforeVisual: ReactNode;
  afterVisual: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  protocolBadge?: string;
  initialPosition?: number;
}

export function BeforeAfterSlider({
  beforeVisual,
  afterVisual,
  beforeLabel = 'До протокола',
  afterLabel = 'После лечения',
  protocolBadge,
  initialPosition = 48,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setPosition(Math.max(4, Math.min(96, next)));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(4, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(96, p + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPosition(4);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPosition(96);
    }
  };

  return (
    <div
      ref={trackRef}
      className={`ba-slider ${isDragging ? 'ba-slider--dragging' : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* Базовый слой — После */}
      <div className="ba-slider__layer ba-slider__layer--after" aria-hidden="true">
        {afterVisual}
      </div>

      {/* Верхний слой с маской — До */}
      <div
        className="ba-slider__layer ba-slider__layer--before"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        aria-hidden="true"
      >
        {beforeVisual}
      </div>

      {/* Плашки и телеметрия */}
      <span className="ba-slider__label ba-slider__label--before liquid-glass">
        {beforeLabel}
      </span>
      <span className="ba-slider__label ba-slider__label--after liquid-glass">
        {afterLabel}
      </span>
      {protocolBadge && <span className="ba-slider__protocol">{protocolBadge}</span>}

      {/* Линия и ручка сравнения */}
      <div
        className="ba-slider__divider"
        style={{ left: `${position}%` }}
        role="slider"
        tabIndex={0}
        aria-label="Ползунок сравнения результата до и после лечения"
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={Math.round(position)}
        onKeyDown={handleKeyDown}
      >
        <div className="ba-slider__line" />
        <div className="ba-slider__handle liquid-glass" aria-hidden="true">
          <MoveHorizontal size={16} />
        </div>
      </div>

      <span className="ba-slider__hint">Потяните ползунок ↔</span>
    </div>
  );
}
