import { useEffect } from 'react';
import { Sparkles } from 'lucide-react';
import GlowingHeart from '../common/GlowingHeart';
import FloatingHearts from '../common/FloatingHearts';
import './UnlockOverlay.css';

export default function UnlockOverlay({ member1 = 'Thara', member2 = 'Thiru', onEnter }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onEnter();
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [onEnter]);

  return (
    <div
      className="unlock-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="unlock-welcome-title"
    >
      <FloatingHearts count={24} />

      <div className="unlock-burst-ring" aria-hidden="true" />
      <div className="unlock-burst-ring delay-1" aria-hidden="true" />

      <div className="glass-card unlock-content-card">
        <div className="unlock-sparkles-top" aria-hidden="true">
          <span>✦</span>
          <span>✦</span>
          <span>✦</span>
        </div>

        <div className="unlock-heart-center">
          <GlowingHeart size={74} />
        </div>

        <h2 id="unlock-welcome-title" className="unlock-welcome-heading">
          Welcome to our little universe, {member1} &amp; {member2}! 🥹❤️
        </h2>

        <p className="unlock-welcome-message">Opening our private cosmos of memories…</p>

        <button type="button" className="btn btn-primary unlock-enter-btn" onClick={onEnter}>
          <Sparkles size={18} />
          Enter Our Universe
        </button>
      </div>
    </div>
  );
}
