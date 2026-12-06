import { Plus, Minus } from 'lucide-react';
import { useState } from 'react';
import { TECHNOLOGIES } from '../data/clinicData';

export function ApproachSection() {
  const [activeId, setActiveId] = useState<string>(TECHNOLOGIES[0].id);

  return (
    <section id="approach" className="approach" aria-labelledby="approach-heading">
      <div className="container approach__grid">
        <div className="approach__stage tooth-stop" data-tooth-stop="left" aria-hidden="true" />

        <div className="approach__content" data-tooth-foreground data-reveal>
          <span className="eyebrow">Подход и технологии</span>
          <h2 id="approach-heading" className="section-heading">
            Цифровой протокол вместо догадок
          </h2>
          <p className="section-lead">
            Каждое решение врача опирается на оптические измерения, компьютерную томографию и
            увеличение 40×. Вы видите будущую форму зубов ещё до начала лечения.
          </p>

          <div className="tech-ledger" role="list">
            {TECHNOLOGIES.map((tech) => {
              const isOpen = tech.id === activeId;
              return (
                <div
                  key={tech.id}
                  className={`tech-row ${isOpen ? 'tech-row--open' : ''}`}
                  role="listitem"
                >
                  <button
                    type="button"
                    className="tech-row__trigger"
                    aria-expanded={isOpen}
                    aria-controls={`tech-${tech.id}`}
                    onClick={() => setActiveId(isOpen ? '' : tech.id)}
                  >
                    <span className="tech-row__index">{tech.index}</span>
                    <span className="tech-row__main">
                      <span className="tech-row__code">{tech.code}</span>
                      <span className="tech-row__title">{tech.title}</span>
                    </span>
                    <span className="tech-row__metric-wrap">
                      <strong className="tech-row__metric">{tech.metric}</strong>
                      <span className="tech-row__metric-label">{tech.metricLabel}</span>
                    </span>
                    <span className="tech-row__icon" aria-hidden="true">
                      {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                    </span>
                  </button>

                  <div id={`tech-${tech.id}`} className="tech-row__collapse" inert={!isOpen}>
                    <div className="tech-row__clip">
                      <div className="tech-row__body">
                        <p className="tech-row__summary">{tech.summary}</p>
                        <p className="tech-row__detail">{tech.detail}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
