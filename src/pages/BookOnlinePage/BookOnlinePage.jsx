import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import CloseButton from '../../components/CloseButton/CloseButton';
import useScrollReveal from '../../hooks/useScrollReveal';
import rideImg from '../../assets/images/ride.webp';
import './BookOnlinePage.css';

function BookOnlinePage() {
  const navigate = useNavigate();

  return (
    <div className="book-online-page">
      <CloseButton />
      <div className="book-content-wrapper">
        <motion.h1 {...useScrollReveal('fadeUp', 0, 0.6)}>BOOK ONLINE</motion.h1>
        <motion.p className="undr" {...useScrollReveal('fadeOnly', 0.1, 0.4)}>___</motion.p>
        <div className="contain">
          <motion.div
            className="book-img"
            style={{ backgroundImage: `url(${rideImg})` }}
            {...useScrollReveal('scale', 0.2, 0.7)}
          ></motion.div>
          <motion.div className="info" {...useScrollReveal('fadeLeft', 0.3, 0.6)}>
            <h2>Style My Ride</h2>
            <Link to="/book/details">Read More</Link>
            <p>1 hr</p>
            <p>$50</p>
            <button onClick={() => navigate('/session')}>BOOK NOW</button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default BookOnlinePage;
