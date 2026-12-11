import { useState, useEffect, useMemo } from 'react';
import { CalendarHeart, Clock, Edit3, Check, X, Sparkles } from 'lucide-react';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import SectionHeader from '../common/SectionHeader';
import GlowingHeart from '../common/GlowingHeart';
import FloatingHearts from '../common/FloatingHearts';
import './CounterSection.css';

const JOURNEY_START_ISO = '2025-09-19';

const DEFAULT_DATES = {
  startDate: JOURNEY_START_ISO,
  customLabel: 'Next Big Milestone',
  customDate: '2027-09-19',
};

/**
 * Calculates calendar-accurate elapsed Years, Months, Days, Hours, Minutes,
 * and Seconds from `startIso` (00:00:00 local time) to `now`.
 */
function computeCalendarDuration(startIso, now) {
  const start = new Date(`${startIso}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return { valid: false, future: false, years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  if (now.getTime() < start.getTime()) {
    return { valid: true, future: true, years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  let hours = now.getHours() - start.getHours();
  let minutes = now.getMinutes() - start.getMinutes();
  let seconds = now.getSeconds() - start.getSeconds();

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    // Days in the calendar month immediately preceding `now`
    const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthDays;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  return { valid: true, future: false, years, months, days, hours, minutes, seconds };
}

function computeNextAnniversary(startIso, now) {
  const start = new Date(`${startIso}T00:00:00`);
  if (Number.isNaN(start.getTime())) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isToday: false };
  }

  const month = start.getMonth();
  const day = start.getDate();

  const isToday = now.getMonth() === month && now.getDate() === day;
  if (isToday) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isToday: true };
  }

  let next = new Date(now.getFullYear(), month, day, 0, 0, 0);
  if (next <= now) {
    next = new Date(now.getFullYear() + 1, month, day, 0, 0, 0);
  }

  const diffSec = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  return {
    days: Math.floor(diffSec / 86400),
    hours: Math.floor((diffSec % 86400) / 3600),
    minutes: Math.floor((diffSec % 3600) / 60),
    seconds: diffSec % 60,
    isToday: false,
  };
}

function computeCountdownTo(targetIso, now) {
  const target = new Date(`${targetIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diffSec = Math.floor((target.getTime() - now.getTime()) / 1000);
  if (diffSec <= 0) return { arrived: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    arrived: false,
    days: Math.floor(diffSec / 86400),
    hours: Math.floor((diffSec % 86400) / 3600),
    minutes: Math.floor((diffSec % 3600) / 60),
    seconds: diffSec % 60,
  };
}

function formatPrettyDate(iso) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

export default function CounterSection() {
  const [dates, setDates] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SPECIAL_DATES, DEFAULT_DATES)
  );
  const [now, setNow] = useState(() => new Date());
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(dates);
  const [error, setError] = useState('');

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const floatingStars = useMemo(
    () =>
      Array.from({ length: 18 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 17 + 5) % 95}%`,
        top: `${(idx * 23 + 8) % 90}%`,
        delay: `${(idx * 0.5) % 4}s`,
        duration: `${3 + (idx % 4) * 0.8}s`,
      })),
    []
  );

  const elapsed = computeCalendarDuration(dates.startDate, now);
  const anniversary = computeNextAnniversary(dates.startDate, now);
  const customCountdown = dates.customDate ? computeCountdownTo(dates.customDate, now) : null;

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.startDate) {
      setError('Please pick your relationship start date.');
      return;
    }
    const startCheck = new Date(`${draft.startDate}T00:00:00`);
    if (Number.isNaN(startCheck.getTime())) {
      setError('Invalid start date.');
      return;
    }
    if (draft.customDate && !draft.customLabel.trim()) {
      setError('Please enter a label for your custom special date.');
      return;
    }

    const next = {
      startDate: draft.startDate,
      customLabel: draft.customLabel.trim() || 'Special Day',
      customDate: draft.customDate,
    };
    const res = saveToStorage(STORAGE_KEYS.SPECIAL_DATES, next);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setDates(next);
    setIsEditing(false);
    setError('');
  };

  const durationUnits = [
    { label: 'Years', value: String(elapsed.years).padStart(2, '0') },
    { label: 'Months', value: String(elapsed.months).padStart(2, '0') },
    { label: 'Days', value: String(elapsed.days).padStart(2, '0') },
    { label: 'Hours', value: String(elapsed.hours).padStart(2, '0') },
    { label: 'Minutes', value: String(elapsed.minutes).padStart(2, '0') },
    { label: 'Seconds', value: String(elapsed.seconds).padStart(2, '0') },
  ];

  return (
    <section id="counter" className="universe-section counter-section">
      <FloatingHearts count={10} />

      <div className="counter-stars-layer" aria-hidden="true">
        {floatingStars.map((s) => (
          <span
            key={s.id}
            className="counter-twinkle-star"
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
        eyebrow={`Start Date: ${formatPrettyDate(dates.startDate)}`}
        title="Every Second With You ❤️"
        subtitle="Sep 19, 2025... andha naal dhaan namma journey start aachu! 🥹❤️ Strangers-ah start aana namma story, innaiku evlo memories create pannirukku paaru! Namma journey-la innum neraya happy moments, laughter, understanding and beautiful memories create pannuvom. Every second is a new memory. Every day is another page in our story. 💜"
      />

      <div className="counter-center-heart">
        <GlowingHeart size={58} />
      </div>

      <div className="counter-toolbar">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            setDraft(dates);
            setError('');
            setIsEditing((prev) => !prev);
          }}
        >
          <Edit3 size={15} /> {isEditing ? 'Editor Close Pannu' : 'Special Dates Edit Pannu'}
        </button>
      </div>

      {isEditing && (
        <form className="glass-card counter-edit-form" onSubmit={handleSave}>
          <div className="counter-edit-grid">
            <div>
              <label className="story-label" htmlFor="start-date-input">
                Our Journey Start Date
              </label>
              <input
                id="start-date-input"
                type="date"
                className="cosmic-input"
                value={draft.startDate}
                onChange={(e) => setDraft((p) => ({ ...p, startDate: e.target.value }))}
              />
            </div>

            <div>
              <label className="story-label" htmlFor="custom-label-input">
                Special Milestone Label
              </label>
              <input
                id="custom-label-input"
                type="text"
                className="cosmic-input"
                placeholder="e.g. Next Trip Together"
                maxLength={50}
                value={draft.customLabel}
                onChange={(e) => setDraft((p) => ({ ...p, customLabel: e.target.value }))}
              />
            </div>

            <div>
              <label className="story-label" htmlFor="custom-date-input">
                Special Milestone Date
              </label>
              <input
                id="custom-date-input"
                type="date"
                className="cosmic-input"
                value={draft.customDate}
                onChange={(e) => setDraft((p) => ({ ...p, customDate: e.target.value }))}
              />
            </div>
          </div>

          {error && <p className="field-error">{error}</p>}

          <div className="counter-edit-actions">
            <button type="submit" className="btn btn-primary">
              <Check size={15} /> Save Dates
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setIsEditing(false);
                setError('');
              }}
            >
              <X size={15} /> Cancel
            </button>
          </div>
        </form>
      )}

      {/* Primary 6-unit Live Relationship Duration Counter */}
      <div className="glass-card counter-hero-panel">
        <span className="counter-panel-badge">
          <Clock size={14} /> Start Date: {formatPrettyDate(dates.startDate)} (19-09-2025)
        </span>
        <h3>Namma Journey Duration</h3>

        {elapsed.future ? (
          <p className="counter-note">Your chosen start date is in the future—counting up begins soon!</p>
        ) : (
          <div className="counter-six-grid">
            {durationUnits.map((unit) => (
              <div key={unit.label} className="digit-box is-featured">
                <span className="digit-value">{unit.value}</span>
                <span className="digit-label">{unit.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Glowing Timeline starting September 19, 2025 */}
        <div className="journey-glow-timeline" aria-label="Glowing timeline from September 19, 2025">
          <div className="timeline-endpoint">
            <span className="endpoint-dot is-start" />
            <span className="endpoint-date">19.09.2025</span>
            <span className="endpoint-sub">Universe Start</span>
          </div>
          <div className="timeline-glow-beam">
            <span className="beam-traveler" />
          </div>
          <div className="timeline-endpoint">
            <span className="endpoint-dot is-now" />
            <span className="endpoint-date">Innaiku &amp; Forever</span>
            <span className="endpoint-sub">Story Continues…</span>
          </div>
        </div>
      </div>

      {/* Anniversary & Custom Milestone Row */}
      <div className="counter-secondary-grid">
        <div className="glass-card counter-panel">
          <span className="counter-panel-badge">
            <CalendarHeart size={14} /> Anniversary Countdown
          </span>
          <h3>Adutha Anniversary Varaikkum</h3>

          {anniversary.isToday ? (
            <div className="anniversary-today-banner">
              <Sparkles size={20} />
              <span>Happy Anniversary! Innaiku namma special day! ❤️</span>
            </div>
          ) : (
            <div className="counter-digits-grid">
              <div className="digit-box">
                <span className="digit-value">{anniversary.days}</span>
                <span className="digit-label">Days</span>
              </div>
              <div className="digit-box">
                <span className="digit-value">{String(anniversary.hours).padStart(2, '0')}</span>
                <span className="digit-label">Hours</span>
              </div>
              <div className="digit-box">
                <span className="digit-value">{String(anniversary.minutes).padStart(2, '0')}</span>
                <span className="digit-label">Minutes</span>
              </div>
              <div className="digit-box">
                <span className="digit-value">{String(anniversary.seconds).padStart(2, '0')}</span>
                <span className="digit-label">Seconds</span>
              </div>
            </div>
          )}
        </div>

        {customCountdown && (
          <div className="glass-card counter-panel custom-milestone-panel">
            <span className="counter-panel-badge">
              <Sparkles size={14} /> Special Countdown
            </span>
            <h3>{dates.customLabel}</h3>
            <p className="milestone-strip-date">{formatPrettyDate(dates.customDate)}</p>

            {customCountdown.arrived ? (
              <span className="milestone-arrived">✨ Indha special day vandhuruchu! ✨</span>
            ) : (
              <div className="counter-digits-grid">
                <div className="digit-box">
                  <span className="digit-value">{customCountdown.days}</span>
                  <span className="digit-label">Days</span>
                </div>
                <div className="digit-box">
                  <span className="digit-value">
                    {String(customCountdown.hours).padStart(2, '0')}
                  </span>
                  <span className="digit-label">Hours</span>
                </div>
                <div className="digit-box">
                  <span className="digit-value">
                    {String(customCountdown.minutes).padStart(2, '0')}
                  </span>
                  <span className="digit-label">Minutes</span>
                </div>
                <div className="digit-box">
                  <span className="digit-value">
                    {String(customCountdown.seconds).padStart(2, '0')}
                  </span>
                  <span className="digit-label">Seconds</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <p className="counter-final-quote">
        19.09.2025 – The beginning of our little universe. And the story continues... ❤️🌙
      </p>
    </section>
  );
}
