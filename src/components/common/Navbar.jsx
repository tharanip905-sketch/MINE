import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, Sparkles, RotateCcw } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import './Navbar.css';

export const UNIVERSE_NAV_ITEMS = [
  { id: 'welcome', label: 'Home' },
  { id: 'profile', label: 'Profile' },
  { id: 'story', label: 'Our Story' },
  { id: 'memories', label: 'Memories' },
  { id: 'letters', label: 'Letters' },
  { id: 'reasons', label: '100 Reasons' },
  { id: 'galaxy', label: 'My Universe' },
  { id: 'counter', label: 'Every Second' },
  { id: 'surprises', label: 'Surprises' },
  { id: 'forever', label: 'Forever' },
];

export default function Navbar({ activeSection, onSelectSection }) {
  const { session, logout } = useUniverse();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleNavClick = (sectionId) => {
    setMobileOpen(false);
    onSelectSection(sectionId);
    navigate(`/universe/${sectionId}`, { replace: true });
  };

  const handleLogout = async (clearAll) => {
    setShowLogoutConfirm(false);
    await logout(clearAll);
    navigate('/', { replace: true });
  };

  return (
    <>
      <nav className="universe-navbar" aria-label="Primary Universe Navigation">
        <div className="navbar-inner">
          <button
            type="button"
            className="navbar-brand"
            onClick={() => handleNavClick('welcome')}
          >
            <img
              src={session?.photo || '/images/profile-couple.jpg'}
              alt={`${session?.member1} and ${session?.member2}`}
              className="navbar-avatar"
            />
            <span className="navbar-names">
              {session?.member1} <span className="navbar-heart">♥</span> {session?.member2}
            </span>
          </button>

          <div className="navbar-links-desktop">
            {UNIVERSE_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`nav-pill ${activeSection === item.id ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="navbar-actions">
            <button
              type="button"
              className="btn-logout"
              onClick={() => setShowLogoutConfirm(true)}
              title="Leave or lock universe"
            >
              <LogOut size={16} />
              <span className="logout-text">Logout</span>
            </button>

            <button
              type="button"
              className="btn-mobile-menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="navbar-mobile-drawer">
            {UNIVERSE_NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`mobile-nav-link ${activeSection === item.id ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
              >
                <Sparkles size={14} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      {showLogoutConfirm && (
        <div
          className="logout-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div className="glass-card logout-modal" onClick={(e) => e.stopPropagation()}>
            <h3 id="logout-modal-title">Leave Our Little Universe?</h3>
            <p>
              Your memories, custom letters, and special dates stay saved privately on this device
              unless you choose to clear everything.
            </p>
            <div className="logout-modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleLogout(false)}
              >
                <LogOut size={16} />
                Logout (Keep Memories)
              </button>
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={() => handleLogout(true)}
              >
                <RotateCcw size={16} />
                Logout &amp; Clear Device Data
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setShowLogoutConfirm(false)}
              >
                Stay in Universe
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
