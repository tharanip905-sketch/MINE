import { useState, useMemo } from 'react';
import { Shuffle, RotateCcw, Heart, Sparkles } from 'lucide-react';
import { REASONS_100 } from '../../data/reasons100';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import SectionHeader from '../common/SectionHeader';
import './ReasonsSection.css';

const RANGE_TABS = [
  { id: '1-25', label: '1 – 25', start: 0, end: 25 },
  { id: '26-50', label: '26 – 50', start: 25, end: 50 },
  { id: '51-75', label: '51 – 75', start: 50, end: 75 },
  { id: '76-100', label: '76 – 100', start: 75, end: 100 },
  { id: 'all', label: 'All 100', start: 0, end: 100 },
];

export default function ReasonsSection() {
  const [activeRange, setActiveRange] = useState('1-25');
  const [flippedIds, setFlippedIds] = useState(() =>
    loadFromStorage(STORAGE_KEYS.REASONS_OPENED, [])
  );

  const toggleCard = (num) => {
    setFlippedIds((prev) => {
      const exists = prev.includes(num);
      const next = exists ? prev.filter((id) => id !== num) : [...prev, num];
      saveToStorage(STORAGE_KEYS.REASONS_OPENED, next);
      return next;
    });
  };

  const handleSurpriseRandom = () => {
    const unopened = [];
    for (let i = 1; i <= REASONS_100.length; i += 1) {
      if (!flippedIds.includes(i)) unopened.push(i);
    }
    const pool = unopened.length > 0 ? unopened : Array.from({ length: 100 }, (_, i) => i + 1);
    const chosen = pool[Math.floor(Math.random() * pool.length)];

    // Switch tab so the chosen card is visible if needed
    if (activeRange !== 'all') {
      const tab = RANGE_TABS.find((t) => t.id !== 'all' && chosen > t.start && chosen <= t.end);
      if (tab) setActiveRange(tab.id);
    }

    if (!flippedIds.includes(chosen)) {
      const next = [...flippedIds, chosen];
      setFlippedIds(next);
      saveToStorage(STORAGE_KEYS.REASONS_OPENED, next);
    }
  };

  const handleReset = () => {
    setFlippedIds([]);
    saveToStorage(STORAGE_KEYS.REASONS_OPENED, []);
  };

  const visibleCards = useMemo(() => {
    const tab = RANGE_TABS.find((t) => t.id === activeRange) || RANGE_TABS[0];
    return REASONS_100.slice(tab.start, tab.end).map((text, idx) => ({
      number: tab.start + idx + 1,
      text,
    }));
  }, [activeRange]);

  return (
    <section id="reasons" className="universe-section reasons-section">
      <SectionHeader
        eyebrow="Chapter V · 100 Stars of Love"
        title="100 Reasons I Love You 💜"
        subtitle="Ovvoru card-ayum touch panni flip pannu—unakkaga ezhudhuna oru kutty reason ulla irukku."
      />

      <div className="reasons-controls">
        <div className="reasons-progress-pill">
          <Heart size={15} fill="currentColor" />
          <span>{flippedIds.length} / 100 Open Panniyachu</span>
        </div>

        <div className="reasons-action-btns">
          <button type="button" className="btn btn-primary" onClick={handleSurpriseRandom}>
            <Shuffle size={15} /> Oru Random Reason Kaatu
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleReset}>
            <RotateCcw size={15} /> Ellam Reset Pannu
          </button>
        </div>
      </div>

      <div className="reasons-tabs" role="tablist" aria-label="Filter reasons by number">
        {RANGE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeRange === tab.id}
            className={`reasons-tab-btn ${activeRange === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveRange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="reasons-grid">
        {visibleCards.map((item) => {
          const isFlipped = flippedIds.includes(item.number);
          return (
            <button
              key={item.number}
              type="button"
              className={`reason-flip-card ${isFlipped ? 'is-flipped' : ''}`}
              onClick={() => toggleCard(item.number)}
              aria-pressed={isFlipped}
              aria-label={`Reason number ${item.number}`}
            >
              <span className="reason-card-inner">
                <span className="reason-card-face reason-card-front">
                  <Sparkles size={16} className="reason-front-icon" />
                  <span className="reason-num">#{item.number}</span>
                  <span className="reason-tap-hint">Touch Panni Paaru</span>
                </span>

                <span className="reason-card-face reason-card-back">
                  <span className="reason-back-num">Reason #{item.number}</span>
                  <span className="reason-text">{item.text}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
