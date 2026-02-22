import { useMemo } from 'react';

// Computed once at module load — stable for the lifetime of the page.
// matchMedia results don't change mid-session (prefers-reduced-motion requires
// a user OS action; viewport width is snapped at mount time for animation purposes).
const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isNarrowViewport =
    typeof window !== 'undefined' && window.innerWidth <= 1240;

/**
 * Custom hook for scroll-based reveal animations
 * Provides consistent animation presets with accessibility support
 *
 * @param {string} variant - Animation type: 'fadeUp', 'fadeDown', 'fadeLeft', 'fadeRight', 'scale'
 * @param {number} delay - Delay in seconds before animation starts (default: 0)
 * @param {number} duration - Animation duration in seconds (default: 0.6)
 * @returns {Object} Framer Motion props for whileInView animation
 */
export default function useScrollReveal(variant = 'fadeUp', delay = 0, duration = 0.6) {
    const animations = useMemo(() => {

        // Base animation config
        const baseConfig = {
            viewport: {
                once: true,
                amount: 0.3,
                margin: "0px 0px -100px 0px"
            },
            transition: {
                duration: prefersReducedMotion ? 0.01 : duration,
                delay: prefersReducedMotion ? 0 : delay,
                ease: [0.22, 1, 0.36, 1] // Smooth cubic bezier
            }
        };

        // Animation variants
        const variants = {
            fadeUp: {
                initial: { opacity: 0, y: prefersReducedMotion ? 0 : 60 },
                whileInView: { opacity: 1, y: 0 }
            },
            fadeDown: {
                initial: { opacity: 0, y: prefersReducedMotion ? 0 : -60 },
                whileInView: { opacity: 1, y: 0 }
            },
            fadeLeft: {
                initial: { opacity: 0, x: prefersReducedMotion || isNarrowViewport ? 0 : 60 },
                whileInView: { opacity: 1, x: 0 }
            },
            fadeRight: {
                initial: { opacity: 0, x: prefersReducedMotion || isNarrowViewport ? 0 : -60 },
                whileInView: { opacity: 1, x: 0 }
            },
            scale: {
                initial: { opacity: 0, scale: prefersReducedMotion ? 1 : 0.85 },
                whileInView: { opacity: 1, scale: 1 }
            },
            fadeOnly: {
                initial: { opacity: 0 },
                whileInView: { opacity: 1 }
            }
        };

        const selectedVariant = variants[variant] || variants.fadeUp;

        return {
            ...selectedVariant,
            ...baseConfig
        };
    }, [variant, delay, duration]);

    return animations;
}
