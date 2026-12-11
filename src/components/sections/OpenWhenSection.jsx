import { useState, useEffect } from 'react';
import { MailOpen, Heart, Edit3, Check, X, RotateCcw, FastForward } from 'lucide-react';
import { DEFAULT_LETTERS } from '../../data/defaultLetters';
import { useUniverse } from '../../context/UniverseContext';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import SectionHeader from '../common/SectionHeader';
import FloatingHearts from '../common/FloatingHearts';
import AnimeCoupleScene from './AnimeCoupleScene';
import './OpenWhenSection.css';

function loadLettersWithMetadata() {
  const saved = loadFromStorage(STORAGE_KEYS.LETTERS, null);
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_LETTERS;
  return DEFAULT_LETTERS.map((def) => {
    const match = saved.find((s) => s.id === def.id);
    if (!match) return def;
    return {
      ...def,
      body: match.body || def.body,
    };
  });
}

export default function OpenWhenSection() {
  const { session } = useUniverse();
  const [letters, setLetters] = useState(loadLettersWithMetadata);
  const [activeId, setActiveId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftBody, setDraftBody] = useState('');
  const [error, setError] = useState('');

  // Typewriter & post-letter animation states
  const [typedCount, setTypedCount] = useState(0);
  const [typingCycle, setTypingCycle] = useState(0);
  const [replayCount, setReplayCount] = useState(0);

  const activeLetter = letters.find((l) => l.id === activeId) || null;
  const fullBody = activeLetter?.body || '';
  const isTypingComplete = Boolean(activeLetter) && typedCount >= fullBody.length;
  const visibleBody = fullBody.slice(0, typedCount);

  useEffect(() => {
    if (!activeId || isEditing || !fullBody) return undefined;
    if (typedCount >= fullBody.length) return undefined;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => Math.min(fullBody.length, prev + 2));
    }, 20);

    return () => window.clearTimeout(timer);
  }, [activeId, isEditing, typedCount, fullBody, typingCycle]);

  const openEnvelope = (letter) => {
    setActiveId(letter.id);
    setDraftBody(letter.body);
    setIsEditing(false);
    setError('');
    setTypedCount(0);
    setTypingCycle((c) => c + 1);
    setReplayCount(0);
  };

  const handleReadAgain = () => {
    setTypedCount(0);
    setTypingCycle((c) => c + 1);
    setReplayCount(0);
  };

  const handleSkipTyping = () => {
    setTypedCount(fullBody.length);
  };

  const handleSaveEdit = () => {
    const trimmed = draftBody.trim();
    if (trimmed.length < 15) {
      setError('Please write at least 15 characters for this letter.');
      return;
    }
    const next = letters.map((l) => (l.id === activeId ? { ...l, body: trimmed } : l));
    const res = saveToStorage(STORAGE_KEYS.LETTERS, next);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setLetters(next);
    setIsEditing(false);
    setError('');
    setTypedCount(trimmed.length);
  };

  return (
    <section id="letters" className="universe-section open-when-section">
      <FloatingHearts count={10} />

      <SectionHeader
        eyebrow="Chapter IV · Starlight Letters"
        title="Open When Letters 💌"
        subtitle="Anju special envelopes—unakku eppo enna venumo, appo open panni paaru."
      />

      <div className="envelopes-grid">
        {letters.map((letter) => {
          const isOpen = activeId === letter.id;
          return (
            <button
              key={letter.id}
              type="button"
              className={`envelope-card ${isOpen ? 'is-open' : ''}`}
              onClick={() => openEnvelope(letter)}
            >
              <span className="envelope-flap" aria-hidden="true" />
              <span
                className="wax-seal"
                style={{ '--seal-color': letter.sealColor }}
                aria-hidden="true"
              >
                <Heart size={16} fill="currentColor" />
              </span>

              <div className="envelope-body-front">
                <span className="envelope-tag">{letter.tag}</span>
                <h3 className="envelope-prompt">{letter.prompt}</h3>
                <span className="envelope-cta">
                  <MailOpen size={14} /> {isOpen ? 'Ippo Padikkuren' : 'Open Panni Paaru'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {activeLetter && (
        <div
          className="letter-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="active-letter-title"
          onClick={() => setActiveId(null)}
        >
          <article className="letter-paper" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="letter-close-btn"
              onClick={() => setActiveId(null)}
              aria-label="Close letter"
            >
              <X size={20} />
            </button>

            <div className="letter-paper-header">
              <span
                className="letter-mini-seal"
                style={{ backgroundColor: activeLetter.sealColor }}
                aria-hidden="true"
              >
                ♥
              </span>
              <span className="letter-envelope-label">{activeLetter.prompt}</span>
            </div>

            <h3 id="active-letter-title" className="letter-greeting">
              {activeLetter.greeting}
            </h3>

            {isEditing ? (
              <div className="letter-edit-area">
                <textarea
                  rows={8}
                  className="letter-textarea"
                  value={draftBody}
                  onChange={(e) => setDraftBody(e.target.value)}
                />
                {error && (
                  <p className="field-error" style={{ color: '#b5174b' }}>
                    {error}
                  </p>
                )}
                <div className="letter-edit-btns">
                  <button type="button" className="btn btn-primary" onClick={handleSaveEdit}>
                    <Check size={16} /> Letter Save Pannu
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    style={{ color: '#391b6b', borderColor: '#b99aff' }}
                    onClick={() => {
                      setIsEditing(false);
                      setDraftBody(activeLetter.body);
                      setError('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="letter-handwriting-body">
                  {visibleBody.split('\n\n').map((para, i, arr) => (
                    <p key={i}>
                      {para}
                      {!isTypingComplete && i === arr.length - 1 && (
                        <span className="typewriter-caret" aria-hidden="true">
                          |
                        </span>
                      )}
                    </p>
                  ))}
                </div>

                {!isTypingComplete && (
                  <div className="letter-typing-controls">
                    <button
                      type="button"
                      className="letter-edit-trigger"
                      onClick={handleSkipTyping}
                    >
                      <FastForward size={14} /> Full Letter Kaatu
                    </button>
                  </div>
                )}

                {isTypingComplete && activeLetter.animationType && (
                  <AnimeCoupleScene
                    variant={activeLetter.animationType}
                    replayCount={replayCount}
                    onReplay={() => setReplayCount((r) => r + 1)}
                  />
                )}

                {isTypingComplete && (
                  <div className="letter-signature-row">
                    <div>
                      <p className="letter-closing">{activeLetter.closing}</p>
                      <p className="letter-signer">
                        {session?.member1} ♥ {session?.member2}
                      </p>
                    </div>

                    <div className="letter-footer-actions">
                      <button
                        type="button"
                        className="letter-edit-trigger"
                        onClick={handleReadAgain}
                      >
                        <RotateCcw size={14} /> Thirumba Padi
                      </button>
                      <button
                        type="button"
                        className="letter-edit-trigger"
                        onClick={() => {
                          setDraftBody(activeLetter.body);
                          setIsEditing(true);
                        }}
                      >
                        <Edit3 size={14} /> Letter Edit Pannu
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
