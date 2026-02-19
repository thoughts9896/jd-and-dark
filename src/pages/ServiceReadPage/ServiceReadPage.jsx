import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import BackButton from '../../components/BackButton/BackButton';
import CloseButton from '../../components/CloseButton/CloseButton';
import useScrollReveal from '../../hooks/useScrollReveal';
import './ServiceReadPage.css';

function ServiceReadPage() {
  const navigate = useNavigate();

  return (
    <div className="service-read-page">
      <BackButton />
      <CloseButton />
      <div className="read-container">
        <motion.h1 {...useScrollReveal('fadeUp', 0, 0.6)}>Style My Ride</motion.h1>
        <motion.p className="spans" {...useScrollReveal('fadeUp', 0.1, 0.5)}>
          <span>1 hr</span>
          <span>$50</span>
          <span>San Francisco</span>
        </motion.p>
        <motion.button className="btn" onClick={() => navigate('/session')} {...useScrollReveal('scale', 0.2, 0.5)}>
          BOOK NOW
        </motion.button>
        <hr />
        <motion.div className="descrpt" {...useScrollReveal('fadeUp', 0.3, 0.6)}>
          <h3>Service Description</h3>
          <p className="text">
            Describe your service here. What makes it great? Use short catchy
            text to tell people what you offer, and the benefits they will
            receive. A great description gets readers in the mood, and makes them
            more likely to go ahead and book.
          </p>
        </motion.div>
        <hr />
        <motion.div className="contact-info" {...useScrollReveal('fadeUp', 0.4, 0.6)}>
          <h3>Contact Details</h3>
          <p className="text">San Francisco, CA, USA</p>
        </motion.div>
        <hr />
      </div>
    </div>
  );
}

export default ServiceReadPage;
