interface LogoProps {
  compact?: boolean;
  onDark?: boolean;
}

export function Logo({ compact = false, onDark = false }: LogoProps) {
  const strokeColor = onDark ? '#F4F8FC' : 'var(--ink-navy)';
  const accentColor = onDark ? '#7EC3F8' : 'var(--accent-sapphire)';

  return (
    <span className="brand-logo" aria-label="Кристалл Эмаль">
      <svg
        width="31"
        height="31"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="brand-logo__mark"
      >
        <path
          d="M5 10 11 5l5 2 5-2 6 5-2 9-5 8-4-7-4 7-5-8Z"
          stroke={strokeColor}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="m5 10 11-3 11 3-11 7Z" fill={accentColor} fillOpacity=".18" />
        <path
          d="m5 10 11 7 11-7M7 19l9-2 9 2m-9-2v3"
          stroke={accentColor}
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="brand-logo__text">
        <span className="brand-logo__word" style={{ color: strokeColor }}>
          ЭМАЛЬ
        </span>
        {!compact && (
          <span
            className="brand-logo__sub"
            style={{ color: onDark ? 'rgba(244,248,252,0.62)' : 'var(--ink-muted)' }}
          >
            КРИСТАЛЛ
          </span>
        )}
      </span>
    </span>
  );
}
