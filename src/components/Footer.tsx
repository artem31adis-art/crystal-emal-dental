import { NAV_LINKS, SERVICES } from '../data/clinicData';
import { Logo } from './Logo';

interface FooterProps {
  onNavigate: (href: string) => void;
  onSelectService: (serviceId: string) => void;
}

export function Footer({ onNavigate, onSelectService }: FooterProps) {
  return (
    <footer id="footer" className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo onDark />
            <p className="site-footer__desc">
              Студия цифровой и эстетической стоматологии. Оптическое 3D-сканирование, керамика
              ручной работы и микроскопное лечение в центре Москвы.
            </p>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">Навигация</h3>
            <ul className="site-footer__list">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.href);
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">Направления</h3>
            <ul className="site-footer__list">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    className="site-footer__btn-link"
                    onClick={() => onSelectService(service.id)}
                  >
                    {service.shortTitle}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__heading">Контакты</h3>
            <ul className="site-footer__list site-footer__list--static">
              <li>Москва, Пречистенская наб., 14</li>
              <li>Ежедневно: 09:00 – 21:00</li>
              <li>
                <a href="tel:+74950184290">+7 (495) 018-42-90</a>
              </li>
              <li>
                <a href="mailto:studio@crystal-emal.demo">studio@crystal-emal.demo</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer__wordmark" aria-hidden="true">
          КРИСТАЛЛ ЭМАЛЬ
        </div>

        <div className="site-footer__bottom">
          <span>© 2026 КРИСТАЛЛ ЭМАЛЬ · Портфолио-концепт</span>
          <span>Все имена врачей, кейсы и форма записи вымышлены для демонстрации</span>
        </div>
      </div>
    </footer>
  );
}
