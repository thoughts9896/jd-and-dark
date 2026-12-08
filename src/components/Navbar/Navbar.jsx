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
  const isPillRef = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isMobileView = windowWidth < 642;
  const morphed = !isHero;

  // Compute concrete pixel widths for Framer Motion.
  // CRITICAL: Framer Motion cannot interpolate CSS min() / vw strings —
  // it snaps to the computed value at frame 1 then re-applies the string
  // at the end, which is exactly the 2-step jitter the user sees.
  // Always pass plain pixel numbers so FM can tween the full distance.
  const pillWidth = windowWidth >= 651 && windowWidth <= 1199
    ? Math.min(Math.round(windowWidth * 0.8), 800)
    : Math.min(Math.round(windowWidth * 0.9), 1100);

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
  // Key fixes vs old approach:
  // 1. IO callback `entries` only carries CHANGED elements, not all currently
  //    intersecting ones — we maintain a persistent `visible` Map for full state.
  // 2. rootMargin shrinks the detection zone to the top 25% of the viewport
  //    (where the navbar actually lives) instead of the full screen.
  // 3. Fine-grained thresholds so intersectionRatio updates continuously.
  // 4. MutationObserver fallback handles the AnimatePresence mode="wait" timing
  //    gap: when location.pathname changes, the new page may not be mounted yet
  //    (AnimatePresence holds the old page for exit animation first). If sections
  //    aren't in the DOM yet, a MutationObserver waits for them to appear, then
  //    starts the IO. Without this, the IO effect returns early and never retries.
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

    let io = null;
    let mo = null;

    const startIO = (sections) => {
      // Persistent map: el → { ratio, theme }
      // Survives between IO callbacks so we always see the full intersection state.
      const visible = new Map();

      const pickTheme = () => {
        if (!visible.size) return;
        // The section with the highest intersectionRatio in the navbar zone
        // is what the navbar is sitting on top of.
        let best = null, bestRatio = -1;
        for (const [el, data] of visible) {
          if (data.ratio > bestRatio) {
            bestRatio = data.ratio;
            best = el;
          }
        }
        if (best) setTextTheme(visible.get(best).theme);
      };

      io = new IntersectionObserver(
        (entries) => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              const brightness = entry.target.getAttribute('data-content-brightness');
              visible.set(entry.target, {
                ratio: entry.intersectionRatio,
                theme: brightness === 'light' ? 'dark' : 'light',
              });
            } else {
              visible.delete(entry.target);
            }
          });
          pickTheme();
        },
        {
          // Narrow the detection zone to the top 25% of the viewport —
          // that's where the fixed navbar sits, so that's all we need to watch.
          rootMargin: '0px 0px -75% 0px',
          // Fine-grained thresholds: ratio updates every 5% intersection change.
          threshold: Array.from({ length: 21 }, (_, i) => i / 20),
        }
      );

      sections.forEach(sec => io.observe(sec));
    };

    const trySetup = () => {
      const sections = document.querySelectorAll('[data-content-brightness]');
      if (!sections.length) return false;
      startIO(sections);
      return true;
    };

    // Fast path: sections already in DOM (e.g. navigating back to '/' after
    // the exit animation has already completed, or on initial load).
    if (!trySetup()) {
      // Slow path: AnimatePresence mode="wait" is still playing the old page's
      // exit animation — HomePage hasn't mounted yet. Watch for it to appear.
      mo = new MutationObserver(() => {
        if (trySetup()) {
          mo.disconnect();
          mo = null;
        }
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      io?.disconnect();
      mo?.disconnect();
    };
  }, [location.pathname]);

  useEffect(() => {
    let rafId = null;

    const handleNavigation = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const isHome = location.pathname === '/';

        // scrollY via getBoundingClientRect — works with both native scroll and
        // Lenis (which may use CSS transforms instead of window.scrollTo, making
        // window.scrollY unreliable). getBoundingClientRect always returns the
        // visual position after any transforms, so the pill threshold is reliable.
        let scrollY;
        if (isHome) {
          const heroEl = document.getElementById('home');
          if (!heroEl) return;
          // Lazy-populate height cache in case cacheHeroHeight ran before #home
          // was in the DOM (timing window on first load).
          if (!heroHeightRef.current) {
            heroHeightRef.current = heroEl.offsetHeight;
          }
          scrollY = Math.max(0, -heroEl.getBoundingClientRect().top);
        } else {
          scrollY = window.scrollY;
        }

        // 1. Handle Shape & Glass States
        if (isHome) {
          const h = heroHeightRef.current;
          if (h) {
            const PILL_ENTER = h * 0.2;
            const PILL_EXIT = h * 0.2 - 20;
            const isPill = isPillRef.current
              ? scrollY > PILL_EXIT
              : scrollY > PILL_ENTER;
            isPillRef.current = isPill;
            setIsHero(!isPill);
            setIsGlass(scrollY > h - 100);
          }
        } else {
          const PILL_ENTER = 30;
          const PILL_EXIT = 10;
          const isPill = isPillRef.current
            ? scrollY > PILL_EXIT
            : scrollY > PILL_ENTER;
          isPillRef.current = isPill;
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
          // Whole-pixel steps: changing a backdrop-filter forces the browser to
          // re-blur everything behind the bar, so only touch it when it really changes.
          const blur = Math.round(14 + progress * 6);
          const shift = Math.round(progress * 4) / 2;
          if (navRef.current.__blur !== blur) {
            navRef.current.style.setProperty('--glass-blur', `${blur}px`);
            navRef.current.__blur = blur;
          }
          if (navRef.current.__shift !== shift) {
            navRef.current.style.setProperty('--glass-shift', `${shift}px`);
            navRef.current.__shift = shift;
          }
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
          borderRadius: isHero ? 6 : 50,
          // Use plain pixel numbers — Framer Motion cannot smoothly tween
          // CSS string functions like '100vw' or 'min(90vw, 1100px)'.
          // Giving it numbers means it interpolates the full distance as one
          // continuous movement instead of snapping + re-evaluating.
          width: isHero ? windowWidth : pillWidth,
        } : {}}
        transition={isMobileView ? { duration: 0 } : {
          top: {
            type: 'spring',
            stiffness: 200,
            damping: 28,
          },
          borderRadius: {
            type: 'spring',
            stiffness: 200,
            damping: 28,
          },
          width: {
            type: 'spring',
            stiffness: 200,
            damping: 28,
          },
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
