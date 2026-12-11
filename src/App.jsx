import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { UniverseProvider } from './context/UniverseContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import GalaxyLoginPage from './components/login/GalaxyLoginPage';
import UniversePage from './pages/UniversePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <UniverseProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<GalaxyLoginPage />} />
          <Route
            path="/universe"
            element={
              <ProtectedRoute>
                <UniversePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/universe/:section"
            element={
              <ProtectedRoute>
                <UniversePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UniversePage initialSection="profile" />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </UniverseProvider>
  );
}
