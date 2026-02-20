import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar/Navbar';
import Footer from '../components/Footer/Footer';

function MainLayout({ children }) {
  const location = useLocation();
  const hideNavbarRoutes = ['/book', '/book/details', '/session', '/payment', '/login'];
  const isCarDetailPage = location.pathname.startsWith('/car/');
  const shouldHideNavbar = isCarDetailPage || hideNavbarRoutes.includes(location.pathname);

  return (
    <div className="site-wrapper">
      {!shouldHideNavbar && <Navbar />}
      {children}
      {!shouldHideNavbar && <Footer />}
    </div>
  );
}

export default MainLayout;
