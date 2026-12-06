import { ArrowUpRight, Calendar, CheckCircle2, Clock, MapPin, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SERVICES, TIME_SLOTS } from '../data/clinicData';

interface BookingSectionProps {
  selectedServiceId: string;
  onServiceChange: (id: string) => void;
}

interface FormErrors {
  name?: string;
  phone?: string;
  date?: string;
}

function getTomorrowIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

function formatRussianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  let cleaned = digits;
  if (cleaned.startsWith('8') || cleaned.startsWith('7')) {
    cleaned = cleaned.slice(1);
  }
  cleaned = cleaned.slice(0, 10);

  if (cleaned.length === 0) return '';
  let result = '+7';
  if (cleaned.length > 0) result += ` (${cleaned.slice(0, 3)}`;
  if (cleaned.length >= 3) result += ')';
  if (cleaned.length > 3) result += ` ${cleaned.slice(3, 6)}`;
  if (cleaned.length > 6) result += `-${cleaned.slice(6, 8)}`;
  if (cleaned.length > 8) result += `-${cleaned.slice(8, 10)}`;
  return result;
}

export function BookingSection({ selectedServiceId, onServiceChange }: BookingSectionProps) {
  const [date, setDate] = useState<string>(getTomorrowIso);
  const [slotId, setSlotId] = useState<string>(TIME_SLOTS[0].id);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'confirmed'>('idle');
  const [bookingCode, setBookingCode] = useState('');

  const minDate = new Date().toISOString().split('T')[0];
  const activeService = SERVICES.find((s) => s.id === selectedServiceId) ?? SERVICES[0];
  const activeSlot = TIME_SLOTS.find((s) => s.id === slotId) ?? TIME_SLOTS[0];

  useEffect(() => {
    if (status === 'confirmed') {
      // Если пользователь выбрал другую услугу из секции выше, возвращаем форму к редактированию
      setStatus('idle');
    }
  }, [selectedServiceId]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 2) {
      next.name = 'Укажите имя (минимум 2 символа)';
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 11) {
      next.phone = 'Введите корректный номер телефона в формате +7 (XXX) XXX-XX-XX';
    }
    if (!date) {
      next.date = 'Выберите желаемую дату приёма';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setStatus('submitting');
    window.setTimeout(() => {
      const code = `KE-${Math.floor(1000 + Math.random() * 9000)}`;
      setBookingCode(code);
      setStatus('confirmed');
    }, 620);
  };

  const handleReset = () => {
    setStatus('idle');
    setName('');
    setPhone('');
    setComment('');
    setErrors({});
  };

  return (
    <section id="booking" className="booking" aria-labelledby="booking-heading">
      {/* Мягкая атмосферная бело-голубая глубина под стеклом (без фиолетового) */}
      <div className="booking__atmosphere" aria-hidden="true">
        <div className="booking__orb booking__orb--ice" />
        <div className="booking__orb booking__orb--sapphire" />
      </div>

      <div className="container booking__grid">
        <div className="booking__left">
          <div className="booking__tooth-safezone tooth-stop" data-tooth-stop="booking" aria-hidden="true" />

          <div className="booking__info" data-tooth-foreground data-reveal>
            <span className="eyebrow">Первичный визит и 3D-диагностика</span>
            <h2 id="booking-heading" className="section-heading">
              Запись без звонка и ожидания
            </h2>
            <p className="section-lead">
              Оставьте заявку на удобное окно — администратор подтвердит время в течение 10 минут
              и подготовит карту первичного 3D-сканирования.
            </p>

            <div className="booking__contacts">
              <div className="booking__contact-item">
                <MapPin size={17} aria-hidden="true" />
                <span>Москва, Пречистенская наб., 14</span>
              </div>
              <div className="booking__contact-item">
                <Clock size={17} aria-hidden="true" />
                <span>Ежедневно, 09:00 – 21:00</span>
              </div>
              <a href="tel:+74950184290" className="booking__contact-item booking__contact-link">
                <Phone size={17} aria-hidden="true" />
                <span>+7 (495) 018-42-90</span>
              </a>
            </div>
          </div>
        </div>

        {/* Правая колонка: карточка формы Liquid Glass по мотивам reference2.png */}
        <div className="booking__card-wrap" data-tooth-foreground data-reveal>
          <div className="booking-card liquid-glass">
            {status === 'confirmed' ? (
              <div className="booking-confirmed" role="status" aria-live="polite">
                <div className="booking-confirmed__icon">
                  <CheckCircle2 size={32} aria-hidden="true" />
                </div>
                <span className="booking-confirmed__code">ЗАЯВКА {bookingCode}</span>
                <h3 className="booking-confirmed__title">Время предварительно зарезервировано</h3>
                <p className="booking-confirmed__text">
                  {name}, мы приняли демонстрационную заявку в клинику «КРИСТАЛЛ ЭМАЛЬ».
                  В реальной работе администратор свяжется по номеру {phone}.
                </p>

                <dl className="booking-confirmed__summary">
                  <div>
                    <dt>Направление</dt>
                    <dd>{activeService.shortTitle}</dd>
                  </div>
                  <div>
                    <dt>Дата и окно</dt>
                    <dd>
                      {new Date(date).toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                      })}{' '}
                      · {activeSlot.label} ({activeSlot.range})
                    </dd>
                  </div>
                </dl>

                <button type="button" className="btn btn-glass" onClick={handleReset}>
                  Создать ещё одну заявку
                </button>
              </div>
            ) : (
              <form className="booking-form" onSubmit={handleSubmit} noValidate>
                <div className="booking-form__head">
                  <h3 className="booking-form__title">Забронировать консультацию</h3>
                  <span className="booking-form__badge">Демо-форма</span>
                </div>

                {/* Выбор направления */}
                <fieldset className="form-group">
                  <legend className="form-label">Направление приёма</legend>
                  <div className="chip-grid">
                    {SERVICES.map((service) => {
                      const active = service.id === selectedServiceId;
                      return (
                        <button
                          key={service.id}
                          type="button"
                          className={`glass-chip ${active ? 'glass-chip--active' : ''}`}
                          aria-pressed={active}
                          onClick={() => onServiceChange(service.id)}
                        >
                          <span className="glass-chip__index">{service.index}</span>
                          <span>{service.shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Дата и время */}
                <div className="form-row-split">
                  <div className="form-group">
                    <label htmlFor="booking-date" className="form-label">
                      Желаемая дата
                    </label>
                    <div className="glass-input-wrap">
                      <Calendar size={16} className="glass-input-icon" aria-hidden="true" />
                      <input
                        id="booking-date"
                        type="date"
                        min={minDate}
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setErrors((prev) => ({ ...prev, date: undefined }));
                        }}
                        className={`glass-input glass-input--with-icon ${
                          errors.date ? 'glass-input--error' : ''
                        }`}
                        aria-invalid={Boolean(errors.date)}
                      />
                    </div>
                    {errors.date && <span className="form-error">{errors.date}</span>}
                  </div>

                  <fieldset className="form-group">
                    <legend className="form-label">Удобное окно</legend>
                    <div className="slot-row">
                      {TIME_SLOTS.map((slot) => {
                        const active = slot.id === slotId;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            className={`slot-chip ${active ? 'slot-chip--active' : ''}`}
                            aria-pressed={active}
                            onClick={() => setSlotId(slot.id)}
                          >
                            <strong>{slot.label}</strong>
                            <span>{slot.range}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                </div>

                {/* Имя и телефон */}
                <div className="form-row-split">
                  <div className="form-group">
                    <label htmlFor="booking-name" className="form-label">
                      Ваше имя
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      placeholder="Например, Анна"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      className={`glass-input ${errors.name ? 'glass-input--error' : ''}`}
                      aria-invalid={Boolean(errors.name)}
                    />
                    {errors.name && <span className="form-error">{errors.name}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="booking-phone" className="form-label">
                      Телефон для связи
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      inputMode="tel"
                      placeholder="+7 (900) 000-00-00"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(formatRussianPhone(e.target.value));
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      className={`glass-input ${errors.phone ? 'glass-input--error' : ''}`}
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="booking-comment" className="form-label">
                    Комментарий <span className="form-label-opt">(необязательно)</span>
                  </label>
                  <input
                    id="booking-comment"
                    type="text"
                    placeholder="Например, интересует примерка виниров или 3D-снимок"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="glass-input"
                  />
                </div>

                <div className="booking-form__submit-row">
                  <button
                    type="submit"
                    className="btn btn-primary booking-form__submit"
                    disabled={status === 'submitting'}
                  >
                    <span>
                      {status === 'submitting' ? 'Фиксируем время...' : 'Подтвердить запись'}
                    </span>
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </button>
                  <p className="booking-form__note">
                    Нажимая кнопку, вы тестируете демонстрационную форму портфолио-проекта.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
