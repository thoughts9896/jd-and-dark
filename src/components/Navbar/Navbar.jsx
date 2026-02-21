import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Wrench,
  Images,
  Mail,
  Info,
  CalendarDays,
  LogIn,
  Menu,
  X
} from 'lucide-react';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'home', label: 'HOME', icon: Home },
  { id: 'services', label: 'SERVICES', icon: Wrench },
  { id: 'past_work', label: 'OUR WORK', icon: Images },
  { id: 'contact', label: 'CONTACT US', icon: Mail },
  { id: 'about-us', label: 'ABOUT US', icon: Info },
  { id: 'book', label: 'BOOK ONLINE', icon: CalendarDays, isRoute: true },
  { id: 'login', label: 'LOG IN', icon: LogIn },
];

function Navbar() {
  const [textTheme, setTextTheme] = useState('light');
  const [isHero, setIsHero] = useState(true);
  const [isGlass, setIsGlass] = useState(false);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef(null);
  const heroHeightRef = useRef(0);
  const location = useLocation();
  const navigate = useNavigate();

  const isMobileView = windowWidth < 642;
  const morphed = !isHero;

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Cache hero section height — read once on mount and on resize,
  // NOT inside the scroll handler (avoids forced layout on every scroll tick)
  useEffect(() => {
    const cacheHeroHeight = () => {
      const heroEl = document.getElementById('home');
      if (heroEl) heroHeightRef.current = heroEl.offsetHeight;
    };
    cacheHeroHeight();
    window.addEventListener('resize', cacheHeroHeight, { passive: true });
    return () => window.removeEventListener('resize', cacheHeroHeight);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // ─── IntersectionObserver: section brightness → text theme ───────────────
  // Runs entirely off the scroll thread. Fires only when a section crosses
  // the 40% visibility threshold — zero forced layout reads.
  useEffect(() => {
    const isHome = location.pathname === '/';

    // Force-set theme for non-home routes that have a fixed theme
    if (['/book', '/session', '/payment'].includes(location.pathname) || location.pathname.startsWith('/car/')) {
      setTextTheme('light');
      return;
    }
    if (!isHome) {
      setTextTheme('dark');
      return;
    }

    const sections = document.querySelectorAll('[data-content-brightness]');
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        // Pick the most-visible intersecting entry
        const intersecting = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (intersecting.length > 0) {
          const brightness = intersecting[0].target.getAttribute('data-content-brightness');
          setTextTheme(brightness === 'light' ? 'dark' : 'light');
        }
      },
      { threshold: 0.4 }
    );

    sections.forEach(sec => observer.observe(sec));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    let rafId = null;

    const handleNavigation = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const scrollY = window.scrollY;
        const isHome = location.pathname === '/';

        // 1. Handle Shape & Glass States (cached hero height — no DOM read)
        if (isHome) {
          const h = heroHeightRef.current;
          if (h) {
            const isPill = scrollY > h * 0.2;
            const hasReachedNext = scrollY > h - 100;
            setIsHero(!isPill);
            setIsGlass(hasReachedNext);
          }
        } else {
          const isPill = scrollY > 20;
          setIsHero(!isPill);
          setIsGlass(isPill);
        }

        // 2. Glass intensity — drives blur depth and parallax shift
        if (navRef.current) {
          let progress = 1;
          if (isHome) {
            const h = heroHeightRef.current;
            if (h) {
              progress = Math.min(1, Math.max(0, (scrollY - (h - 100)) / 300));
            }
          }
          navRef.current.style.setProperty('--glass-blur', `${(14 + progress * 6).toFixed(1)}px`);
          navRef.current.style.setProperty('--glass-shift', `${(progress * 2).toFixed(2)}px`);
        }
        // Text theme is now handled by IntersectionObserver — not here
      });
    };

    window.addEventListener('scroll', handleNavigation, { passive: true });
    handleNavigation();

    return () => {
      window.removeEventListener('scroll', handleNavigation);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [location.pathname, location.hash]);


  const goToSection = (sectionId) => {
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        if (window.__lenis) {
          window.__lenis.scrollTo(el, { offset: -80, duration: 1.4 });
        } else {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }
    } else {
      navigate('/#' + sectionId);
    }
  };

  const handleNavClick = (item) => {
    if (item.isRoute) {
      navigate('/book');
    } else if (item.id === 'login') {
      navigate('/login');
    } else {
      goToSection(item.id);
    }
  };

  const mobilePrimaryIds = ['home', 'past_work', 'book'];
  const mobilePrimaryItems = NAV_ITEMS.filter(item => mobilePrimaryIds.includes(item.id));
  const mobileMoreItems = NAV_ITEMS.filter(item => !mobilePrimaryIds.includes(item.id));

  return (
    <div style={{ position: 'relative' }}>
      <motion.div
        ref={navRef}
        className={`nav nav-theme-${textTheme} ${isMobileView ? 'nav-mobile-bottom' : (isHero ? 'nav-solid' : 'nav-morphed')} ${!isGlass ? 'nav-pill-solid' : ''}`}
        animate={!isMobileView ? {
          top: isHero ? 0 : 18,
          borderRadius: isHero ? 0 : 50,
          width: isHero ? '100vw' : 'min(90vw, 1100px)',
        } : {}}
        layout={!isMobileView}
        transition={isMobileView ? { duration: 0 } : {
          top: { type: 'spring', stiffness: 280, damping: 28, mass: 1 },
          borderRadius: { type: 'spring', stiffness: 260, damping: 24, mass: 1 },
          width: { type: 'spring', stiffness: 240, damping: 26, mass: 1 },
          layout: { type: 'spring', stiffness: 260, damping: 26, mass: 1 },
          default: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
        }}
      >
        {isGlass && (
          <>
            <div className="liquidGlass-effect"></div>
            <div className="liquidGlass-tint"></div>
            <div className="liquidGlass-shine"></div>
          </>
        )}

        {isMobileView && (
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                className="mobile-more-menu"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                {mobileMoreItems.map((item) => (
                  <button key={item.id} onClick={() => handleNavClick(item)} className="mobile-more-btn">
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        )}

        <div className="nav-container">
          <AnimatePresence>
            {!isMobileView && isHero && (
              <motion.div
                key="brand"
                className="nav-brand"
                onClick={() => goToSection('home')}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20, transition: { duration: 0.2 } }}
                layout
                transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              >
                Vintage Car
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div className="nav-links" layout>
            {isMobileView ? (
              <>
                {mobilePrimaryItems.map((item) => (
                  <button key={item.id} onClick={() => handleNavClick(item)} className="nav-btn">
                    <item.icon size={24} strokeWidth={1.8} />
                  </button>
                ))}
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="nav-btn toggle-btn">
                  {mobileMenuOpen ? <X size={24} strokeWidth={1.8} /> : <Menu size={24} strokeWidth={1.8} />}
                </button>
              </>
            ) : (
              NAV_ITEMS.map((item) => {
                const showIcon = morphed && windowWidth < 1200;
                return (
                  <button key={item.id} onClick={() => handleNavClick(item)} className="nav-btn">
                    <AnimatePresence mode="wait" initial={false}>
                      {showIcon ? (
                        <motion.span
                          key="icon"
                          className="nav-icon-wrap"
                          initial={{ opacity: 0, scale: 0.6 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.6 }}
                          transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                          title={item.label}
                        >
                          <item.icon size={22} strokeWidth={1.8} />
                        </motion.span>
                      ) : (
                        <motion.span
                          key="text"
                          className="nav-text-wrap"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.25 }}
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {showIcon && <span className="nav-tooltip">{item.label}</span>}
                  </button>
                );
              })
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default Navbar;
