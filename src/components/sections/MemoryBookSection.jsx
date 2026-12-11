import { useState, useRef, useEffect, useMemo } from 'react';
import {
  Camera,
  Plus,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ImageOff,
  RotateCcw,
} from 'lucide-react';
import { DEFAULT_MEMORIES } from '../../data/defaultMemories';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import { processImageUpload } from '../../utils/imageUtils';
import { IS_CROSS_ORIGIN_API } from '../../utils/api';
import SectionHeader from '../common/SectionHeader';
import './MemoryBookSection.css';

function loadInitialMemories() {
  const saved = loadFromStorage(STORAGE_KEYS.MEMORIES, null);
  if (!Array.isArray(saved) || saved.length === 0) {
    return DEFAULT_MEMORIES;
  }
  // Automatically migrate away legacy SVG sample cards from v1 while preserving user uploads
  const hasLegacySamples = saved.some((m) => m.isSample === true);
  if (hasLegacySamples) {
    const userUploads = saved.filter((m) => !m.isSample && !m.isDefaultMemory);
    const merged = [...userUploads, ...DEFAULT_MEMORIES];
    saveToStorage(STORAGE_KEYS.MEMORIES, merged);
    return merged;
  }
  return saved;
}

export default function MemoryBookSection() {
  const [memories, setMemories] = useState(loadInitialMemories);
  const [showUpload, setShowUpload] = useState(false);
  const [previewImg, setPreviewImg] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(null);
  const fileRef = useRef(null);

  const floatingStars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 13 + 4) % 96}%`,
        top: `${(idx * 19 + 6) % 92}%`,
        delay: `${(idx * 0.45) % 4.5}s`,
        duration: `${3.2 + (idx % 4) * 0.9}s`,
        size: 10 + (idx % 3) * 5,
      })),
    []
  );

  const persist = (next) => {
    const res = saveToStorage(STORAGE_KEYS.MEMORIES, next);
    if (!res.ok) {
      setError(res.error);
      return false;
    }
    setMemories(next);
    return true;
  };

  useEffect(() => {
    if (viewerIndex === null || memories.length === 0) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewerIndex(null);
      if (e.key === 'ArrowRight') {
        setViewerIndex((prev) => (prev + 1) % memories.length);
      }
      if (e.key === 'ArrowLeft') {
        setViewerIndex((prev) => (prev - 1 + memories.length) % memories.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewerIndex, memories.length]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setIsProcessing(true);
    try {
      const compressed = await processImageUpload(file, { maxDimension: 900, quality: 0.8 });
      setPreviewImg(compressed);
    } catch (err) {
      setError(err.message || 'Could not process image.');
    } finally {
      setIsProcessing(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleAddMemory = (e) => {
    e.preventDefault();
    if (!previewImg) {
      setError('Please choose a photograph first.');
      return;
    }
    if (caption.trim().length < 3) {
      setError('Please write a short caption (at least 3 characters).');
      return;
    }

    const tilts = [-2.2, 1.8, -1.4, 2.1, -1.8, 1.5];
    const newItem = {
      id: `mem-${Date.now()}`,
      image: previewImg,
      caption: caption.trim(),
      date: date || undefined,
      tilt: tilts[memories.length % tilts.length],
      isDefaultMemory: false,
    };

    if (persist([newItem, ...memories])) {
      setPreviewImg('');
      setCaption('');
      setDate('');
      setError('');
      setShowUpload(false);
    }
  };

  const handleDelete = (id, idx) => {
    const next = memories.filter((m) => m.id !== id);
    if (persist(next)) {
      if (viewerIndex !== null) {
        if (next.length === 0) setViewerIndex(null);
        else if (idx >= next.length) setViewerIndex(next.length - 1);
      }
    }
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const activeMemory = viewerIndex !== null ? memories[viewerIndex] : null;

  return (
    <section id="memories" className="universe-section memory-book-section">
      {/* Floating Star Effects */}
      <div className="memory-floating-stars" aria-hidden="true">
        {floatingStars.map((star) => (
          <span
            key={star.id}
            className="memory-star-sparkle"
            style={{
              left: star.left,
              top: star.top,
              animationDelay: star.delay,
              animationDuration: star.duration,
              fontSize: `${star.size}px`,
            }}
          >
            ✦
          </span>
        ))}
      </div>

      <SectionHeader
        eyebrow="Chapter III · Our Memory Book"
        title="Our Little Memories ❤️"
        subtitle="Every picture holds a little piece of our story."
      />

      <div className="memory-toolbar">
        <span className="memory-count-pill">
          <Sparkles size={14} /> {memories.length} Starlit Photographs
        </span>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setShowUpload((prev) => !prev);
            setError('');
          }}
        >
          <Plus size={16} /> {showUpload ? 'Close Uploader' : 'Add Polaroid Memory'}
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => persist(DEFAULT_MEMORIES)}
        >
          <RotateCcw size={15} /> Restore 20 Memories
        </button>
      </div>

      {showUpload && (
        <form className="glass-card memory-upload-card" onSubmit={handleAddMemory}>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only-input"
            onChange={handleFileChange}
          />

          <div className="memory-upload-grid">
            <div
              className="memory-drop-preview"
              onClick={() => fileRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileRef.current?.click();
              }}
            >
              {previewImg ? (
                <img src={previewImg} alt="Memory preview" />
              ) : (
                <div className="memory-drop-placeholder">
                  <Camera size={32} />
                  <span>{isProcessing ? 'Preparing photo…' : 'Click to choose a photo'}</span>
                </div>
              )}
            </div>

            <div className="memory-upload-fields">
              <label className="story-label" htmlFor="mem-caption">
                Caption
              </label>
              <textarea
                id="mem-caption"
                rows={3}
                className="cosmic-textarea"
                placeholder="e.g. Memory 21 — Our favorite evening…"
                value={caption}
                maxLength={180}
                onChange={(e) => setCaption(e.target.value)}
              />

              <label className="story-label" htmlFor="mem-date" style={{ marginTop: 12 }}>
                Date (Optional)
              </label>
              <input
                id="mem-date"
                type="date"
                className="cosmic-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />

              {error && <p className="field-error">{error}</p>}

              <div className="memory-upload-actions">
                <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>
                  <Camera size={15} /> {previewImg ? 'Change Photo' : 'Select Photo'}
                </button>
                <button type="submit" className="btn btn-primary" disabled={isProcessing}>
                  Pin to Memory Book
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {memories.length === 0 ? (
        <div className="glass-card memory-empty">
          <ImageOff size={36} />
          <h3>No Polaroids Yet</h3>
          <p>Click “Restore 20 Memories” or “Add Polaroid Memory” above.</p>
        </div>
      ) : (
        <div className="polaroid-grid">
          {memories.map((mem, idx) => (
            <figure
              key={mem.id}
              className="galaxy-polaroid-card"
              style={{ '--tilt': `${mem.tilt || 0}deg` }}
            >
              <span className="polaroid-star-pin" aria-hidden="true">
                ✦
              </span>
              <button
                type="button"
                className="polaroid-photo-btn"
                onClick={() => setViewerIndex(idx)}
                aria-label={`Open ${mem.caption}`}
              >
                <img
                  src={mem.image}
                  alt={mem.caption}
                  className="polaroid-img"
                  loading="lazy"
                  crossOrigin={IS_CROSS_ORIGIN_API ? 'use-credentials' : undefined}
                />
                <span className="polaroid-photo-shine" aria-hidden="true" />
              </button>

              <figcaption className="polaroid-caption-area">
                <div className="polaroid-caption-row">
                  <p className="polaroid-caption">{mem.caption}</p>
                  <span className="polaroid-index-tag">
                    #{String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div className="polaroid-footer">
                  <span className="polaroid-sub-label">
                    {mem.date ? formatDate(mem.date) : '✦ Starlight Polaroid'}
                  </span>
                  {!mem.isDefaultMemory && (
                    <button
                      type="button"
                      className="polaroid-delete-btn"
                      onClick={() => handleDelete(mem.id, idx)}
                      aria-label={`Delete ${mem.caption}`}
                      title="Delete memory"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {activeMemory && (
        <div
          className="memory-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Image viewer: ${activeMemory.caption}`}
          onClick={() => setViewerIndex(null)}
        >
          <div className="memory-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setViewerIndex(null)}
              aria-label="Close image viewer"
            >
              <X size={20} />
            </button>

            <div key={activeMemory.id} className="lightbox-galaxy-polaroid">
              <div className="lightbox-image-stage">
                <img
                  src={activeMemory.image}
                  alt={activeMemory.caption}
                  crossOrigin={IS_CROSS_ORIGIN_API ? 'use-credentials' : undefined}
                />
              </div>

              <div className="lightbox-meta">
                <div className="lightbox-meta-text">
                  <p className="lightbox-caption">{activeMemory.caption}</p>
                  <span className="lightbox-counter">
                    {String(viewerIndex + 1).padStart(2, '0')} /{' '}
                    {String(memories.length).padStart(2, '0')}
                    {activeMemory.date ? ` · ${formatDate(activeMemory.date)}` : ''}
                  </span>
                </div>

                {memories.length > 1 && (
                  <div className="lightbox-nav-controls">
                    <button
                      type="button"
                      className="lightbox-nav-pill"
                      onClick={() =>
                        setViewerIndex((prev) => (prev - 1 + memories.length) % memories.length)
                      }
                      aria-label="Previous memory"
                    >
                      <ChevronLeft size={18} /> Prev
                    </button>
                    <button
                      type="button"
                      className="lightbox-nav-pill"
                      onClick={() => setViewerIndex((prev) => (prev + 1) % memories.length)}
                      aria-label="Next memory"
                    >
                      Next <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {memories.length > 1 && (
              <>
                <button
                  type="button"
                  className="lightbox-side-arrow prev"
                  onClick={() =>
                    setViewerIndex((prev) => (prev - 1 + memories.length) % memories.length)
                  }
                  aria-label="Previous photograph"
                >
                  <ChevronLeft size={26} />
                </button>
                <button
                  type="button"
                  className="lightbox-side-arrow next"
                  onClick={() => setViewerIndex((prev) => (prev + 1) % memories.length)}
                  aria-label="Next photograph"
                >
                  <ChevronRight size={26} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
