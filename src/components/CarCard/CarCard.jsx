import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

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
        </motion.div>
    );
}

export default CarCard;
