import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import car1 from '../../assets/images/car1.webp';
import './AuthStatusPage.css';

const AuthStatusPage = () => {
    const navigate = useNavigate();

    return (
        <div className="auth-status-container">
            <div
                className="auth-bg-overlay"
                style={{ backgroundImage: `url(${car1})` }}
            />

            <motion.div
                className="auth-content"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
            >
                <div className="auth-header">
                    <span className="est-text">EST. MCMLXII • PRECISION RESTORATION</span>
                </div>

                <h1 className="auth-title">WEBSITE IS IN PRODUCTION</h1>

                <p className="auth-subtext">
                    Authentication is currently disabled during the production phase.
                    <br />
                    We are fine-tuning the experience.
                </p>

                <div className="auth-footer">
                    <motion.button
                        className="back-btn"
                        onClick={() => navigate('/')}
                        whileHover={{ scale: 1.05, backgroundColor: "rgba(212, 175, 55, 0.1)" }}
                        whileTap={{ scale: 0.95 }}
                    >
                        BACK TO HOME
                    </motion.button>
                </div>

                <div className="craft-text">Excellence in Craftsmanship</div>
            </motion.div>
        </div>
    );
};

export default AuthStatusPage;
