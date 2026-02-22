import { useEffect, useState } from 'react';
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
    const [hasMountedOnce, setHasMountedOnce] = useState(false);

    useEffect(() => {
        setHasMountedOnce(true);
    }, []);

    return (
        <MainLayout>
            <div className="page-transition-container">
                <AnimatePresence mode="wait">
                    <Routes location={location} key={location.pathname}>
                        <Route
                            path="/"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <HomePage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/login"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <AuthStatusPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/book"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <BookOnlinePage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/book/details"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <ServiceReadPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/session"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <SessionPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/payment"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <PaymentPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="/car/:carId"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
                                    <CarDetailPage />
                                </PageTransition>
                            }
                        />
                        <Route
                            path="*"
                            element={
                                <PageTransition skipInitial={!hasMountedOnce}>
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
