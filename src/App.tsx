import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { LoginPage } from '@/pages/Login';
import { DashboardPage } from '@/pages/Dashboard';
import { ProductsPage } from '@/pages/Products';
import { BatchesPage } from '@/pages/Batches';
import { StoragesPage } from '@/pages/Storages';
import { SensorsPage } from '@/pages/Sensors';
import { MeasurementsPage } from '@/pages/Measurements';
import { UsersPage } from '@/pages/Users';
import { ProfilePage } from '@/pages/Profile';
import { UserRole } from '@/types';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="batches" element={<BatchesPage />} />
        <Route path="storages" element={<StoragesPage />} />
        <Route path="sensors" element={<SensorsPage />} />
        <Route path="measurements" element={<MeasurementsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route
          path="users"
          element={
            <ProtectedRoute roles={[UserRole.Admin]}>
              <UsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
