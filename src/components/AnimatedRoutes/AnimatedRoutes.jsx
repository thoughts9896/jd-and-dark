import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import MainLayout from '../../layouts/MainLayout';
import PageTransition from '../PageTransition/PageTransition.jsx';

import HomePage from '../../pages/HomePage/HomePage';
import CarDetailPage from '../../pages/CarDetailPage/CarDetailPage';
import BookOnlinePage from '../../pages/BookOnlinePage/BookOnlinePage';
import ServiceReadPage from '../../pages/ServiceReadPage/ServiceReadPage';
import SessionPage from '../../pages/SessionPage/SessionPage';
import PaymentPage from '../../pages/PaymentPage/PaymentPage';
import AuthStatusPage from '../../pages/AuthStatusPage/AuthStatusPage';
import NotFoundPage from '../../pages/NotFoundPage/NotFoundPage';

const AnimatedRoutes = () => {
    const location = useLocation();

    return (
        <MainLayout>
            <div className="page-transition-container">
                <AnimatePresence initial={false}>
                    <Routes location={location} key={location.pathname}>
                        <Route
                            path="/"
                            element={
                                <PageTransition>
                                    <HomePage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/login"
                            element={
                                <PageTransition>
                                    <AuthStatusPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/book"
                            element={
                                <PageTransition>
                                    <BookOnlinePage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/book/details"
                            element={
                                <PageTransition>
                                    <ServiceReadPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/session"
                            element={
                                <PageTransition>
                                    <SessionPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/payment"
                            element={
                                <PageTransition>
                                    <PaymentPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/car/:carId"
                            element={
                                <PageTransition>
                                    <CarDetailPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="*"
                            element={
                                <PageTransition>
                                    <NotFoundPage />
                                </PageTransition>
                            }
                        />
                    </Routes>
                </AnimatePresence>
            </div>
        </MainLayout>
    );
};

export default AnimatedRoutes;
