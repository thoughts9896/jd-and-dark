import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function HeartButton() {
  const [liked, setLiked] = useState(false);

  const toggle = (e) => {
    e.stopPropagation();
    setLiked((prev) => !prev);
  };

  return (
    <button
      id="like"
      className="action-btn"
      onClick={toggle}
      aria-label={liked ? 'Unlike' : 'Like'}
    >
      <AnimatePresence mode="wait">
        {liked ? (
          <motion.svg
            key="filled"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="#ef4444"
            stroke="none"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.3, 1] }}
            exit={{ scale: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1 7.8 7.8 7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
          </motion.svg>
        ) : (
          <motion.svg
            key="outline"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1 7.8 7.8 7.8-7.8 1-1a5.5 5.5 0 0 0 0-7.8z" />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Burst ring on like */}
      <AnimatePresence>
        {liked && (
          <motion.span
            className="heart-burst"
            initial={{ scale: 0, opacity: 0.6 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
    </button>
  );
}

export default HeartButton;
