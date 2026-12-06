import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { HERO_METRICS } from '../data/clinicData';

interface HeroSectionProps {
  onNavigate: (href: string) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="hero"
      aria-label="Первый экран"
    >
      <div className="container hero__container">
        <div className="hero__top-bar">
          <span className="eyebrow">Цифровая и эстетическая стоматология · Москва</span>
        </div>

        {/* Слой крупной типографики за/под стеклянным зубом */}
        <div className="hero__display" aria-label="Кристалл Эмаль">
          <h1 className="hero__title">
            <span className="hero__word hero__word--top">КРИСТАЛЛ</span>
            <span className="hero__word hero__word--bottom">ЭМАЛЬ</span>
          </h1>
          <div className="hero__tooth-anchor" aria-hidden="true" />
        </div>

        {/* Нижний HUD-слой поверх канваса с высоким контрастом */}
        <div className="hero__bottom">
          <div className="hero__copy">
            <p className="hero__lead">
              Стоматология микронной оптики и бережной эстетики. Проектируем естественную
              архитектуру улыбки по 3D-скану — без слепков, боли и компромиссов в деталях.
            </p>
            <div className="hero__cta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate('#booking')}
              >
                <span>Записаться на приём</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-glass"
                onClick={() => onNavigate('#approach')}
              >
                <span>Как мы работаем</span>
                <ArrowDownRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>

          <aside className="hero__metrics liquid-glass" aria-label="Ключевые параметры точности">
            {HERO_METRICS.map((item) => (
              <div key={item.value} className="hero__metric-item">
                <strong className="hero__metric-value">{item.value}</strong>
                <span className="hero__metric-label">{item.label}</span>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </section>
  );
}
