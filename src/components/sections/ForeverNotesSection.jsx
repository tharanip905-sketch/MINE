import { useState } from 'react';
import { ArrowUp, Edit3, Check, X } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import SectionHeader from '../common/SectionHeader';
import GlowingHeart from '../common/GlowingHeart';
import './ForeverNotesSection.css';

const DEFAULT_FOREVER_NOTE = `Thank you for being my safest place, my brightest adventure, and the gentlest chapter of my life.

If the stars ever dim or the seasons ever grow loud, come back to this little universe and remember: you are deeply loved, endlessly appreciated, and forever chosen—today, tomorrow, and through every constellation yet to come.`;

export default function ForeverNotesSection({ onBackToTop }) {
  const { session } = useUniverse();
  const [note, setNote] = useState(() =>
    loadFromStorage(STORAGE_KEYS.FOREVER_NOTE, DEFAULT_FOREVER_NOTE)
  );
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(note);
  const [error, setError] = useState('');

  const handleSave = () => {
    const trimmed = draft.trim();
    if (trimmed.length < 15) {
      setError('Please write at least 15 characters for your forever note.');
      return;
    }
    const res = saveToStorage(STORAGE_KEYS.FOREVER_NOTE, trimmed);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setNote(trimmed);
    setIsEditing(false);
    setError('');
  };

  return (
    <section id="forever" className="universe-section forever-section">
      <SectionHeader
        eyebrow="Chapter X · Always & Forever"
        title="Forever Notes"
        subtitle="A final handwritten promise tucked into the heart of our galaxy."
      />

      <div className="forever-letter-card">
        <div className="forever-heart-center">
          <GlowingHeart size={64} />
        </div>

        <h3 className="forever-salutation">
          Dearest {session?.member1} &amp; {session?.member2},
        </h3>

        {isEditing ? (
          <div className="forever-edit-wrap">
            <textarea
              rows={6}
              className="letter-textarea"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            {error && <p className="field-error" style={{ color: '#ffb3c6' }}>{error}</p>}
            <div className="forever-edit-actions">
              <button type="button" className="btn btn-primary" onClick={handleSave}>
                <Check size={16} /> Save Forever Note
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDraft(note);
                  setIsEditing(false);
                  setError('');
                }}
              >
                <X size={16} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="forever-body">
              {note.split('\n\n').map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            <div className="forever-footer-row">
              <p className="forever-signature">
                Always &amp; Forever, Across Every Star
              </p>
              <button
                type="button"
                className="btn-inline-edit"
                onClick={() => {
                  setDraft(note);
                  setIsEditing(true);
                }}
              >
                <Edit3 size={14} /> Edit Forever Note
              </button>
            </div>
          </>
        )}
      </div>

      <div className="closing-constellation-footer">
        <p className="closing-tagline">Two Souls. One Little Universe.</p>
        <button type="button" className="btn btn-ghost" onClick={onBackToTop}>
          <ArrowUp size={16} /> Back to the Top of Our Universe
        </button>
      </div>
    </section>
  );
}
