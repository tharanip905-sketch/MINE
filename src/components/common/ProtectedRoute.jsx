import { Navigate, useLocation } from 'react-router-dom';
import { useUniverse } from '../../context/UniverseContext';
import GalaxyBackground from './GalaxyBackground';
import GlowingHeart from './GlowingHeart';

/**
 * Route guard backed by server-verified HttpOnly session cookies.
 * Blocks unauthorized access to all private routes.
 */
export default function ProtectedRoute({ children }) {
  const { isAuthenticated, authChecking } = useUniverse();
  const location = useLocation();

  if (authChecking) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          position: 'relative',
        }}
      >
        <GalaxyBackground />
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <GlowingHeart size={52} />
          <p style={{ marginTop: 14, color: '#e9d8ff' }}>Verifying your universe session…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }

  return children;
}
