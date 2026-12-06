import Lenis from 'lenis';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApproachSection } from './components/ApproachSection';
import { BookingSection } from './components/BookingSection';
import { CasesAndDoctorsSection } from './components/CasesAndDoctorsSection';
import { Footer } from './components/Footer';
import { GlassToothCanvas } from './components/GlassToothCanvas';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { Preloader } from './components/Preloader';
import { ServicesSection } from './components/ServicesSection';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function App() {
  const reducedMotion = usePrefersReducedMotion();
  const [ready, setReady] = useState(reducedMotion);
  const finishIntro = useCallback(() => setReady(true), []);
  const [selectedServiceId, setSelectedServiceId] = useState<string>('veneers');
  const lenisRef = useRef<Lenis | null>(null);

  // Плавный скролл Lenis (автоматически отключается при prefers-reduced-motion)
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Появление секций при прокрутке
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (reducedMotion) {
      nodes.forEach((n) => n.setAttribute('data-reveal', 'visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-reveal', 'visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '0px 0px -24px 0px' }
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [reducedMotion]);

  const scrollToTarget = useCallback(
    (href: string) => {
      if (href === '#top') {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, { offset: -20 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  const handleSelectServiceForBooking = useCallback(
    (serviceId: string) => {
      setSelectedServiceId(serviceId);
      scrollToTarget('#booking');
    },
    [scrollToTarget]
  );

  return (
    <div id="top" className="app-shell">
      {!ready && <Preloader reducedMotion={reducedMotion} onComplete={finishIntro} />}
      <GlassToothCanvas reducedMotion={reducedMotion} />
      <Header onNavigate={scrollToTarget} />

      <main>
        <HeroSection onNavigate={scrollToTarget} />
        <ApproachSection />
        <ServicesSection onSelectServiceForBooking={handleSelectServiceForBooking} />
        <CasesAndDoctorsSection />
        <BookingSection
          selectedServiceId={selectedServiceId}
          onServiceChange={setSelectedServiceId}
        />
      </main>

      <Footer
        onNavigate={scrollToTarget}
        onSelectService={handleSelectServiceForBooking}
      />
    </div>
  );
}

export default App;
