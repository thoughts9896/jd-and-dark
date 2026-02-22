import { useEffect, useRef, useState, useCallback } from 'react';

const FRAME_COUNT = 240;
const FRAME_LOAD_CONCURRENCY = 4;
// On touch/mobile: only load and display the first 80 frames
const MOBILE_FRAME_LIMIT = 80;
const IS_TOUCH = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse) and (hover: none)').matches;

// ─── Module-level singletons ──────────────────────────────────────────────────
// Survive React unmount/remount and route changes.
// globalFrameCache: decoded ImageBitmaps, null until loaded.
// firstFramePromise: shared Promise so StrictMode's double-invoke shares one fetch.
// globalBackgroundPreloadStarted: guard so background queue only starts once.
const globalFrameCache = new Array(FRAME_COUNT).fill(null);
let firstFramePromise = null;
let globalBackgroundPreloadStarted = false;
// ─────────────────────────────────────────────────────────────────────────────

// Blur ramp — same keypoints as the old canvasBlur useTransform.
// Lives at module level (zero allocation per scroll tick).
// Applied directly to canvas.style.filter inside the scroll RAF so that
// the blur value and ctx.drawImage are committed to the browser in one
// synchronous JS task — no separate Framer Motion RAF can interleave.
function computeBlurPx(t) {
  if (t <= 0 || t < 0.015) return 0;           // frames 0–3: no blur
  if (t < 0.15) return (t / 0.15) * 1;         // Reduced from 2
  if (t < 0.7) return 1 + ((t - 0.15) / 0.55) * 2; // Reduced from 6
  return 3 + ((t - 0.7) / 0.3) * 1;           // Reduced max from 8 to 4
}

function getFrameSrc(index) {
  const num = String(index).padStart(4, '0');
  const time = (index / 30).toFixed(2);
  return `/frames/frame_${num}_${time}s.webp`;
}

