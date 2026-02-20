import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';
import './CloseButton.css';

function CloseButton() {
    const navigate = useNavigate();

    const handleClose = () => {
        navigate('/');
    };

    return (
        <button className="close-button" onClick={handleClose} aria-label="Return to home">
            <Home size={28} strokeWidth={2} />
        </button>
    );
}

export default CloseButton;
