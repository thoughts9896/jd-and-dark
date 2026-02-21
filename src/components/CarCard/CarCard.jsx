import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import HeartButton from '../HeartButton/HeartButton';

const cardVariants = {
    hidden: (scatter) => ({
        opacity: 0,
        x: typeof window !== 'undefined' && window.innerWidth <= 1240 ? 0 : scatter.x,
        y: scatter.y,
        rotate: scatter.rotate,
        scale: 0.6
    }),
    visible: {
        opacity: 1,
        x: 0,
        y: 0,
        rotate: 0,
        scale: 1,
        transition: {
            type: 'spring',
            stiffness: 100,
            damping: 15
        }
    }
};

function CarCard({ car, scatter }) {
    const navigate = useNavigate();

    const handleClick = () => {
        navigate(`/car/${car.id}`);
    };

    const shareIcon = (
        <span className="share relative" onClick={(e) => e.stopPropagation()}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="24" height="24">
                <path
                    d="M14.5,14 C14.628,14 14.752,14.049 14.845,14.138 C14.944,14.232 15,14.363 15,14.5 L15,17.293 L20.293,12 L15,6.707 L15,9.5 C15,9.633 14.947,9.761 14.853,9.854 C14.759,9.947 14.632,10 14.5,10 C14.494,9.998 14.491,10 14.486,10 C13.667,10 7.407,10.222 4.606,16.837 C7.276,14.751 10.496,13.795 14.188,13.989 C14.324,13.996 14.426,14.001 14.476,14.001 C14.484,14 14.492,14 14.5,14 M3.5,19 C3.414,19 3.328,18.979 3.25,18.933 C3.052,18.819 2.957,18.585 3.019,18.365 C5.304,10.189 11.981,9.145 14,9.017 L14,5.5 C14,5.298 14.122,5.115 14.309,5.038 C14.496,4.963 14.71,5.004 14.854,5.146 L21.354,11.646 C21.549,11.842 21.549,12.158 21.354,12.354 L14.854,18.854 C14.71,18.997 14.495,19.038 14.309,18.962 C14.122,18.885 14,18.702 14,18.5 L14,14.981 C9.957,14.791 6.545,16.102 3.857,18.85 C3.761,18.948 3.631,19 3.5,19"
                    fillRule="evenodd"
                ></path>
            </svg>
        </span>
    );

    return (
        <motion.div
            className="car-img"
            variants={cardVariants}
            custom={scatter}
            onClick={handleClick}
            data-cursor="click"
        >
            <div className="car-img-bg">
                {/* Grayscale base layer */}
                <img
                    src={car.image}
                    alt={car.name || 'Car'}
                    className="car-img-bg-photo car-img-bg-gray"
                    loading="lazy"
                    decoding="async"
                    style={{
                        objectFit: 'cover',
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        inset: 0,
                        display: 'block',
                    }}
                />
                {/* Full-color overlay — fades in on hover (opacity only, no repaint) */}
                <img
                    src={car.image}
                    alt=""
                    aria-hidden="true"
                    className="car-img-bg-photo car-img-bg-color"
                    loading="lazy"
                    decoding="async"
                    style={{
                        objectFit: 'cover',
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        inset: 0,
                        display: 'block',
                    }}
                />
            </div>
            <div className="car-img-overlay">
                <span className="car-img-view-text">View Project</span>
            </div>
            <HeartButton stroke="white" />
            {shareIcon}
        </motion.div>
    );
}

export default CarCard;
