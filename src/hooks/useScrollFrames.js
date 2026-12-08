import { useEffect, useRef, useState, useCallback } from 'react';

// Hero scroll video: 190 frames cut from an 8-second clip (24 fps).
// Two sets of the same frames: hd (1600 px wide) for large screens, sd (960 px) for phones.
// Every device gets the WHOLE animation; only the resolution changes.
const FRAME_COUNT = 190;
const LOAD_CONCURRENCY = 6;

// Same rule as the two <link rel="preload"> tags in index.html (max-width: 900px).
const pickSet = () => (typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches ? 'sd' : 'hd');
const FRAME_SET = pickSet();
const frameSrc = (i) => `/frames/${FRAME_SET}/f${String(i + 1).padStart(3, '0')}.webp`;

// Load order: first frame, then a coarse pass over the whole clip, then finer passes.
// After a few dozen downloads every part of the scroll has a nearby frame to show,
// so scrolling early never stalls on a missing frame.
function loadOrder() {
  const seen = new Set([0]);
  const order = [];
  for (const step of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < FRAME_COUNT; i += step) {
      if (!seen.has(i)) { seen.add(i); order.push(i); }
    }
  }
  if (!seen.has(FRAME_COUNT - 1)) order.splice(0, 0, FRAME_COUNT - 1);
  return order;
}

// Module-level cache: survives route changes and StrictMode double mounts.
const cache = new Array(FRAME_COUNT).fill(null);
let firstFramePromise = null;
let backgroundStarted = false;

// The restoration IS the story, so the car stays sharp while it happens. Blur only
// starts in the last stretch, as the hero hands over to the page below. Stepped to
// 0.5 px so the full-screen canvas is re-filtered a few times, not on every frame.
function blurFor(t) {
  if (t < 0.85) return 0;
  return Math.round(((t - 0.85) / 0.15) * 3 * 2) / 2;
}

// Nearest frame that has loaded, searching outward from the wanted one.
function nearestLoaded(i) {
  if (cache[i]) return i;
  for (let d = 1; d < FRAME_COUNT; d++) {
    if (i - d >= 0 && cache[i - d]) return i - d;
    if (i + d < FRAME_COUNT && cache[i + d]) return i + d;
  }
  return -1;
}

async function loadFrame(i) {
  const res = await fetch(frameSrc(i), { cache: 'force-cache' });
  const blob = await res.blob();
  cache[i] = await createImageBitmap(blob);
}

export default function useScrollFrames() {
  const wrapperRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const wantedRef = useRef(0);   // frame the scroll position asks for
  const drawnRef = useRef(-1);   // frame actually on the canvas
  const blurRef = useRef(-1);
  const rafRef = useRef(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const syncCanvasSize = useCallback(() => {
    const sticky = stickyRef.current;
    const canvas = canvasRef.current;
    if (!sticky || !canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(sticky.offsetWidth * dpr);
    canvas.height = Math.round(sticky.offsetHeight * dpr);
    drawnRef.current = -1;
  }, []);

  const draw = useCallback((force = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const idx = nearestLoaded(wantedRef.current);
    if (idx < 0 || (idx === drawnRef.current && !force)) return;
    const img = cache[idx];
    const ctx = canvas.getContext('2d');
    const cw = canvas.width, ch = canvas.height;
    const scale = Math.max(cw / img.width, ch / img.height);   // object-fit: cover
    const sw = cw / scale, sh = ch / scale;
    // Crop around the car (about 46% across the frame) rather than the exact centre,
    // so a narrow phone screen still shows the car's face.
    const sx = Math.min(img.width - sw, Math.max(0, img.width * 0.46 - sw / 2));
    ctx.drawImage(img, sx, (img.height - sh) / 2, sw, sh, 0, 0, cw, ch);
    drawnRef.current = idx;
  }, []);

  // Loading: frame 0 first, then the rest in coarse-to-fine order.
  useEffect(() => {
    let active = true;

    const startBackground = () => {
      if (backgroundStarted) return;
      backgroundStarted = true;
      const queue = loadOrder().filter((i) => !cache[i]);
      let inFlight = 0;
      const pump = () => {
        while (inFlight < LOAD_CONCURRENCY && queue.length) {
          const i = queue.shift();
          inFlight++;
          loadFrame(i)
            .catch((e) => console.error(`frame ${i} failed`, e))
            .finally(() => {
              inFlight--;
              // A closer frame than the one on screen may have just arrived.
              if (Math.abs(i - wantedRef.current) < Math.abs(drawnRef.current - wantedRef.current)) draw();
              pump();
            });
        }
      };
      pump();
    };

    (async () => {
      if (!cache[0]) {
        if (!firstFramePromise) firstFramePromise = loadFrame(0);
        try { await firstFramePromise; } catch (e) { console.error('first frame failed', e); }
      }
      if (!active) return;
      syncCanvasSize();
      draw(true);
      setIsLoaded(true);
      startBackground();
    })();

    return () => { active = false; };
  }, [draw, syncCanvasSize]);

  // Scroll: map progress through the hero to a frame. No velocity gating, no freezing:
  // the frame always follows the scroll position, so slow scrolling animates too.
  useEffect(() => {
    if (!isLoaded) return;

    const update = () => {
      rafRef.current = 0;
      const wrapper = wrapperRef.current;
      const canvas = canvasRef.current;
      if (!wrapper || !canvas) return;
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.height <= vh) return;
      if (rect.bottom < 0 || rect.top > vh) return;
      const t = Math.min(1, Math.max(0, -rect.top / (rect.height - vh)));
      wantedRef.current = Math.round(t * (FRAME_COUNT - 1));
      const b = blurFor(t);
      if (b !== blurRef.current) {
        canvas.style.filter = b ? `blur(${b}px)` : 'none';
        blurRef.current = b;
      }
      draw();
    };

    const onScroll = () => { if (!rafRef.current) rafRef.current = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [isLoaded, draw]);

  // Resize: one observer on the sticky box covers window resize, rotation and mobile URL bar.
  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;
    const observer = new ResizeObserver(() => { syncCanvasSize(); draw(true); });
    observer.observe(sticky);
    return () => observer.disconnect();
  }, [draw, syncCanvasSize]);

  return { wrapperRef, stickyRef, canvasRef, isLoaded };
}
