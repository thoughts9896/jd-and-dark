import { useEffect, useRef } from 'react';
import './SmoothFollower.css';

const BUBBLE_SMOOTHNESS = 0.1;

export default function SmoothFollower() {
    const mousePosition = useRef({ x: 0, y: 0 });
    const bubblePosition = useRef({ x: 0, y: 0 });
    const posRef = useRef(null);
    const bubbleRef = useRef(null);

    // Skip rendering on touch devices
    const isTouchDevice = typeof window !== 'undefined' && (
        window.matchMedia('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0
    );

    if (isTouchDevice) return null;

    useEffect(() => {
        const posEl = posRef.current;
        const bubble = bubbleRef.current;
        if (!posEl || !bubble) return;

        const handleMouseMove = (e) => {
            mousePosition.current = { x: e.clientX, y: e.clientY };
        };

        const handleMouseEnter = (e) => {
            const tagName = e.currentTarget.tagName.toLowerCase();
            const isSmall = tagName === 'button' ||
                tagName === 'a' ||
                tagName === 'input' ||
                tagName === 'textarea' ||
                tagName === 'select' ||
                e.currentTarget.classList.contains('nav-btn') ||
                e.currentTarget.classList.contains('btn');

            if (isSmall) {
                posEl.classList.add('is-small');
            } else {
                posEl.classList.add('is-hovering');
            }

            if (e.currentTarget.dataset.cursor === 'click') {
                posEl.classList.add('has-text');
            }
        };
        const handleMouseLeave = () => {
            posEl.classList.remove('is-hovering');
            posEl.classList.remove('is-small');
            posEl.classList.remove('has-text');
        };

        window.addEventListener('mousemove', handleMouseMove);

        const setupListeners = () => {
            const interactiveElements = document.querySelectorAll(
                'a, button, img, input, textarea, select, .car-img'
            );
            interactiveElements.forEach((el) => {
                el.addEventListener('mouseenter', handleMouseEnter);
                el.addEventListener('mouseleave', handleMouseLeave);
            });
            return interactiveElements;
        };

        let interactiveElements = setupListeners();

        // Debounce the rebind: Framer Motion sets inline styles on many elements
        // simultaneously during transitions, firing this observer dozens of times
        // per frame. Waiting 150ms after the last mutation means querySelectorAll
        // runs once per transition instead of once per animated element.
        let debounceTimer = 0;
        const observer = new MutationObserver(() => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                interactiveElements.forEach((el) => {
                    el.removeEventListener('mouseenter', handleMouseEnter);
                    el.removeEventListener('mouseleave', handleMouseLeave);
                });
                interactiveElements = setupListeners();
            }, 150);
        });

        observer.observe(document.body, { childList: true, subtree: true });

        const lerp = (start, end, factor) => start + (end - start) * factor;
        let rafId;

        const animate = () => {
            bubblePosition.current.x = lerp(
                bubblePosition.current.x,
                mousePosition.current.x,
                BUBBLE_SMOOTHNESS
            );
            bubblePosition.current.y = lerp(
                bubblePosition.current.y,
                mousePosition.current.y,
                BUBBLE_SMOOTHNESS
            );

            // Direct DOM update — no React re-render
            posEl.style.transform = `translate(${bubblePosition.current.x}px, ${bubblePosition.current.y}px)`;

            rafId = requestAnimationFrame(animate);
        };

        rafId = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            clearTimeout(debounceTimer);
            interactiveElements.forEach((el) => {
                el.removeEventListener('mouseenter', handleMouseEnter);
                el.removeEventListener('mouseleave', handleMouseLeave);
            });
            observer.disconnect();
            cancelAnimationFrame(rafId);
        };
    }, []);

    return (
        <div className="smooth-follower-container">
            {/* posRef: handles position via direct transform, no CSS transition */}
            <div ref={posRef} className="cursor-pos">
                {/* bubbleRef: handles visual size/scale with CSS transitions */}
                <div ref={bubbleRef} className="cursor-bubble" />
                <span className="cursor-text">click</span>
            </div>
        </div>
    );
}
