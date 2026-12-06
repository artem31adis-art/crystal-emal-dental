import { ArrowUpRight, Check } from 'lucide-react';
import { useState } from 'react';
import { SERVICES } from '../data/clinicData';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceId: string) => void;
}

export function ServicesSection({ onSelectServiceForBooking }: ServicesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(SERVICES[0].id);

  return (
    <section id="services" className="services" aria-labelledby="services-heading">
      <div className="container services__grid">
        <div className="services__ledger" data-tooth-foreground data-reveal>
          <span className="eyebrow">Направления клиники</span>
          <h2 id="services-heading" className="section-heading">
            Четыре специализации в одной студии
          </h2>

          <div className="service-tabs" role="tablist" aria-label="Выбор направления">
            {SERVICES.map((service) => {
              const isSelected = service.id === selectedId;
              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  id={`service-tab-${service.id}`}
                  aria-selected={isSelected}
                  aria-controls={`service-panel-${service.id}`}
                  className={`service-tab ${isSelected ? 'service-tab--active' : ''}`}
                  onClick={() => setSelectedId(service.id)}
                >
                  <span className="service-tab__num">{service.index}</span>
                  <span className="service-tab__name">{service.shortTitle}</span>
                  <span className="service-tab__price">{service.priceFrom}</span>
                </button>
              );
            })}
          </div>

          <div className="service-spec liquid-glass">
            {SERVICES.map((service) => {
              const isSelected = service.id === selectedId;
              return (
                <div
                  key={service.id}
                  id={`service-panel-${service.id}`}
                  className="service-spec__content"
                  data-active={isSelected}
                  role="tabpanel"
                  aria-labelledby={`service-tab-${service.id}`}
                  inert={!isSelected}
                >
                  <div className="service-spec__header">
                    <div>
                      <span className="service-spec__eyebrow">
                        {service.index} · {service.duration}
                      </span>
                      <h3 className="service-spec__title">{service.title}</h3>
                    </div>
                    <span className="service-spec__price">{service.priceFrom}</span>
                  </div>

                  <p className="service-spec__tagline">{service.tagline}</p>

                  <div className="service-spec__protocol">
                    <span className="service-spec__protocol-label">Клинический маршрут</span>
                    <p className="service-spec__protocol-text">{service.protocol}</p>
                  </div>

                  <ul className="service-spec__list">
                    {service.includes.map((point) => (
                      <li key={point} className="service-spec__item">
                        <Check size={16} aria-hidden="true" className="service-spec__check" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="service-spec__footer">
                    <span className="service-spec__warranty">{service.warranty}</span>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onSelectServiceForBooking(service.id)}
                    >
                      <span>Выбрать для записи</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="services__stage tooth-stop" data-tooth-stop="right" aria-hidden="true" />
      </div>
    </section>
  );
}
