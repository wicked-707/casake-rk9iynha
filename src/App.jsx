import { AuthProvider } from '@/context/AuthContext';
import { PropertyProvider } from '@/context/PropertyContext';
import AppRouter from '@/routes';
import '@/styles/global.css';

export default function App() {
  return (
    <AuthProvider>
      <PropertyProvider>
        <AppRouter />
      </PropertyProvider>
    </AuthProvider>
  );
}
