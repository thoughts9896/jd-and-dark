import { Link } from 'react-router-dom';
import './NotFoundPage.css';

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <Link to="/" className="back-home-btn">Back to Home</Link>
    </div>
  );
}

export default NotFoundPage;
