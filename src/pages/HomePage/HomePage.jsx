import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import CarCard from '../../components/CarCard/CarCard';
import ContactForm from '../../components/ContactForm/ContactForm';
import cars from '../../assets/data/cars';
import useScrollFrames from '../../hooks/useScrollFrames';
import useScrollReveal from '../../hooks/useScrollReveal';
import drilImg from '../../assets/images/dril.webp';
import colorpalImg from '../../assets/images/colorpal.webp';
import paintImg from '../../assets/images/paint.webp';
import bcgImg from '../../assets/images/bcg.webp';
import sceneImg from '../../assets/images/scene.avif';
import caravifImg from '../../assets/images/caravif.avif';
import './HomePage.css';

const isMobile = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse) and (hover: none)').matches;

const scatterPositions = [
  { x: -100, y: -100, rotate: -15 },
  { x: 0, y: -150, rotate: 10 },
  { x: 100, y: -100, rotate: 15 },
  { x: -100, y: 100, rotate: 10 },
  { x: 0, y: 150, rotate: -10 },
  { x: 100, y: 100, rotate: -15 },
];

const galleryContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15
    }
  }
};

function HomePage() {
  const location = useLocation();
  const { wrapperRef, stickyRef, canvasRef } = useScrollFrames();
  const carsCollectionRef = useRef(null);
  const carsInView = useInView(carsCollectionRef, { once: true, amount: 0.1 });

  // Track scroll progress for overlay fade effect
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end start"]
  });

  // Overlay darkening: animate rgba alpha instead of element opacity.
  // This keeps the overlay semi-transparent so backdrop-filter can show through.
  const overlayBackground = useTransform(
    scrollYProgress,
    [0, 1],
    ['rgba(0,0,0,0.3)', 'rgba(0,0,0,0.85)']
  );

  // Blur — applied via backdrop-filter on the overlay, NOT filter on the canvas.
  // Putting filter:blur() directly on a canvas that is also actively drawing new
  // frames (ctx.drawImage) creates a 1-frame compositing desync (filter clears
  // before the GPU re-applies it to the new texture) which appears as center flicker.
  // backdrop-filter reads the already-composited canvas layer from GPU memory,
  // so pixel uploads and blur are never in a race.
  const canvasBlur = useTransform(
    scrollYProgress,
    [0, 0.15, 0.7, 1],
    ['blur(0px)', 'blur(10px)', 'blur(28px)', 'blur(32px)']
  );

  // Map scroll progress to text movement (move up)
  const textYDesktop = useTransform(scrollYProgress, [0, 1], [0, -200]);
  // Mobile: shorter parallax to match the compressed scroll range
  const textYMobile = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const textY = isMobile ? textYMobile : textYDesktop;

  // Mobile zoom: canvas scales 1 → 1.5 as user scrolls (text layer is above and unaffected)
  const mobileCanvasScale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        const isHomeTarget = location.hash === '#home';
        if (window.__lenis) {
          window.__lenis.scrollTo(target, {
            offset: -80,
            duration: isHomeTarget ? 0 : 1.4,
            immediate: isHomeTarget,
          });
        } else {
          target.scrollIntoView({ behavior: isHomeTarget ? 'auto' : 'smooth' });
        }
      }
    }
  }, [location]);

  return (
    <>
      <div className="hero-scroll-wrapper" id="home" ref={wrapperRef} data-content-brightness="dark">
        <div
          className="hero-sticky"
          ref={stickyRef}
        >
          <motion.canvas
            className="hero-canvas"
            ref={canvasRef}
            style={{
              scale: isMobile ? mobileCanvasScale : 1.25,
            }}
          />
          <motion.div
            className="hero-overlay"
            style={{
              background: overlayBackground,
              backdropFilter: canvasBlur,
              WebkitBackdropFilter: canvasBlur,
              scale: isMobile ? 1 : 1.25,
            }}
          />
          <div className="hero-content">
            <motion.h4
              className="headi"
              style={{ y: textY }}
            >
              VINTAGE CAR SPECIALIST
            </motion.h4>
            <span className="social-icons">
              <a href="https://www.instagram.com/testaccount_1290" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" /></svg>
              </a>
              <a href="https://x.com/bold1276310" target="_blank" rel="noopener noreferrer" aria-label="Twitter / X">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a href="https://in.pinterest.com/thoughts9896/" target="_blank" rel="noopener noreferrer" aria-label="Pinterest">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" width="1em" height="1em" aria-hidden="true"><path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" /></svg>
              </a>
            </span>
          </div>
        </div>
      </div>

      <div className="services" id="services" data-content-brightness="dark">
        <motion.p className="upper relative" {...useScrollReveal('fadeUp', 0, 0.5)}>SERVICES</motion.p>
        <motion.p className="upper relative" {...useScrollReveal('fadeOnly', 0.1, 0.4)}>____</motion.p>
        <div className="srvc_detail relative">
          <motion.div {...useScrollReveal('fadeUp', 0.15, 0.6)}>
            <img src={drilImg} alt="Repairs" className="dril_img" loading="lazy" />
            <h3>REPAIRS</h3>
            <p>
              General Repairs,<br />
              Specialist Repairs <br />
              &amp; Vintage Parts
            </p>
          </motion.div>
          <motion.div {...useScrollReveal('fadeUp', 0.3, 0.6)}>
            <img src={colorpalImg} alt="Upholstery" className="colorpal_img" loading="lazy" />
            <h3>UPHOLSTERY</h3>
            <p>
              A Range of Fabrics, <br />
              Including Vintage Leathers, <br />
              &amp; Wide Variety of Colors
            </p>
          </motion.div>
          <motion.div {...useScrollReveal('fadeUp', 0.45, 0.6)}>
            <img src={paintImg} alt="Paintwork" className="paint_img" loading="lazy" />
            <h3>PAINTWORK</h3>
            <p>
              Spray paint, Custom <br />
              Stencilling &amp; Variety of Custom <br />
              Made Artwork
            </p>
          </motion.div>
        </div>
      </div>

      <div className="past_work" id="past_work" data-content-brightness="light">
        <motion.p
          className="heading relative"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          OUR WORK
        </motion.p>
        <motion.p
          className="heading relative"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.2, margin: "-100px" }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        >
          ___
        </motion.p>
        <motion.p
          className="subheading relative"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
        >
          A collection of cars we have renovated with renovated with passion
        </motion.p>
        <motion.div
          ref={carsCollectionRef}
          className="cars_collection relative"
          variants={galleryContainerVariants}
          initial="hidden"
          animate={carsInView ? "visible" : "hidden"}
        >
          {cars.map((car, index) => (
            <CarCard key={car.id} car={car} scatter={scatterPositions[index]} />
          ))}
        </motion.div>
      </div>

      <div
        className="about-us"
        id="about-us"
        style={{ backgroundImage: `url(${bcgImg})` }}
        data-content-brightness="light"
      >
        <motion.div className="cont" {...useScrollReveal('scale', 0.1, 0.7)}>
          <h2 className="relative">ABOUT US</h2>
          <p className="undrscr relative">___</p>
          <motion.p className="dscr-1 relative" {...useScrollReveal('fadeUp', 0.2, 0.5)}>
            I&apos;m a paragraph. Click here to add your own text and edit me.
            It&apos;s easy. Just click &quot;Edit Text&quot; or double click me
            to add your own content and make changes to the font. Feel free to
            drag and drop me anywhere you like on your page. I&apos;m a great
            place for you to tell a story and let your users know a little more
            about you.
          </motion.p>
          <motion.p className="dscr-2 relative" {...useScrollReveal('fadeUp', 0.3, 0.5)}>
            This is a great space to write long text about your company and your
            services. You can use this space to go into a little more detail
            about your company. Talk about your team and what services you
            provide.
          </motion.p>
        </motion.div>
      </div>

      <div
        className="scene"
        style={{ backgroundImage: `url(${sceneImg})` }}
      ></div>

      <div
        className="contact"
        id="contact"
        style={{ backgroundImage: `url(${bcgImg})` }}
        data-content-brightness="light"
      >
        <motion.img src={caravifImg} alt="Car" className="car-png relative" loading="lazy" {...useScrollReveal('scale', 0, 0.8)} />
        <div className="cont-dtls relative">
          <motion.h2 className="relative" {...useScrollReveal('fadeUp', 0.1, 0.5)}>FIND US</motion.h2>
          <motion.p className="undr_scr relative" {...useScrollReveal('fadeOnly', 0.2, 0.4)}>___</motion.p>
          <motion.div className="adress relative" {...useScrollReveal('fadeLeft', 0.3, 0.6)}>
            <p>500 Terry Francine Street</p>
            <p>San Francisco, CA 94158</p>
            <br />
            <a href="mailto:info@mysite.com">info@mysite.com</a>
            <br />
            <br />
            <p>Tel: 123-456-7890</p>
            <br />
            <br />
            <p>OPENING HOURS</p>
            <br />
            <p>Mon - Fri: 7am - 10pm</p>
            <p>Saturday: 8am - 10pm</p>
            <br />
            <p>Sunday: 8am - 11pm</p>
          </motion.div>
          <motion.div className="queries relative" {...useScrollReveal('fadeRight', 0.3, 0.6)}>
            <ContactForm />
          </motion.div>
        </div>
      </div>
    </>
  );
}

export default HomePage;