export default function useScrollFrames() {
  const wrapperRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const currentFrameRef = useRef(-1);
  const rafIdRef = useRef(0);
  const rafPendingRef = useRef(false);
  const preloadTimerRef = useRef(0);
  const idleCallbackRef = useRef(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const syncCanvasSize = useCallback(() => {
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!sticky || !canvas) return;
    canvas.width = sticky.offsetWidth;
    canvas.height = sticky.offsetHeight;
  }, []);

  const drawFrame = useCallback((frameIndex) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const img = globalFrameCache[frameIndex];
    if (!img) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.width;
    const ih = img.height;

    // object-fit: cover math
    const scale = Math.max(cw / iw, ch / ih);
    const sw = cw / scale;
    const sh = ch / scale;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  }, []);

  // ── Frame loading effect ──────────────────────────────────────────────────
  useEffect(() => {
    let isActive = true;

    const startBackgroundPreload = () => {
      // Guard: only one background queue ever runs, even across StrictMode
      // double-invokes or re-mounts.
      if (globalBackgroundPreloadStarted) return;
      globalBackgroundPreloadStarted = true;

      const frameLimit = IS_TOUCH ? MOBILE_FRAME_LIMIT : FRAME_COUNT;
      const queue = Array.from({ length: frameLimit - 1 }, (_, i) => i + 1);
      let inFlight = 0;

      const pump = () => {
        while (inFlight < FRAME_LOAD_CONCURRENCY && queue.length > 0) {
          const frameIndex = queue.shift();
          // Skip if already cached (e.g. a previous visit loaded some frames)
          if (globalFrameCache[frameIndex]) {
            pump();
            return;
          }
          inFlight += 1;

          (async () => {
            try {
              const response = await fetch(getFrameSrc(frameIndex), { cache: 'force-cache' });
              const blob = await response.blob();
              globalFrameCache[frameIndex] = await createImageBitmap(blob);
            } catch (e) {
              console.error(`Failed to preload frame ${frameIndex}`, e);
            } finally {
              inFlight -= 1;
              pump();
            }
          })();
        }
      };

      pump();
    };

    (async () => {
      // ── Fast path: warm cache from a previous route visit ─────────────────
      // Frame 0 already decoded — skip all network work; instant re-render.
      if (globalFrameCache[0]) {
        if (!isActive) return;
        syncCanvasSize();
        const frameToShow = currentFrameRef.current >= 0 ? currentFrameRef.current : 0;
        drawFrame(frameToShow);
        setIsLoaded(true);
        // Background preload may still be in progress from first visit; no-op if done.
        startBackgroundPreload();
        return;
      }

      // ── Slow path: first-ever load ─────────────────────────────────────────
      // Create the promise once; StrictMode's second invocation awaits the SAME
      // promise, so only one fetch ever fires for frame 0.
      if (!firstFramePromise) {
        firstFramePromise = (async () => {
          const response = await fetch(getFrameSrc(0), { priority: 'high' });
          const blob = await response.blob();
          globalFrameCache[0] = await createImageBitmap(blob);
        })();
      }

      try {
        await firstFramePromise;
      } catch (e) {
        console.error('Failed to load first frame', e);
        if (!isActive) return;
        setIsLoaded(true);
        return;
      }

      // Only the invocation that is still "active" at this point wins and
      // renders. StrictMode cleanup sets isActive=false on the first run,
      // so the second run always wins in development.
      if (!isActive) return;

      syncCanvasSize();
      currentFrameRef.current = 0;
      drawFrame(0);
      setIsLoaded(true);

      // Kick off background preload for frames 1–239 during idle time.
      if ('requestIdleCallback' in window) {
        idleCallbackRef.current = window.requestIdleCallback(
          startBackgroundPreload,
          { timeout: 1200 }
        );
      } else {
        preloadTimerRef.current = window.setTimeout(startBackgroundPreload, 180);
      }
    })();

    return () => {
      isActive = false;
      window.clearTimeout(preloadTimerRef.current);
      if ('cancelIdleCallback' in window && idleCallbackRef.current) {
        window.cancelIdleCallback(idleCallbackRef.current);
      }
    };
  }, [drawFrame, syncCanvasSize]);

  // ── Scroll handler (velocity-gated) ──────────────────────────────────────
  // Tracks scroll velocity. During active scrolling (high velocity), frames
  // update instantly for responsiveness. When velocity drops below threshold
  // (Lenis momentum dying), the frame locks — eliminating the jitter of 2–3
  // extra frames ticking past after the user lifts their finger.
  useEffect(() => {
    if (!isLoaded) return;

    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    // Minimum scroll velocity (px/ms) to keep updating frames.
    // Below this = momentum tail → freeze.
    const VELOCITY_THRESHOLD = 0.3;
    // Once frozen, require higher velocity to un-freeze (hysteresis).
    const VELOCITY_RESUME = 0.6;
    let frozen = false;

    // IS_TOUCH is captured at module level (one matchMedia call, never re-queried).
    // Mobile uses first 80 frames; desktop uses all 240.
    const startFrame = 0;
    const endFrame = IS_TOUCH ? MOBILE_FRAME_LIMIT - 1 : FRAME_COUNT - 1;

    const updateFromScroll = () => {
      const now = performance.now();
      const dt = now - lastTime;
      const currentScrollY = window.scrollY;
      const dy = Math.abs(currentScrollY - lastScrollY);

      // Velocity in px/ms
      const velocity = dt > 0 ? dy / dt : 0;
      lastScrollY = currentScrollY;
      lastTime = now;

      // Hysteresis: once frozen, need higher velocity to resume
      if (frozen) {
        if (velocity < VELOCITY_RESUME) return;
        frozen = false;
      } else if (velocity < VELOCITY_THRESHOLD && dy > 0) {
        // Low velocity + still moving = momentum tail → freeze
        frozen = true;
        return;
      }

      const wrapper = wrapperRef.current;
      const canvas = canvasRef.current;
      if (!wrapper || !canvas) return;

      const rect = wrapper.getBoundingClientRect();
      // rect.height === offsetHeight for a non-transformed element — reuse the
      // value we already read via getBoundingClientRect to avoid a second
      // forced layout from offsetHeight.
      const wrapperHeight = rect.height;
      const viewportHeight = window.innerHeight;
      if (wrapperHeight <= viewportHeight) return;
      if (rect.bottom < -200 || rect.top > viewportHeight + 200) return;

      const scrollProgress = Math.min(
        1,
        Math.max(0, -(rect.top - 60) / (wrapperHeight - viewportHeight))
      );
      const effectiveFrameCount = endFrame - startFrame;

      const frameIndex = Math.min(
        endFrame,
        startFrame + Math.floor(scrollProgress * effectiveFrameCount)
      );

      // Blur + frame draw happen in the same synchronous JS call so the browser
      // commits both to the GPU in one pass — no separate RAF can interleave
      // a stale filter value with fresh pixels (the old flicker source).
      canvas.style.filter = `blur(${computeBlurPx(scrollProgress).toFixed(1)}px)`;

      const nextImage = globalFrameCache[frameIndex];
      if (!nextImage) return;

      if (frameIndex !== currentFrameRef.current) {
        currentFrameRef.current = frameIndex;
        drawFrame(frameIndex);
      }
    };

    function onScroll() {
      if (rafPendingRef.current) return;
      rafPendingRef.current = true;
      rafIdRef.current = requestAnimationFrame(() => {
        rafPendingRef.current = false;
        updateFromScroll();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    // Seed initial frame (bypass velocity gate for initial render)
    updateFromScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafIdRef.current);
      rafPendingRef.current = false;
    };
  }, [isLoaded, drawFrame]);

  // ── Resize handler ────────────────────────────────────────────────────────
  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;

    const redrawCurrent = () => {
      syncCanvasSize();
      if (currentFrameRef.current >= 0) {
        drawFrame(currentFrameRef.current);
      }
    };

    // ResizeObserver fires whenever the sticky element changes size (window
    // resize, orientation change, browser chrome show/hide). No need for a
    // separate window 'resize' listener — that would double-fire redrawCurrent,
    // clearing and redrawing the canvas twice per resize event.
    const observer = new ResizeObserver(redrawCurrent);
    observer.observe(sticky);

    return () => {
      observer.disconnect();
    };
  }, [drawFrame, syncCanvasSize]);

  return { wrapperRef, stickyRef, canvasRef, isLoaded };
}
