import { useEffect } from 'react';
import Lenis from 'lenis';
import AnimatedRoutes from './components/AnimatedRoutes/AnimatedRoutes';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import SmoothFollower from './components/SmoothFollower/SmoothFollower';

function App() {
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

  return (
    <>
      <ScrollToTop />
      <SmoothFollower />
      <AnimatedRoutes />
    </>
  );
}

export default App;
