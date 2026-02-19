import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import './CloseButton.css';

function CloseButton() {
    const navigate = useNavigate();

    const handleClose = () => {
        navigate('/');
        // Wait for navigation to complete, then scroll to hero
        setTimeout(() => {
            const heroSection = document.getElementById('home');
            if (heroSection) {
                heroSection.scrollIntoView({ behavior: 'smooth' });
            }
        }, 100);
    };

    return (
        <button className="close-button" onClick={handleClose} aria-label="Return to home">
            <Home size={28} strokeWidth={2} />
        </button>
    );
}

export default CloseButton;
