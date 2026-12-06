import { useState } from 'react';
import { CLINICAL_CASES, DOCTORS, TRUST_METRICS } from '../data/clinicData';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { renderCaseVisualPair } from './ClinicalVisuals';
import { DoctorPortraitVisual } from './DoctorPortraitVisual';

export function CasesAndDoctorsSection() {
  const [activeCaseId, setActiveCaseId] = useState(CLINICAL_CASES[0].id);
  const currentCase = CLINICAL_CASES.find((c) => c.id === activeCaseId) ?? CLINICAL_CASES[0];
  const visuals = renderCaseVisualPair(currentCase.id);

  return (
    <section id="cases" className="cases" aria-labelledby="cases-heading">
      <div className="container">
        <div className="cases__top" data-reveal>
          <div className="cases__top-copy" data-tooth-foreground>
            <span className="eyebrow">Клинические кейсы и команда</span>
            <h2 id="cases-heading" className="section-heading">
              Предсказуемость в цифрах и живых работах
            </h2>
            <p className="section-lead">
              Интерактивное сравнение «До / После» и команда студии. Кейсы и имена врачей
              вымышлены, снимки улыбок и портреты сгенерированы для портфолио.
            </p>
          </div>
          {/* Открытое пространство справа сверху под 3D-зуб на десктопе */}
          <div className="cases__tooth-gutter tooth-stop" data-tooth-stop="right" aria-hidden="true" />
        </div>

        {/* Полоса показателей доверия */}
        <div className="trust-strip" data-tooth-foreground data-reveal>
          {TRUST_METRICS.map((metric) => (
            <div key={metric.label} className="trust-strip__item">
              <div className="trust-strip__number">
                <span>{metric.value}</span>
                {metric.unit && <span className="trust-strip__unit">{metric.unit}</span>}
              </div>
              <div className="trust-strip__label">{metric.label}</div>
              <div className="trust-strip__note">{metric.note}</div>
            </div>
          ))}
        </div>

        {/* Интерактивный разбор кейсов со слайдером До / После */}
        <div className="cases__showcase" data-reveal>
          <div className="cases__comparison-stage tooth-stop" data-tooth-stop="left" aria-hidden="true" />
          <div className="cases__showcase-content" data-tooth-foreground>
            <div className="cases__selector" role="tablist" aria-label="Выбор клинического кейса">
              {CLINICAL_CASES.map((item) => {
                const active = item.id === currentCase.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={item.category}
                    className={`case-pill ${active ? 'case-pill--active' : ''}`}
                    onClick={() => setActiveCaseId(item.id)}
                  >
                    <span className="case-pill__code">{item.code}</span>
                    <span className="case-pill__cat">{item.category}</span>
                    <span className="case-pill__short">{item.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            <article className="case-board liquid-glass" aria-live="polite">
              <div key={currentCase.id} className="tab-content-enter">
                <div className="case-board__head">
                  <div>
                    <span className="case-board__code">{currentCase.category}</span>
                    <h3 className="case-board__title">{currentCase.title}</h3>
                  </div>
                  <div className="case-board__badges">
                    <span className="case-tag">{currentCase.timeline}</span>
                    <span className="case-tag case-tag--accent">{currentCase.precisionMetric}</span>
                  </div>
                </div>

                <div className="case-board__slider-wrap">
                  <BeforeAfterSlider
                    beforeVisual={visuals.before}
                    afterVisual={visuals.after}
                    beforeLabel="До протокола"
                    afterLabel="После лечения"
                    protocolBadge={`${currentCase.code} · ${currentCase.timeline}`}
                  />
                </div>

                <div className="case-board__compare">
                  <div className="case-stage case-stage--before">
                    <span className="case-stage__label">Исходная ситуация</span>
                    <p className="case-stage__text">{currentCase.beforeSummary}</p>
                  </div>
                  <div className="case-stage case-stage--after">
                    <span className="case-stage__label">Реализация протокола</span>
                    <p className="case-stage__text">{currentCase.afterSummary}</p>
                  </div>
                </div>

                <footer className="case-board__foot">
                  <blockquote className="case-board__quote">{currentCase.patientNote}</blockquote>
                  <span className="case-board__doctor">Ведущий специалист: {currentCase.doctorName}</span>
                </footer>
              </div>
            </article>
          </div>
        </div>

        {/* Команда врачей */}
        <div className="doctors" data-reveal>
          <div className="doctors__content" data-tooth-foreground>
            <div className="doctors__header">
              <span className="eyebrow">Врачи студии</span>
              <h3 className="doctors__heading">Ведущие специалисты</h3>
            </div>

            <div className="doctors__grid">
              {DOCTORS.map((doc) => (
                <article key={doc.id} className="doctor-card">
                  <DoctorPortraitVisual doctorId={doc.id} specialtyCode={doc.specialtyCode} />

                  <div className="doctor-card__body">
                    <div className="doctor-card__meta-row">
                      <span className="doctor-card__exp">{doc.experience}</span>
                      <span className="doctor-card__code">{doc.specialtyCode}</span>
                    </div>

                    <h4 className="doctor-card__name">{doc.name}</h4>
                    <p className="doctor-card__role">{doc.role}</p>
                    <p className="doctor-card__focus">{doc.focus}</p>

                    <div className="doctor-card__stat">
                      <strong>{doc.statValue}</strong>
                      <span>{doc.statLabel}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <div className="doctors__stage tooth-stop" data-tooth-stop="right" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
