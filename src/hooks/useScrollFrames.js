import { useEffect, useRef, useState, useCallback } from 'react';

const FRAME_COUNT = 240;
const FRAME_LOAD_CONCURRENCY = 4;

function getFrameSrc(index) {
  const num = String(index).padStart(4, '0');
  const time = (index / 30).toFixed(2);
  return `/frames/frame_${num}_${time}s.webp`;
}

export default function useScrollFrames() {
  const wrapperRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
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
    const img = imagesRef.current[frameIndex];
    if (!img || !img.complete) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // object-fit: cover math
    const scale = Math.max(cw / iw, ch / ih);
    const sw = cw / scale;
    const sh = ch / scale;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  }, []);

  // Load first frame immediately, then preload remaining frames in idle time.
  useEffect(() => {
    let isActive = true;
    const images = new Array(FRAME_COUNT);
    imagesRef.current = images;

    const startBackgroundPreload = () => {
      const queue = Array.from({ length: FRAME_COUNT - 1 }, (_, i) => i + 1);
      let inFlight = 0;

      const pump = () => {
        if (!isActive) return;
        while (inFlight < FRAME_LOAD_CONCURRENCY && queue.length > 0) {
          const frameIndex = queue.shift();
          const img = new Image();
          img.decoding = 'async';
          images[frameIndex] = img;
          inFlight += 1;

          const finalize = () => {
            inFlight -= 1;
            pump();
          };

          img.onload = finalize;
          img.onerror = finalize;
          img.src = getFrameSrc(frameIndex);
        }
      };

      pump();
    };

    const firstFrame = new Image();
    firstFrame.decoding = 'async';
    firstFrame.fetchPriority = 'high';
    images[0] = firstFrame;

    firstFrame.onload = () => {
      if (!isActive) return;
      syncCanvasSize();
      currentFrameRef.current = 0;
      drawFrame(0);
      setIsLoaded(true);

      if ('requestIdleCallback' in window) {
        idleCallbackRef.current = window.requestIdleCallback(
          () => {
            if (isActive) startBackgroundPreload();
          },
          { timeout: 1200 }
        );
      } else {
        preloadTimerRef.current = window.setTimeout(() => {
          if (isActive) startBackgroundPreload();
        }, 180);
      }
    };

    firstFrame.onerror = () => {
      if (!isActive) return;
      setIsLoaded(true);
    };

    firstFrame.src = getFrameSrc(0);

    return () => {
      isActive = false;
      window.clearTimeout(preloadTimerRef.current);
      if ('cancelIdleCallback' in window && idleCallbackRef.current) {
        window.cancelIdleCallback(idleCallbackRef.current);
      }
    };
  }, [drawFrame, syncCanvasSize]);

  // Scroll handler
  useEffect(() => {
    if (!isLoaded) return;

    const updateFromScroll = () => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      const rect = wrapper.getBoundingClientRect();
      const wrapperHeight = wrapper.offsetHeight;
      const viewportHeight = window.innerHeight;
      if (wrapperHeight <= viewportHeight) return;

      if (rect.bottom < -200 || rect.top > viewportHeight + 200) return;

      const scrollProgress = Math.min(
        1,
        Math.max(0, -(rect.top - 60) / (wrapperHeight - viewportHeight))
      );

      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.floor(scrollProgress * (FRAME_COUNT - 1))
      );

      const nextImage = imagesRef.current[frameIndex];
      if (!nextImage || !nextImage.complete) return;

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
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafIdRef.current);
      rafPendingRef.current = false;
    };
  }, [isLoaded, drawFrame]);

  // Resize handler
  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;

    const redrawCurrent = () => {
      syncCanvasSize();
      if (currentFrameRef.current >= 0) {
        drawFrame(currentFrameRef.current);
      }
    };

    const observer = new ResizeObserver(redrawCurrent);
    observer.observe(sticky);
    window.addEventListener('resize', redrawCurrent);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', redrawCurrent);
    };
  }, [drawFrame, syncCanvasSize]);

  return { wrapperRef, stickyRef, canvasRef, isLoaded };
}
