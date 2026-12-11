import { useState } from 'react';
import { ArrowDown, Edit3, Check, X, Sparkles } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import FloatingHearts from '../common/FloatingHearts';
import GlowingHeart from '../common/GlowingHeart';
import './WelcomeSection.css';

const DEFAULT_INTRO =
  'In a sky filled with billions of quiet stars, somehow our two orbits found each other. Welcome to our private galaxy—where every smile, inside joke, late-night wish, and golden memory lives forever.';

export default function WelcomeSection({ onBeginJourney }) {
  const { session } = useUniverse();
  const [introText, setIntroText] = useState(() =>
    loadFromStorage(STORAGE_KEYS.WELCOME_NOTE, DEFAULT_INTRO)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(introText);
  const [error, setError] = useState('');

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed.length < 10) {
      setError('Please write at least 10 characters for your welcome note.');
      return;
    }
    const res = saveToStorage(STORAGE_KEYS.WELCOME_NOTE, trimmed);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setIntroText(trimmed);
    setIsEditing(false);
    setError('');
  };

  return (
    <section id="welcome" className="universe-section welcome-section">
      <FloatingHearts count={16} />

      <div className="welcome-inner">
        <div className="welcome-portrait-cluster">
          <span className="orbit-ring ring-outer" aria-hidden="true" />
          <span className="orbit-ring ring-inner" aria-hidden="true" />
          <img
            src={session?.photo || '/images/profile-couple.jpg'}
            alt={`${session?.member1} and ${session?.member2}`}
            className="welcome-avatar"
          />
          <span className="welcome-heart-badge">
            <GlowingHeart size={36} />
          </span>
        </div>

        <span className="welcome-kicker">
          <Sparkles size={14} /> Welcome Home to Our Little Universe
        </span>

        <h1 className="welcome-names">
          <span>{session?.member1}</span>
          <span className="welcome-amp">&amp;</span>
          <span>{session?.member2}</span>
        </h1>

        {isEditing ? (
          <div className="glass-card welcome-edit-box">
            <textarea
              className="cosmic-textarea"
              rows={3}
              value={draft}
              maxLength={320}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="Edit welcome introduction"
            />
            {error && <p className="field-error">{error}</p>}
            <div className="welcome-edit-actions">
              <button type="button" className="btn btn-primary" onClick={handleSave}>
                <Check size={16} /> Save Note
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDraft(introText);
                  setError('');
                  setIsEditing(false);
                }}
              >
                <X size={16} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="welcome-intro-wrap">
            <p className="welcome-intro">{introText}</p>
            <button
              type="button"
              className="btn-inline-edit"
              onClick={() => {
                setDraft(introText);
                setIsEditing(true);
              }}
            >
              <Edit3 size={14} /> Personalize intro
            </button>
          </div>
        )}

        <div className="welcome-cta-row">
          <button type="button" className="btn btn-primary" onClick={onBeginJourney}>
            Explore Our Story <ArrowDown size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}
