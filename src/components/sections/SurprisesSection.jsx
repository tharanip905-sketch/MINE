import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Gift,
  Sparkles,
  RotateCcw,
  Plus,
  Check,
  X,
  Camera,
  RefreshCw,
  Trash2,
  Edit3,
  Heart,
  ImageOff,
} from 'lucide-react';
import { DEFAULT_SURPRISES } from '../../data/defaultSurprises';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import {
  loadAllSurprisePhotos,
  saveSurprisePhoto,
  markSurprisePhotoRemoved,
  deleteSurprisePhotoRecord,
  readSurpriseImageFile,
} from '../../utils/indexedDb';
import { IS_CROSS_ORIGIN_API } from '../../utils/api';
import SectionHeader from '../common/SectionHeader';
import './SurprisesSection.css';

const CONFETTI_COLORS = ['#B99AFF', '#F2A7D5', '#F6D365', '#9BF6FF', '#FFFFFF'];

function SurprisePhotoSlot({
  surpriseId,
  slot,
  slotTitle,
  photoSrc,
  isDefaultAvailable,
  onUpload,
  onRemove,
  onRestoreDefault,
  errorMsg,
}) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await onUpload(surpriseId, slot, file);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="surprise-photo-slot">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only-input"
        onChange={handleFilePick}
      />

      <div className="surprise-slot-header">
        <span className="surprise-slot-label">
          Photo {slot}: {slotTitle}
        </span>
      </div>

      <div className="surprise-photo-frame">
        {photoSrc ? (
          <img
            src={photoSrc}
            alt={`Surprise ${surpriseId} - ${slotTitle}`}
            className="surprise-photo-img"
            loading="lazy"
            crossOrigin={IS_CROSS_ORIGIN_API ? 'use-credentials' : undefined}
          />
        ) : (
          <button
            type="button"
            className="surprise-empty-slot-btn"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <ImageOff size={24} />
            <span>{busy ? 'Uploading…' : 'Tap to upload photo'}</span>
          </button>
        )}
      </div>

      <div className="surprise-slot-actions">
        <button
          type="button"
          className="slot-action-btn"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {photoSrc ? <RefreshCw size={13} /> : <Camera size={13} />}
          <span>{busy ? 'Saving…' : photoSrc ? 'Change Photo' : 'Upload Photo'}</span>
        </button>

        {photoSrc ? (
          <button
            type="button"
            className="slot-action-btn is-remove"
            onClick={() => onRemove(surpriseId, slot)}
          >
            <Trash2 size={13} />
            <span>Remove Photo</span>
          </button>
        ) : (
          isDefaultAvailable && (
            <button
              type="button"
              className="slot-action-btn"
              onClick={() => onRestoreDefault(surpriseId, slot)}
            >
              <RotateCcw size={13} />
              <span>Restore</span>
            </button>
          )
        )}
      </div>

      {errorMsg && (
        <p className="field-error slot-error-msg" role="alert">
          {errorMsg}
        </p>
      )}
    </div>
  );
}

