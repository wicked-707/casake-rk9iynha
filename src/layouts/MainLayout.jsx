import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from '../components/navbar/Navbar';
import Footer from '../components/footer/Footer';

export default function MainLayout() {
  const { pathname } = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FEFCF7]">
      <Navbar />

      {/* Main content — offset by navbar height */}
      <main className="flex-1 pt-16">
        <Outlet />
      </main>

      <Footer />

      {/* Toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: '"DM Sans", system-ui, sans-serif',
            fontSize: '14px',
            borderRadius: '12px',
            border: '1px solid #e2d9c8',
            background: '#fff',
            color: '#1a1a18',
            boxShadow: '0 4px 16px rgba(27,67,50,0.12)',
          },
          success: {
            iconTheme: { primary: '#1B4332', secondary: '#F5EDD8' },
          },
          error: {
            iconTheme: { primary: '#C1440E', secondary: '#FDF0EB' },
          },
        }}
      />
    </div>
  );
}
