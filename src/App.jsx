import { Suspense, lazy } from 'react';
import { Route, Routes, useLocation, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { PageLoader } from './components/ui';
import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import ProviderProfile from './pages/ProviderProfile';
import { Login, Register } from './pages/Auth';
import Book from './pages/Book';
import MyBookings from './pages/MyBookings';
import Profile from './pages/Profile';

const ProviderDashboard = lazy(() => import('./pages/provider/ProviderDashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

const NotFound = () => (
  <div className="wrap grid min-h-[60vh] place-items-center text-center">
    <div>
      <p className="font-display text-8xl font-extrabold text-gradient animate-float">404</p>
      <h1 className="mt-2 text-2xl font-extrabold">This page has moved or never existed</h1>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  </div>
);

export default function App() {
  const { pathname } = useLocation();
  const dash = pathname.startsWith('/admin') || pathname.startsWith('/provider');
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main key={pathname} className="page-in flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/providers/:id" element={<ProviderProfile />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/book/:serviceId" element={<ProtectedRoute roles={['customer']}><Book /></ProtectedRoute>} />
            <Route path="/bookings" element={<ProtectedRoute roles={['customer']}><MyBookings /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/provider" element={<ProtectedRoute roles={['provider']}><ProviderDashboard /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!dash && <Footer />}
    </div>
  );
}
