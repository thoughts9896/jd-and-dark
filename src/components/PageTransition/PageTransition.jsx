import React from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

/**
 * PageTransition Component
 * Provides a smooth, premium entrance and exit animation for pages.
 * Defaults to a "cube" 3D transition, but uses a "simple" fade/scale 
 * transition when entering the Home/Hero section to reduce visual weight.
 */
const PageTransition = ({ children, skipInitial = false }) => {
    const location = useLocation();
    const isHome = location.pathname === '/';

    // Cube variants (Snappy 3D movement)
    const cubeVariants = {
        initial: { opacity: 0, rotateY: 90, transformOrigin: 'left' },
        animate: { opacity: 1, rotateY: 0, x: 0 },
        exit: { opacity: 0, rotateY: -90, transformOrigin: 'right' }
    };

    /**
     * Fast & Smooth Cinematic Reveal for Home.
     * Reduced duration and blur for speed without losing the premium feel.
     */
    const extraSmoothVariants = {
        initial: {
            opacity: 0,
            scale: 1.02,
            filter: 'blur(4px)',
            y: 0
        },
        animate: {
            opacity: 1,
            scale: 1,
            filter: 'blur(0px)',
            y: 0
        },
        exit: {
            opacity: 0,
            scale: 0.98,
            filter: 'blur(2px)',
            y: 0
        }
    };

    return (
        <motion.div
            initial={skipInitial ? false : (isHome ? extraSmoothVariants.initial : cubeVariants.initial)}
            animate={isHome ? extraSmoothVariants.animate : cubeVariants.animate}
            exit={cubeVariants.exit}
            transition={{
                duration: isHome ? 0.4 : 0.45, // Much faster to avoid blank space
                ease: [0.23, 1, 0.32, 1] // Snappy ease out
            }}
            className="page-transition-wrapper"
            style={{
                perspective: '1200px',
                width: '100%',
                height: '100%',
                position: 'relative',
                willChange: 'filter, transform, opacity'
            }}
        >
            {children}
        </motion.div>
    );
};

export default PageTransition;
