import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { NAV_LINKS } from '../data/clinicData';
import { Logo } from './Logo';

interface HeaderProps {
  onNavigate: (href: string) => void;
}

export function Header({ onNavigate }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const burgerRef = useRef<HTMLButtonElement>(null);
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem('emal-theme');
      if (saved === 'dark' || saved === 'light') return saved === 'dark';
    } catch {
      // Если хранилище недоступно, берём системную тему.
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  const toggleTheme = () => {
    const next = !dark;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !reducedMotion) {
      const transition = document.startViewTransition(() => flushSync(() => setDark(next)));
      // The theme still applies if the browser skips the transition.
      void transition.ready.catch(() => {});
    } else {
      setDark(next);
    }
    try {
      localStorage.setItem('emal-theme', next ? 'dark' : 'light');
    } catch {
      // Тема всё равно применится на текущей странице.
    }
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (menuOpen) burgerRef.current?.focus();
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <a
          href="#top"
          className="site-header__pill liquid-glass"
          onClick={(e) => handleLinkClick(e, '#top')}
        >
          <Logo />
        </a>

        <div className="site-header__actions">
          <a
            href="#booking"
            className="btn btn-primary site-header__cta"
            onClick={(e) => handleLinkClick(e, '#booking')}
          >
            <span>Записаться</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>

          <button
            type="button"
            className="theme-switch liquid-glass"
            role="switch"
            aria-label="Тёмная тема"
            aria-checked={dark}
            title={dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
            onClick={toggleTheme}
          >
            <Sun size={14} aria-hidden="true" />
            <Moon size={14} aria-hidden="true" />
            <span className="theme-switch__thumb" aria-hidden="true" />
          </button>

          <button
            ref={burgerRef}
            type="button"
            className="site-header__icon site-header__burger liquid-glass"
            aria-controls="site-menu"
            aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <Menu size={20} aria-hidden="true" />
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        id="site-menu"
        className={`mobile-drawer liquid-glass ${menuOpen ? 'mobile-drawer--open' : ''}`}
        inert={!menuOpen}
      >
        <nav className="mobile-drawer__nav" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="mobile-drawer__link"
              onClick={(e) => handleLinkClick(e, item.href)}
            >
              {item.label}
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          ))}
        </nav>
        <div className="mobile-drawer__footer">
          <span>Пречистенская наб., 14 · Москва</span>
          <a href="tel:+74950184290" className="mobile-drawer__phone">
            +7 (495) 018-42-90
          </a>
        </div>
      </div>
    </header>
  );
}
