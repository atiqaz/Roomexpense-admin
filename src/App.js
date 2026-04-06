import './assets/css/App.css';
import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ChakraProvider } from '@chakra-ui/react';
import AuthLayout from './layouts/auth';
import AdminLayout from './layouts/admin';
import RTLLayout from './layouts/rtl';
import initialTheme from './theme/theme';
import useAuthStore from './store/authStore';
import useUsersService from './apis/usersService';

const AuthGuard = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to='/admin/activity' replace /> : children;
};

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { getUsers } = useUsersService();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    getUsers().catch((error) => {
      console.error('getUsers failed:', error.response?.data || error.message);
    });
  }, [ isAuthenticated]);

  return isAuthenticated ? children : <Navigate to='/auth/sign-in' replace />;
};

export default function Main() {
  const [currentTheme, setCurrentTheme] = useState(initialTheme);

  return (
    <ChakraProvider theme={currentTheme}>
      <Routes>
        <Route
          path='auth/*'
          element={
            <AuthGuard>
              <AuthLayout />
            </AuthGuard>
          }
        />
        <Route
          path='admin/*'
          element={
            <ProtectedRoute>
              <AdminLayout theme={currentTheme} setTheme={setCurrentTheme} />
            </ProtectedRoute>
          }
        />
        <Route
          path='rtl/*'
          element={
            <ProtectedRoute>
              <RTLLayout theme={currentTheme} setTheme={setCurrentTheme} />
            </ProtectedRoute>
          }
        />
        <Route path='/' element={<Navigate to='/admin/activity' replace />} />
      </Routes>
    </ChakraProvider>
  );
}
