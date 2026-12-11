import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sparkles,
  MessageCircleHeart,
  Heart,
  CalendarHeart,
  Infinity as InfinityIcon,
  Star,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  Check,
  X,
  ChevronDown,
} from 'lucide-react';
import { DEFAULT_STORY } from '../../data/defaultStory';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import SectionHeader from '../common/SectionHeader';
import FloatingHearts from '../common/FloatingHearts';
import './StorySection.css';

const ICON_MAP = {
  calendar: CalendarHeart,
  sparkles: Sparkles,
  message: MessageCircleHeart,
  heart: Heart,
  infinity: InfinityIcon,
  star: Star,
};

const CATEGORIES = [
  'Our Special Date',
  'First Meet',
  'First Conversation',
  'Our Journey Started',
  'Our Special Day',
];

export default function StorySection() {
  const [milestones, setMilestones] = useState(() =>
    loadFromStorage(STORAGE_KEYS.STORY, DEFAULT_STORY)
  );
  // Track which milestone cards have been clicked open to reveal their message
  const [revealedIds, setRevealedIds] = useState(['story-4', 'story-5']);
  const [visibleCards, setVisibleCards] = useState({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formState, setFormState] = useState({
    category: 'Our Special Date',
    title: '',
    dateLabel: '',
    description: '',
    icon: 'heart',
  });
  const [formError, setFormError] = useState('');
  const trackRef = useRef(null);

  const twinklingStars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 4) % 94}%`,
        top: `${(i * 19 + 6) % 92}%`,
        delay: `${(i * 0.45) % 4}s`,
        duration: `${3.1 + (i % 4) * 0.8}s`,
      })),
    []
  );

  // Smooth scroll reveal observer
  useEffect(() => {
    const container = trackRef.current;
    if (!container) return undefined;
    const nodes = container.querySelectorAll('[data-milestone-id]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-milestone-id');
            setVisibleCards((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          }
        });
      },
      { threshold: 0.15 }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, [milestones]);

  const persist = (next) => {
    const res = saveToStorage(STORAGE_KEYS.STORY, next);
    if (!res.ok) {
      setFormError(res.error);
      return false;
    }
    setMilestones(next);
    return true;
  };

  const toggleReveal = (id) => {
    setRevealedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const resetForm = () => {
    setFormState({
      category: 'Our Special Date',
      title: '',
      dateLabel: '',
      description: '',
      icon: 'heart',
    });
    setFormError('');
    setShowAddForm(false);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const title = formState.title.trim();
    const dateLabel = formState.dateLabel.trim();
    const description = formState.description.trim();

    if (title.length < 2) {
      setFormError('Oru milestone title podunga (at least 2 characters).');
      return;
    }
    if (!dateLabel) {
      setFormError('Indha milestone-oda date illa label ezhudhunga.');
      return;
    }
    if (description.length < 6) {
      setFormError('Oru chinna Tanglish message ezhudhunga (at least 6 characters).');
      return;
    }

    if (editingId) {
      const updated = milestones.map((m) =>
        m.id === editingId ? { ...m, ...formState, title, dateLabel, description } : m
      );
      if (persist(updated)) resetForm();
    } else {
      const newId = `story-${Date.now()}`;
      const created = {
        id: newId,
        ...formState,
        title,
        dateLabel,
        memoryHint: 'New Memory ✨',
        description,
        highlightType: null,
      };
      if (persist([...milestones, created])) {
        setRevealedIds((prev) => [...prev, newId]);
        resetForm();
      }
    }
  };

  const startEdit = (e, item) => {
    e.stopPropagation();
    setEditingId(item.id);
    setShowAddForm(true);
    setFormState({
      category: item.category || 'Our Special Date',
      title: item.title,
      dateLabel: item.dateLabel || item.date || '',
      description: item.description,
      icon: item.icon || 'heart',
    });
    setFormError('');
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    persist(milestones.filter((m) => m.id !== id));
  };

  const handleResetDefaults = () => {
    persist(DEFAULT_STORY);
    setRevealedIds(['story-4', 'story-5']);
    resetForm();
  };

  const handleRevealAll = () => {
    setRevealedIds(milestones.map((m) => m.id));
  };

  return (
    <section id="story" className="universe-section story-section">
      <FloatingHearts count={10} />

      <div className="story-stars-layer" aria-hidden="true">
        {twinklingStars.map((s) => (
          <span
            key={s.id}
            className="story-twinkle-star"
            style={{
              left: s.left,
              top: s.top,
              animationDelay: s.delay,
              animationDuration: s.duration,
            }}
          >
            ✦
          </span>
        ))}
      </div>

      <SectionHeader
        eyebrow="Chapter II · Namma Relationship Timeline"
        title="Our Story – Special Milestones 💜"
        subtitle="Ovvoru milestone card-ayum touch panni namma azhagana memory message-a paaru!"
      />

      <div className="story-toolbar">
        <button type="button" className="btn btn-primary" onClick={handleRevealAll}>
          <Sparkles size={15} /> Ellam Open Pannu
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            if (showAddForm && !editingId) {
              resetForm();
            } else {
              setEditingId(null);
              setFormState({
                category: 'Our Special Date',
                title: '',
                dateLabel: '',
                description: '',
                icon: 'heart',
              });
              setShowAddForm(true);
            }
          }}
        >
          <Plus size={16} /> Pudhu Milestone Add Pannu
        </button>

        <button type="button" className="btn btn-ghost" onClick={handleResetDefaults}>
          <RotateCcw size={15} /> Milestones Restore Pannu
        </button>
      </div>

      {showAddForm && (
        <form className="glass-card story-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Milestone Edit Pannu' : 'Pudhu Milestone Add Pannu'}</h3>
          <div className="story-form-grid">
            <div>
              <label className="story-label" htmlFor="story-category">
                Milestone Type
              </label>
              <select
                id="story-category"
                className="cosmic-input"
                value={formState.category}
                onChange={(e) => setFormState((p) => ({ ...p, category: e.target.value }))}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="story-label" htmlFor="story-date">
                Date / Label
              </label>
              <input
                id="story-date"
                type="text"
                className="cosmic-input"
                placeholder="e.g. October 10, 2025"
                value={formState.dateLabel}
                maxLength={45}
                onChange={(e) => setFormState((p) => ({ ...p, dateLabel: e.target.value }))}
              />
            </div>

            <div className="story-form-full">
              <label className="story-label" htmlFor="story-title">
                Milestone Title
              </label>
              <input
                id="story-title"
                type="text"
                className="cosmic-input"
                placeholder="e.g. Namma First Outing"
                value={formState.title}
                maxLength={70}
                onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              />
            </div>

            <div className="story-form-full">
              <label className="story-label" htmlFor="story-desc">
                Tanglish Message
              </label>
              <textarea
                id="story-desc"
                rows={3}
                className="cosmic-textarea"
                placeholder="Indha naal pathi oru sweet Tanglish message ezhudhu…"
                value={formState.description}
                maxLength={350}
                onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
          </div>

          {formError && <p className="field-error">{formError}</p>}

          <div className="story-form-actions">
            <button type="submit" className="btn btn-primary">
              <Check size={16} /> {editingId ? 'Save Changes' : 'Timeline-la Add Pannu'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={resetForm}>
              <X size={16} /> Cancel
            </button>
          </div>
        </form>
      )}

      {milestones.length === 0 ? (
        <div className="glass-card story-empty">
          <p>Milestones illa! Mela irukkura “Milestones Restore Pannu” click pannunga.</p>
        </div>
      ) : (
        <div ref={trackRef} className="timeline-track">
          {milestones.map((item, idx) => {
            const IconComp = ICON_MAP[item.icon] || Heart;
            const isRevealed = revealedIds.includes(item.id);
            const isVisible = Boolean(visibleCards[item.id]);
            const highlightClass =
              item.highlightType === 'journey-start'
                ? 'is-journey-start'
                : item.highlightType === 'ongoing'
                  ? 'is-ongoing'
                  : '';

            return (
              <article
                key={item.id}
                data-milestone-id={item.id}
                className={`timeline-item ${idx % 2 === 0 ? 'is-left' : 'is-right'} ${
                  isVisible ? 'is-visible' : ''
                }`}
              >
                <div className={`timeline-node ${highlightClass}`} aria-hidden="true">
                  <IconComp size={19} />
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={isRevealed}
                  className={`glass-card timeline-card ${highlightClass} ${
                    isRevealed ? 'is-revealed' : ''
                  }`}
                  onClick={() => toggleReveal(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleReveal(item.id);
                    }
                  }}
                >
                  {item.highlightBadge && (
                    <span className="milestone-special-banner">{item.highlightBadge}</span>
                  )}

                  <div className="timeline-card-top">
                    {/* Small animated photo/memory placeholder */}
                    <div className="milestone-mini-memory" aria-hidden="true">
                      <span className="mini-memory-shimmer" />
                      <IconComp size={18} className="mini-memory-icon" />
                      <span className="mini-memory-caption">
                        {item.memoryHint || 'Memory ✨'}
                      </span>
                    </div>

                    <div className="timeline-heading-block">
                      <time className="timeline-date">
                        {item.dateLabel || item.date}
                      </time>
                      <h3 className="timeline-title">{item.title}</h3>
                      <span className="timeline-tap-prompt">
                        <ChevronDown
                          size={14}
                          className={`prompt-chevron ${isRevealed ? 'is-open' : ''}`}
                        />
                        {isRevealed ? 'Message open aayiduchu' : 'Touch panni message paaru 💌'}
                      </span>
                    </div>
                  </div>

                  {isRevealed && (
                    <div className="timeline-revealed-message">
                      <p className="timeline-desc">{item.description}</p>
                    </div>
                  )}

                  <div className="timeline-card-actions">
                    <button
                      type="button"
                      className="icon-action-btn"
                      onClick={(e) => startEdit(e, item)}
                      aria-label={`Edit ${item.title}`}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="icon-action-btn is-delete"
                      onClick={(e) => handleDelete(e, item.id)}
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