export default function SurprisesSection() {
  const [surprises, setSurprises] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SURPRISES, DEFAULT_SURPRISES)
  );
  const [openedIds, setOpenedIds] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SURPRISES_OPENED, [])
  );
  // Map: { [surpriseId]: { slot1: { image, removed }, slot2: { image, removed } } }
  const [photoStore, setPhotoStore] = useState({});
  const [slotErrors, setSlotErrors] = useState({});
  const [burstTarget, setBurstTarget] = useState(null);
  const [replayTicks, setReplayTicks] = useState({});

  // Inline Tanglish message editing per surprise
  const [editingMsgId, setEditingMsgId] = useState(null);
  const [msgDraft, setMsgDraft] = useState('');
  const [msgError, setMsgError] = useState('');

  // Add new surprise form
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [addError, setAddError] = useState('');

  const floatingStars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 15 + 6) % 94}%`,
        top: `${(i * 21 + 7) % 90}%`,
        delay: `${(i * 0.4) % 4}s`,
        duration: `${3 + (i % 4) * 0.8}s`,
      })),
    []
  );

  useEffect(() => {
    let active = true;
    loadAllSurprisePhotos()
      .then((map) => {
        if (active) setPhotoStore(map);
      })
      .catch(() => {
        // Fallback smoothly to default photos if IndexedDB is restricted
      });
    return () => {
      active = false;
    };
  }, []);

  const getResolvedPhoto = (gift, slot) => {
    const rec = photoStore[gift.id]?.[`slot${slot}`];
    if (rec?.removed) return null;
    if (rec?.image) return rec.image;
    return slot === 1 ? gift.defaultPhoto1 || null : gift.defaultPhoto2 || null;
  };

  const triggerRevealBurst = (id) => {
    setBurstTarget(id);
    setReplayTicks((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    window.setTimeout(() => {
      setBurstTarget((cur) => (cur === id ? null : cur));
    }, 1400);
  };

  const handleOpenGift = (id) => {
    triggerRevealBurst(id);
    if (!openedIds.includes(id)) {
      const next = [...openedIds, id];
      setOpenedIds(next);
      saveToStorage(STORAGE_KEYS.SURPRISES_OPENED, next);
    }
  };

  const handleCloseGift = (id) => {
    const next = openedIds.filter((item) => item !== id);
    setOpenedIds(next);
    saveToStorage(STORAGE_KEYS.SURPRISES_OPENED, next);
    if (editingMsgId === id) {
      setEditingMsgId(null);
      setMsgError('');
    }
  };

  const handleResetAll = () => {
    setOpenedIds([]);
    saveToStorage(STORAGE_KEYS.SURPRISES_OPENED, []);
    setEditingMsgId(null);
  };

  const handleUploadPhoto = async (surpriseId, slot, file) => {
    const errKey = `${surpriseId}-${slot}`;
    setSlotErrors((prev) => ({ ...prev, [errKey]: '' }));
    try {
      const dataUrl = await readSurpriseImageFile(file);
      await saveSurprisePhoto(surpriseId, slot, dataUrl);
      setPhotoStore((prev) => ({
        ...prev,
        [surpriseId]: {
          ...prev[surpriseId],
          [`slot${slot}`]: { image: dataUrl, removed: false },
        },
      }));
    } catch (err) {
      setSlotErrors((prev) => ({
        ...prev,
        [errKey]: err.message || 'Could not upload this photo.',
      }));
    }
  };

  const handleRemovePhoto = async (surpriseId, slot) => {
    const errKey = `${surpriseId}-${slot}`;
    setSlotErrors((prev) => ({ ...prev, [errKey]: '' }));
    try {
      await markSurprisePhotoRemoved(surpriseId, slot);
      setPhotoStore((prev) => ({
        ...prev,
        [surpriseId]: {
          ...prev[surpriseId],
          [`slot${slot}`]: { image: null, removed: true },
        },
      }));
    } catch (err) {
      setSlotErrors((prev) => ({
        ...prev,
        [errKey]: err.message || 'Could not remove photo.',
      }));
    }
  };

  const handleRestoreDefaultPhoto = async (surpriseId, slot) => {
    const errKey = `${surpriseId}-${slot}`;
    setSlotErrors((prev) => ({ ...prev, [errKey]: '' }));
    try {
      await deleteSurprisePhotoRecord(surpriseId, slot);
      setPhotoStore((prev) => {
        const copy = { ...prev };
        if (copy[surpriseId]) {
          const inner = { ...copy[surpriseId] };
          delete inner[`slot${slot}`];
          copy[surpriseId] = inner;
        }
        return copy;
      });
    } catch {
      // Ignore restore error
    }
  };

  const handleSaveMessage = (id) => {
    const trimmed = msgDraft.trim();
    if (trimmed.length < 6) {
      setMsgError('Please write at least 6 characters for your Tanglish surprise note.');
      return;
    }
    const next = surprises.map((g) => (g.id === id ? { ...g, message: trimmed } : g));
    const res = saveToStorage(STORAGE_KEYS.SURPRISES, next);
    if (!res.ok) {
      setMsgError(res.error);
      return;
    }
    setSurprises(next);
    setEditingMsgId(null);
    setMsgError('');
  };

  const handleAddSurprise = (e) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setAddError('Please enter a title for your surprise.');
      return;
    }
    if (message.trim().length < 6) {
      setAddError('Please enter a Tanglish message (at least 6 characters).');
      return;
    }
    const num = String(surprises.length + 1).padStart(2, '0');
    const newGift = {
      id: `gift-${Date.now()}`,
      label: `Surprise ${num}`,
      ribbonColor: CONFETTI_COLORS[surprises.length % 3],
      title: title.trim(),
      message: message.trim(),
      badge: 'Created With Love',
      defaultPhoto1: null,
      defaultPhoto2: null,
    };
    const next = [...surprises, newGift];
    const res = saveToStorage(STORAGE_KEYS.SURPRISES, next);
    if (!res.ok) {
      setAddError(res.error);
      return;
    }
    setSurprises(next);
    setTitle('');
    setMessage('');
    setAddError('');
    setShowAdd(false);
  };

  return (
    <section id="surprises" className="universe-section surprises-section">
      <div className="surprises-stars-layer" aria-hidden="true">
        {floatingStars.map((star) => (
          <span
            key={star.id}
            className="surprises-twinkle"
            style={{
              left: star.left,
              top: star.top,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          >
            ✦
          </span>
        ))}
      </div>

      <SectionHeader
        eyebrow="Chapter IX · Mystery Memories"
        title="Little Surprises 🎁💜"
        subtitle="Ovvoru mystery card-layum 2 special memories olinjirukku. Open Surprise click panni paaru!"
      />

      <div className="surprises-toolbar">
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd((p) => !p)}>
          <Plus size={16} /> {showAdd ? 'Creator Close Pannu' : 'New Surprise Wrap Pannu'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={handleResetAll}>
          <RotateCcw size={15} /> Ellam Re-wrap Pannu
        </button>
      </div>

      {showAdd && (
        <form className="glass-card surprise-add-form" onSubmit={handleAddSurprise}>
          <input
            type="text"
            className="cosmic-input"
            placeholder="Surprise title (e.g. Namma Coffee Date)"
            value={title}
            maxLength={60}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            rows={2}
            className="cosmic-textarea"
            placeholder="Tanglish surprise message ezhudhu…"
            value={message}
            maxLength={260}
            onChange={(e) => setMessage(e.target.value)}
          />
          {addError && <p className="field-error">{addError}</p>}
          <div className="surprise-add-actions">
            <button type="submit" className="btn btn-primary">
              <Check size={15} /> Surprise Wrap Pannu
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>
              <X size={15} /> Cancel
            </button>
          </div>
        </form>
      )}

      <div className="gifts-grid">
        {surprises.map((gift) => {
          const isOpen = openedIds.includes(gift.id);
          const showBurst = burstTarget === gift.id;
          const photo1 = getResolvedPhoto(gift, 1);
          const photo2 = getResolvedPhoto(gift, 2);
          const readyCount = (photo1 ? 1 : 0) + (photo2 ? 1 : 0);

          return (
            <article
              key={gift.id}
              className={`glass-card gift-card ${isOpen ? 'is-opened' : 'is-mystery'}`}
            >
              {showBurst && (
                <div className="gift-confetti-burst" aria-hidden="true">
                  {Array.from({ length: 16 }, (_, i) => (
                    <span
                      key={i}
                      className={`confetti-piece ${i % 2 === 0 ? 'is-heart' : ''}`}
                      style={{
                        '--dx': `${Math.cos((i / 16) * Math.PI * 2) * (75 + (i % 3) * 28)}px`,
                        '--dy': `${Math.sin((i / 16) * Math.PI * 2) * (75 + (i % 2) * 28) - 25}px`,
                        '--c': CONFETTI_COLORS[i % CONFETTI_COLORS.length],
                      }}
                    >
                      {i % 2 === 0 ? '♥' : '✦'}
                    </span>
                  ))}
                </div>
              )}

              {!isOpen ? (
                <div className="mystery-card-inner">
                  <span className="mystery-photo-pill">
                    <Heart size={12} fill="currentColor" /> {readyCount} / 2 Photos Ready
                  </span>

                  <div
                    className="gift-box-visual"
                    style={{ '--ribbon': gift.ribbonColor }}
                    aria-hidden="true"
                  >
                    <span className="gift-lid" />
                    <span className="gift-ribbon-v" />
                    <span className="gift-ribbon-h" />
                    <Gift size={32} className="gift-icon-center" />
                  </div>

                  <span className="gift-label-pill">{gift.label}</span>
                  <h3 className="mystery-title-preview">{gift.title}</h3>

                  <button
                    type="button"
                    className="btn btn-primary open-surprise-btn"
                    onClick={() => handleOpenGift(gift.id)}
                  >
                    <Sparkles size={15} /> Open Surprise
                  </button>
                </div>
              ) : (
                <div
                  key={`${gift.id}-${replayTicks[gift.id] || 0}`}
                  className="gift-revealed-content"
                >
                  <div className="revealed-top-bar">
                    <span className="gift-badge">
                      <Sparkles size={12} /> {gift.badge}
                    </span>
                    <div className="revealed-top-actions">
                      <button
                        type="button"
                        className="mini-pill-btn"
                        onClick={() => triggerRevealBurst(gift.id)}
                        title="Replay reveal animation"
                      >
                        <RotateCcw size={12} /> Replay Reveal
                      </button>
                      <button
                        type="button"
                        className="mini-pill-btn"
                        onClick={() => handleCloseGift(gift.id)}
                        title="Close surprise"
                      >
                        <X size={12} /> Wrap
                      </button>
                    </div>
                  </div>

                  <h3 className="gift-title">{gift.title}</h3>

                  {/* Two Independent Photo Slots Side-by-Side (Responsive Stack on Mobile) */}
                  <div className="surprise-two-photos-grid">
                    <SurprisePhotoSlot
                      surpriseId={gift.id}
                      slot={1}
                      slotTitle="First special memory"
                      photoSrc={photo1}
                      isDefaultAvailable={Boolean(gift.defaultPhoto1)}
                      onUpload={handleUploadPhoto}
                      onRemove={handleRemovePhoto}
                      onRestoreDefault={handleRestoreDefaultPhoto}
                      errorMsg={slotErrors[`${gift.id}-1`]}
                    />

                    <SurprisePhotoSlot
                      surpriseId={gift.id}
                      slot={2}
                      slotTitle="Second special memory"
                      photoSrc={photo2}
                      isDefaultAvailable={Boolean(gift.defaultPhoto2)}
                      onUpload={handleUploadPhoto}
                      onRemove={handleRemovePhoto}
                      onRestoreDefault={handleRestoreDefaultPhoto}
                      errorMsg={slotErrors[`${gift.id}-2`]}
                    />
                  </div>

                  {/* Editable Tanglish Message */}
                  <div className="surprise-message-box">
                    {editingMsgId === gift.id ? (
                      <div className="surprise-msg-editor">
                        <textarea
                          rows={3}
                          className="cosmic-textarea"
                          value={msgDraft}
                          maxLength={280}
                          onChange={(e) => setMsgDraft(e.target.value)}
                        />
                        {msgError && <p className="field-error">{msgError}</p>}
                        <div className="surprise-msg-edit-btns">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleSaveMessage(gift.id)}
                          >
                            <Check size={14} /> Save Message
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost"
                            onClick={() => {
                              setEditingMsgId(null);
                              setMsgError('');
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="gift-message">{gift.message}</p>
                        <button
                          type="button"
                          className="btn-inline-edit"
                          onClick={() => {
                            setEditingMsgId(gift.id);
                            setMsgDraft(gift.message);
                            setMsgError('');
                          }}
                        >
                          <Edit3 size={13} /> Tanglish Message Edit Pannu
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
