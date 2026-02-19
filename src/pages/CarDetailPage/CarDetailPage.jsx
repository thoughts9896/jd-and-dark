import { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../../components/BackButton/BackButton';
import CloseButton from '../../components/CloseButton/CloseButton';
import useImageColor from '../../hooks/useImageColor';
import cars from '../../assets/data/cars';
import './CarDetailPage.css';

function CarDetailPage() {
  const { carId } = useParams();
  const navigate = useNavigate();
  const startIndex = cars.findIndex((c) => c.id === Number(carId));
  const [currentIndex, setCurrentIndex] = useState(
    startIndex >= 0 ? startIndex : 0
  );
  const [direction, setDirection] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentCar = cars[currentIndex];
  const accentColor = useImageColor(currentCar.image);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrentIndex((i) => (i - 1 + cars.length) % cars.length);
  }, []);

  const next = useCallback(() => {
    setDirection(1);
    setCurrentIndex((i) => (i + 1) % cars.length);
  }, []);

  const variants = {
    enter: (direction) => {
      return {
        x: direction > 0 ? 1000 : -1000,
        opacity: 0,
      };
    },
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction) => {
      return {
        zIndex: 0,
        x: direction < 0 ? 1000 : -1000,
        opacity: 0,
      };
    },
  };

  return (
    <div
      className="car-detail-page"
      style={{ '--accent-color': accentColor || '#D4AF37' }}
    >
      <BackButton />
      <CloseButton />
      {/* Hero Section with Image Slider */}
      <div className="hero-section">
        {/* Title Section - Now above the image to prevent interruption */}
        <div className="title-section-header">
          <motion.h1
            key={currentCar.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="car-title"
            style={{
              fontSize: currentCar.title.length > 15
                ? 'clamp(1.5rem, 6vw, 3rem)'
                : 'var(--base-title-size, clamp(2rem, 8vw, 4rem))'
            }}
          >
            {currentCar.title}
          </motion.h1>
          <div className="title-accent-line"></div>
        </div>

        <div className="hero-image-container">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.img
              key={currentIndex}
              src={currentCar.image}
              alt={currentCar.title}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              }}
              className="hero-image"
              onClick={() => setIsFullscreen(true)}
              style={{ cursor: 'zoom-in' }}
            />
          </AnimatePresence>

          <button className="slider-nav prev" onClick={prev}>
            &#10094;
          </button>
          <button className="slider-nav next" onClick={next}>
            &#10095;
          </button>
        </div>
      </div>

      {/* Real-time Progress Bar */}
      <div className="slider-progress-container">
        <motion.div
          className="slider-progress-bar"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / cars.length) * 100}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          style={{ background: accentColor || '#D4AF37' }}
        />
      </div>

      {/* Two-Column Content Section */}
      <div className="content-section">
        <div className="content-wrapper">
          {/* Left Column - Specifications */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="specifications-column"
          >
            <h2 className="section-heading">Specifications</h2>
            <div className="spec-grid">
              <div className="spec-item">
                <span className="spec-label">Year</span>
                <span className="spec-value">{currentCar.specifications.year}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Engine</span>
                <span className="spec-value">{currentCar.specifications.engine}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Mileage</span>
                <span className="spec-value">{currentCar.specifications.mileage} miles</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Condition</span>
                <span className="spec-value">{currentCar.specifications.condition}</span>
              </div>
            </div>

            <div className="description-section">
              <h3 className="description-heading">About</h3>
              <motion.p
                key={currentCar.description}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="description-text"
              >
                {currentCar.description}
              </motion.p>
            </div>
          </motion.div>

          {/* Right Column - Provenance */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="provenance-column"
          >
            <h2 className="section-heading">Provenance</h2>
            <motion.p
              key={currentCar.provenance}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="provenance-text"
            >
              {currentCar.provenance}
            </motion.p>
          </motion.div>
        </div>
      </div>
      {/* Fullscreen Overlay */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="fullscreen-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFullscreen(false)}
          >
            <motion.button
              className="fullscreen-close"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                setIsFullscreen(false);
              }}
            >
              ×
            </motion.button>
            <motion.img
              src={currentCar.image}
              alt={currentCar.title}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CarDetailPage;
