import { useEffect, useRef } from 'react';
import './Preloader.css';

// All static images to preload
const STATIC_IMAGES = ['/frames/frame_0000_0.00s.webp'];

function buildImageUrls() {
    return Object.values(
        import.meta.glob(
            '../../assets/images/*.{webp,jpg,jpeg,png,avif,gif}',
            { eager: true, import: 'default' }
        )
    );
}

function preloadImages(urls) {
    return Promise.all(
        urls.map(
            (src) =>
                new Promise((resolve) => {
                    const img = new Image();
                    img.onload = resolve;
                    img.onerror = resolve;
                    img.src = src;
                })
        )
    );
}

function minTimer(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Preloader
 * - Greeting cycle is driven entirely by CSS @keyframes (zero JS timers)
 * - Asset preloading via Promise.all — minimum 3s hold
 * - sessionStorage guard — skips on subsequent same-session loads
 */
function Preloader({ onDone }) {
    const rootRef = useRef(null);
    const doneRef = useRef(false);

    useEffect(() => {
        document.documentElement.style.overflow = 'hidden';

        const imageUrls = [...STATIC_IMAGES, ...buildImageUrls()];
        const assetsReady = Promise.all([preloadImages(imageUrls), document.fonts.ready]);

        Promise.all([minTimer(3000), assetsReady]).then(() => {
            if (doneRef.current) return;
            doneRef.current = true;

            try { sessionStorage.setItem('preloader_shown', '1'); } catch (_) { /* ignore */ }

            const el = rootRef.current;
            if (el) el.classList.add('preloader--exit');

            setTimeout(() => {
                document.documentElement.style.overflow = '';
                onDone();
            }, 520);
        });

        return () => { document.documentElement.style.overflow = ''; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div
            ref={rootRef}
            className="preloader"
            role="status"
            aria-live="polite"
            aria-label="Loading"
        >
            {/* Pure CSS animation — no JS setInterval, no React state churn */}
            <div className="preloader__words" aria-hidden="true">
                <span>Hello</span>
                <span>Bonjour</span>
                <span>Hola</span>
                <span>Ciao</span>
                <span>Hallo</span>
                <span>こんにちは</span>
                <span>안녕하세요</span>
                <span>مرحبا</span>
                <span>Привет</span>
                <span>Namaste</span>
            </div>
            <div className="preloader__line" aria-hidden="true" />
        </div>
    );
}

export default Preloader;
