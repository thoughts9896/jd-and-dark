import { useEffect, useRef, useState, useCallback } from 'react';

const FRAME_COUNT = 240;

function getFrameSrc(index) {
  const num = String(index).padStart(4, '0');
  const time = (index / 30).toFixed(2);
  return `/frames/frame_${num}_${time}s.jpg`;
}

export default function useScrollFrames() {
  const wrapperRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);
  const currentFrameRef = useRef(-1);
  const rafIdRef = useRef(0);
  const [isLoaded, setIsLoaded] = useState(false);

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

  // Preload all frames
  useEffect(() => {
    let loaded = 0;
    const images = [];

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = getFrameSrc(i);
      img.onload = () => {
        loaded++;
        if (loaded === FRAME_COUNT) {
          setIsLoaded(true);
          // Draw the first frame once loaded
          if (canvasRef.current) {
            const sticky = stickyRef.current;
            if (sticky) {
              canvasRef.current.width = sticky.offsetWidth;
              canvasRef.current.height = sticky.offsetHeight;
            }
            currentFrameRef.current = 0;
            drawFrame(0);
          }
        }
      };
      images.push(img);
    }

    imagesRef.current = images;
  }, [drawFrame]);

  // Scroll handler
  useEffect(() => {
    if (!isLoaded) return;

    function onScroll() {
      rafIdRef.current = requestAnimationFrame(() => {
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        const rect = wrapper.getBoundingClientRect();
        const wrapperHeight = wrapper.offsetHeight;
        const viewportHeight = window.innerHeight;

        const scrollProgress = Math.min(
          1,
          Math.max(0, -(rect.top - 60) / (wrapperHeight - viewportHeight))
        );

        const frameIndex = Math.min(
          FRAME_COUNT - 1,
          Math.floor(scrollProgress * FRAME_COUNT)
        );

        if (frameIndex !== currentFrameRef.current) {
          currentFrameRef.current = frameIndex;
          drawFrame(frameIndex);
        }
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    // Draw initial frame based on current scroll position
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafIdRef.current);
    };
  }, [isLoaded, drawFrame]);

  // Resize handler
  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;

    const observer = new ResizeObserver(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = sticky.offsetWidth;
      canvas.height = sticky.offsetHeight;
      if (currentFrameRef.current >= 0) {
        drawFrame(currentFrameRef.current);
      }
    });

    observer.observe(sticky);
    return () => observer.disconnect();
  }, [drawFrame]);

  return { wrapperRef, stickyRef, canvasRef, isLoaded };
}
