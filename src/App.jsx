import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import AnimatedRoutes from './components/AnimatedRoutes/AnimatedRoutes';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import SmoothFollower from './components/SmoothFollower/SmoothFollower';
import Preloader from './components/Preloader/Preloader';

// Check if preloader already shown this browser session
const preloaderAlreadyShown = (() => {
  try { return sessionStorage.getItem('preloader_shown') === '1'; } catch (_) { return false; }
})();

function App() {
  const [showFollower, setShowFollower] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(preloaderAlreadyShown);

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
      {!preloaderDone && (
        <Preloader onDone={() => setPreloaderDone(true)} />
      )}
      <ScrollToTop />
      {showFollower && <SmoothFollower />}
      <AnimatedRoutes />
    </>
  );
}

export default App;
