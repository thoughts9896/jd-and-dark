import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import './BackButton.css';

function BackButton() {
    const navigate = useNavigate();

    return (
        <button className="back-button" onClick={() => navigate(-1)} aria-label="Go back">
            <ArrowLeft size={28} strokeWidth={2} />
        </button>
    );
}

export default BackButton;
