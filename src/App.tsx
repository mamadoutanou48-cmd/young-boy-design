import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminKitchenPage } from './pages/AdminKitchenPage';
import { AdminMenuPage } from './pages/AdminMenuPage';
import { AdminQrPage } from './pages/AdminQrPage';
import { AdminStatsPage } from './pages/AdminStatsPage';
import { ClientMenuPage } from './pages/ClientMenuPage';
import { HomePage } from './pages/HomePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/r/:restaurant/t/:table" element={<ClientMenuPage />} />
        <Route path="/admin" element={<AdminKitchenPage />} />
        <Route path="/admin/menu" element={<AdminMenuPage />} />
        <Route path="/admin/qr" element={<AdminQrPage />} />
        <Route path="/admin/statistiques" element={<AdminStatsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
