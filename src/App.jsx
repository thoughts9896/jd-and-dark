import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import AnimatedRoutes from './components/AnimatedRoutes/AnimatedRoutes';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import SmoothFollower from './components/SmoothFollower/SmoothFollower';

const MIN_BOOT_SCREEN_MS = 260;
const BOOT_SCREEN_FADE_MS = 120;

function App() {
  const [showFollower, setShowFollower] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 2,
      infinite: false,
    });

    window.__lenis = lenis;

    let rafId;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  useEffect(() => {
    const bootLoader = document.getElementById('boot-loader');
    if (!bootLoader) return;

    const bootStart = typeof window.__bootStart === 'number'
      ? window.__bootStart
      : performance.now();

    const elapsed = performance.now() - bootStart;
    const waitMs = Math.max(0, MIN_BOOT_SCREEN_MS - elapsed);

    const hideTimer = window.setTimeout(() => {
      bootLoader.classList.add('boot-loader--hide');
      window.setTimeout(() => {
        if (bootLoader.parentNode) {
          bootLoader.parentNode.removeChild(bootLoader);
        }
      }, BOOT_SCREEN_FADE_MS);
    }, waitMs);

    return () => {
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    let timeoutId = 0;
    let idleId = 0;
    const showCursor = () => setShowFollower(true);

    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(showCursor, { timeout: 1200 });
    } else {
      timeoutId = window.setTimeout(showCursor, 180);
    }

    return () => {
      window.clearTimeout(timeoutId);
      if ('cancelIdleCallback' in window && idleId) {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  return (
    <>
      <ScrollToTop />
      {showFollower && <SmoothFollower />}
      <AnimatedRoutes />
    </>
  );
}

export default App;
