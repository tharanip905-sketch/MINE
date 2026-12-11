import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, RotateCcw, ShieldAlert, Lock, Eye, EyeOff } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import GalaxyBackground from '../common/GalaxyBackground';
import FloatingHearts from '../common/FloatingHearts';
import GlowingHeart from '../common/GlowingHeart';
import UnlockOverlay from './UnlockOverlay';
import './GalaxyLoginPage.css';

function CuteAnimeCoupleIllustration() {
  return (
    <div className="login-anime-couple" aria-hidden="true">
      <svg viewBox="0 0 260 135" className="login-couple-svg">
        <defs>
          <radialGradient id="coupleAura" cx="50%" cy="55%" r="50%">
            <stop offset="0%" stopColor="rgba(242, 167, 213, 0.35)" />
            <stop offset="100%" stopColor="rgba(185, 154, 255, 0)" />
          </radialGradient>
        </defs>
        <ellipse cx="130" cy="74" rx="112" ry="54" fill="url(#coupleAura)" />

        {/* Anime Boy (Left) */}
        <g transform="translate(30, 8)">
          <ellipse cx="52" cy="44" rx="31" ry="27" fill="#231538" />
          <rect x="42" y="70" width="20" height="12" rx="5" fill="#ffd9c4" />
          <path
            d="M22 122 C24 92 34 80 52 80 C70 80 80 92 82 122 Z"
            fill="#5b3ea8"
            stroke="#b99aff"
            strokeWidth="2"
          />
          <circle cx="52" cy="50" r="24" fill="#ffe2cf" />
          <path
            d="M27 46 C30 24 46 18 58 21 C72 21 79 34 77 46 C71 37 64 35 58 40 C51 33 40 35 27 46 Z"
            fill="#231538"
          />
          <ellipse cx="42" cy="51" rx="3.8" ry="4.6" fill="#241338" />
          <ellipse cx="62" cy="51" rx="3.8" ry="4.6" fill="#241338" />
          <circle cx="40.8" cy="49.2" r="1.4" fill="#ffffff" />
          <circle cx="60.8" cy="49.2" r="1.4" fill="#ffffff" />
          <ellipse cx="36" cy="58" rx="4.8" ry="2.6" fill="#ff8fab" opacity="0.55" />
          <ellipse cx="68" cy="58" rx="4.8" ry="2.6" fill="#ff8fab" opacity="0.55" />
          <path d="M46 61 Q52 66 58 61" fill="none" stroke="#9d4d6b" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Center mini heart spark */}
        <path
          d="M130 66 C130 66 118 57 118 49 C118 44 122 41 126 41 C128.5 41 130 43 130 44.5 C130 43 131.5 41 134 41 C138 41 142 44 142 49 C142 57 130 66 130 66 Z"
          fill="#f2a7d5"
        />

        {/* Anime Girl (Right) */}
        <g transform="translate(126, 8)">
          <path
            d="M22 48 C18 80 20 106 29 116 L75 116 C84 106 86 80 82 48 C80 22 66 16 52 16 C38 16 24 22 22 48 Z"
            fill="#24143a"
          />
          <path d="M68 25 L82 18 L80 31 Z" fill="#f2a7d5" />
          <path d="M68 25 L77 36 L65 32 Z" fill="#f2a7d5" />
          <circle cx="70" cy="27" r="3" fill="#ffd6eb" />
          <rect x="42" y="70" width="20" height="12" rx="5" fill="#ffd9c4" />
          <path
            d="M23 122 C25 90 34 80 52 80 C70 80 79 90 81 122 Z"
            fill="#d66ba8"
            stroke="#f2a7d5"
            strokeWidth="2"
          />
          <circle cx="52" cy="50" r="23.5" fill="#ffe4d3" />
          <path
            d="M28 45 C33 27 47 21 59 24 C70 27 76 36 76 45 C68 37 59 36 52 41 C43 36 35 38 28 45 Z"
            fill="#24143a"
          />
          <ellipse cx="42" cy="51" rx="3.8" ry="4.6" fill="#241338" />
          <ellipse cx="62" cy="51" rx="3.8" ry="4.6" fill="#241338" />
          <circle cx="40.8" cy="49.2" r="1.4" fill="#ffffff" />
          <circle cx="60.8" cy="49.2" r="1.4" fill="#ffffff" />
          <ellipse cx="35" cy="58" rx="4.8" ry="2.6" fill="#ff7eb6" opacity="0.58" />
          <ellipse cx="69" cy="58" rx="4.8" ry="2.6" fill="#ff7eb6" opacity="0.58" />
          <path d="M46 61 Q52 66 58 61" fill="none" stroke="#a64468" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

export default function GalaxyLoginPage() {
  const {
    isAuthenticated,
    authChecking,
    backendAvailable,
    backendConfigured,
    missingEnvVars,
    pendingSession,
    loginWithNames,
    confirmEnterUniverse,
  } = useUniverse();
  const navigate = useNavigate();
  const firstInputRef = useRef(null);

  const [firstName, setFirstName] = useState('');
  const [firstPassword, setFirstPassword] = useState('');
  const [secondName, setSecondName] = useState('');
  const [secondPassword, setSecondPassword] = useState('');
  const [showPass1, setShowPass1] = useState(false);
  const [showPass2, setShowPass2] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorAnimKey, setErrorAnimKey] = useState(0);

  useEffect(() => {
    if (!authChecking && isAuthenticated && !pendingSession) {
      navigate('/universe', { replace: true });
    }
  }, [authChecking, isAuthenticated, pendingSession, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedFirst = firstName.trim();
    const trimmedSecond = secondName.trim();

    if (!trimmedFirst || !trimmedSecond || !firstPassword || !secondPassword) {
      setErrorMsg(
        'Oops! Rendu peru-um rendu private passwords-um enter pannunga! 💜'
      );
      setErrorAnimKey((k) => k + 1);
      return;
    }

    setSubmitting(true);
    const result = await loginWithNames({
      firstName: trimmedFirst,
      firstPassword,
      secondName: trimmedSecond,
      secondPassword,
    });
    setSubmitting(false);

    if (!result.ok) {
      setErrorMsg(
        result.message ||
          'Oops! Name alladhu password thappa irukku… Indha little universe namma rendu perukkaga mattum dhaan! 💜'
      );
      setErrorAnimKey((k) => k + 1);
    }
  };

  const handleTryAgain = () => {
    setErrorMsg('');
    setFirstPassword('');
    setSecondPassword('');
    firstInputRef.current?.focus();
  };

  const handleEnterUniverse = () => {
    confirmEnterUniverse();
    navigate('/universe', { replace: true });
  };

  const isSuccessOpen = Boolean(pendingSession);

  return (
    <div className="login-page-root">
      <GalaxyBackground warpMode={isSuccessOpen} brightMode={isSuccessOpen} />
      <FloatingHearts count={14} />

      {!isSuccessOpen && (
        <main className="login-container">
          <div className="login-hero">
            <div className="login-heart-stage">
              <GlowingHeart size={58} />
            </div>

            <CuteAnimeCoupleIllustration />

            <h1 className="login-title">Welcome to Our Little Universe 🌙</h1>
            <p className="login-subtitle">
              Indha chinna universe namma rendu perukkum mattum dhaan! ❤️
            </p>
          </div>

          {!authChecking && !backendAvailable && (
            <div className="glass-card demo-warning-banner" role="status">
              <ShieldAlert size={18} />
              <div>
                <strong>Demo Notice (No Backend Detected):</strong> The authentication server is not
                reachable. Start the backend (<code>npm run dev:server</code>) and frontend (
                <code>npm run dev:client</code>), or run <code>npm run dev</code>.
              </div>
            </div>
          )}

          {!authChecking && backendAvailable && !backendConfigured && (
            <div className="glass-card demo-warning-banner" role="status">
              <ShieldAlert size={18} />
              <div>
                <strong>Password &amp; Environment Setup Required:</strong> Run{' '}
                <code>npm run setup-passwords</code> locally to configure your private password
                hashes, and ensure these variables are set in Vercel:{' '}
                <code>
                  {(missingEnvVars.length > 0
                    ? missingEnvVars
                    : [
                        'ALLOWED_FIRST_NAME',
                        'ALLOWED_SECOND_NAME',
                        'MEMBER1_PASSWORD_HASH',
                        'MEMBER2_PASSWORD_HASH',
                        'SESSION_SECRET',
                      ]
                  ).join(', ')}
                </code>
                .
              </div>
            </div>
          )}

          <form className="glass-card login-card" onSubmit={handleSubmit} noValidate>
            <div className="login-members-columns">
              {/* Member 1 Box */}
              <div className="member-auth-box">
                <span className="member-box-badge">Member 1</span>

                <div className="login-field-group">
                  <label htmlFor="first-person-input" className="login-label">
                    First Person – Thara
                  </label>
                  <input
                    ref={firstInputRef}
                    id="first-person-input"
                    type="text"
                    className={`cosmic-input ${errorMsg ? 'has-error' : ''}`}
                    placeholder="Enter first name…"
                    value={firstName}
                    autoComplete="username"
                    maxLength={40}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    required
                  />
                </div>

                <div className="login-field-group">
                  <label htmlFor="first-password-input" className="login-label">
                    Private Password (Thara)
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="first-password-input"
                      type={showPass1 ? 'text' : 'password'}
                      className={`cosmic-input password-field ${errorMsg ? 'has-error' : ''}`}
                      placeholder="Enter Thara's password…"
                      value={firstPassword}
                      autoComplete="current-password"
                      maxLength={128}
                      onChange={(e) => {
                        setFirstPassword(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPass1((v) => !v)}
                      aria-label={showPass1 ? 'Hide Thara password' : 'Show Thara password'}
                    >
                      {showPass1 ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Member 2 Box */}
              <div className="member-auth-box">
                <span className="member-box-badge">Member 2</span>

                <div className="login-field-group">
                  <label htmlFor="second-person-input" className="login-label">
                    Second Person – Thiru
                  </label>
                  <input
                    id="second-person-input"
                    type="text"
                    className={`cosmic-input ${errorMsg ? 'has-error' : ''}`}
                    placeholder="Enter second name…"
                    value={secondName}
                    autoComplete="username"
                    maxLength={40}
                    onChange={(e) => {
                      setSecondName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    required
                  />
                </div>

                <div className="login-field-group">
                  <label htmlFor="second-password-input" className="login-label">
                    Private Password (Thiru)
                  </label>
                  <div className="password-input-wrap">
                    <input
                      id="second-password-input"
                      type={showPass2 ? 'text' : 'password'}
                      className={`cosmic-input password-field ${errorMsg ? 'has-error' : ''}`}
                      placeholder="Enter Thiru's password…"
                      value={secondPassword}
                      autoComplete="current-password"
                      maxLength={128}
                      onChange={(e) => {
                        setSecondPassword(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPass2((v) => !v)}
                      aria-label={showPass2 ? 'Hide Thiru password' : 'Show Thiru password'}
                    >
                      {showPass2 ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {errorMsg && (
              <div key={errorAnimKey} className="login-error-card" role="alert">
                <p className="login-error-text">{errorMsg}</p>
                <button
                  type="button"
                  className="btn btn-ghost login-try-again-btn"
                  onClick={handleTryAgain}
                >
                  <RotateCcw size={15} /> Try Again
                </button>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary enter-universe-btn"
              disabled={submitting || authChecking}
            >
              <Sparkles size={18} />
              {submitting ? 'Verifying Stars…' : 'Unlock Our Universe 💜'}
            </button>

            <p className="login-bottom-quote">
              Two names. One little universe. Countless memories.
            </p>

            <p className="privacy-disclaimer">
              <Lock size={13} />
              <span>
                Passwords are verified via salted scrypt hashes on the backend and protected with
                HttpOnly session cookies.
              </span>
            </p>
          </form>
        </main>
      )}

      {isSuccessOpen && (
        <UnlockOverlay
          member1={pendingSession.member1}
          member2={pendingSession.member2}
          onEnter={handleEnterUniverse}
        />
      )}
    </div>
  );
}
