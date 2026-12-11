import { RotateCcw, Sparkles } from 'lucide-react';
import GlowingHeart from '../common/GlowingHeart';
import './AnimeCoupleScene.css';

const SCENE_CONFIG = {
  'miss-me-stars': {
    buttonLabel: 'Thirumba Paaru ✨',
    message: 'Dooram irundhaalum en manasu un pakkathula dhaan irukku! Romba miss pannuren da 💗✨',
    badge: 'Starlight Connection',
    modeClass: 'scene-hug scene-miss-me',
  },
  'motivation-hug': {
    buttonLabel: 'Replay Hug 🫂',
    message: 'Unakku mudiyum da! Naan un pakkathula irukken. One step at a time. 🫂❤️',
    badge: 'Warm Motivation Hug',
    modeClass: 'scene-hug scene-motivation',
  },
  'happy-kiss': {
    buttonLabel: 'Replay Animation 😘',
    message:
      'Un happy days la mattum illa, un sad days layum naan kooda iruppen da! Un happiness enakkum happiness! Mwahhhh! 😘💗',
    badge: 'Sweet Cheek Kiss',
    modeClass: 'scene-kiss scene-happy',
  },
  'sad-hug': {
    buttonLabel: 'Replay Hug Animation 🫂',
    message: 'Oru hug kudukka mudinja, ippo unakku oru tight hug kuduthiruppen! 🫂💗',
    badge: 'Comforting Tight Hug',
    modeClass: 'scene-hug scene-sad',
  },
  'special-hug-kiss': {
    buttonLabel: 'Replay Animation 💖',
    message: 'Nee enkooda irukkura ovvoru naalum dhaan enakku special day, babyyyy! ❤️',
    badge: 'Special Day · Hug & Cheek Kiss',
    modeClass: 'scene-special-hug-kiss',
  },
};

function AnimeBoySvg({ isHappy }) {
  return (
    <svg viewBox="0 0 120 140" className="anime-char-svg" aria-hidden="true">
      {/* Hair back */}
      <ellipse cx="60" cy="46" rx="34" ry="30" fill="#231538" />
      {/* Neck & Hoodie body */}
      <rect x="49" y="76" width="22" height="14" rx="6" fill="#ffd9c4" />
      <path
        d="M28 134 C28 100 38 86 60 86 C82 86 92 100 92 134 Z"
        fill="#5b3ea8"
        stroke="#b99aff"
        strokeWidth="2"
      />
      {/* Hoodie strings */}
      <line x1="53" y1="92" x2="53" y2="112" stroke="#e9d8ff" strokeWidth="2" strokeLinecap="round" />
      <line x1="67" y1="92" x2="67" y2="112" stroke="#e9d8ff" strokeWidth="2" strokeLinecap="round" />
      {/* Face */}
      <circle cx="60" cy="54" r="27" fill="#ffe2cf" />
      {/* Fluffy front hair */}
      <path
        d="M32 50 C34 26 52 18 66 22 C82 22 90 36 88 50 C82 40 74 37 66 42 C58 34 46 37 32 50 Z"
        fill="#231538"
      />
      {/* Eyes */}
      {isHappy ? (
        <>
          <path d="M44 55 Q49 49 54 55" fill="none" stroke="#241338" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M66 55 Q71 49 76 55" fill="none" stroke="#241338" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="49" cy="55" rx="4.2" ry="5" fill="#241338" />
          <ellipse cx="71" cy="55" rx="4.2" ry="5" fill="#241338" />
          <circle cx="47.5" cy="53" r="1.5" fill="#ffffff" />
          <circle cx="69.5" cy="53" r="1.5" fill="#ffffff" />
        </>
      )}
      {/* Blush */}
      <ellipse cx="42" cy="63" rx="5.5" ry="3" fill="#ff8fab" opacity="0.5" />
      <ellipse cx="78" cy="63" rx="5.5" ry="3" fill="#ff8fab" opacity="0.5" />
      {/* Gentle smile */}
      <path d="M54 66 Q60 72 66 66" fill="none" stroke="#9d4d6b" strokeWidth="2.4" strokeLinecap="round" />
      {/* Extending hug arm */}
      <path
        className="char-arm-right"
        d="M78 96 Q98 96 104 106"
        fill="none"
        stroke="#7b5cd6"
        strokeWidth="12"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AnimeGirlSvg({ isKissing }) {
  return (
    <svg viewBox="0 0 120 140" className="anime-char-svg" aria-hidden="true">
      {/* Long wavy hair back */}
      <path
        d="M26 52 C22 86 24 114 34 126 L86 126 C96 114 98 86 94 52 C92 24 76 18 60 18 C44 18 28 24 26 52 Z"
        fill="#24143a"
      />
      {/* Cute Pink Bow */}
      <path d="M78 28 L94 20 L92 34 Z" fill="#f2a7d5" />
      <path d="M78 28 L88 40 L74 36 Z" fill="#f2a7d5" />
      <circle cx="80" cy="30" r="3.5" fill="#ffd6eb" />
      {/* Neck & Dress */}
      <rect x="49" y="76" width="22" height="14" rx="6" fill="#ffd9c4" />
      <path
        d="M28 134 C30 98 40 86 60 86 C80 86 90 98 92 134 Z"
        fill="#d66ba8"
        stroke="#f2a7d5"
        strokeWidth="2"
      />
      {/* Face */}
      <circle cx="60" cy="54" r="26.5" fill="#ffe4d3" />
      {/* Bangs */}
      <path
        d="M33 48 C38 28 54 22 68 25 C80 28 87 38 87 48 C78 39 68 38 60 44 C50 38 40 40 33 48 Z"
        fill="#24143a"
      />
      {/* Eyes */}
      {isKissing ? (
        <>
          <path d="M44 55 Q49 49 54 55" fill="none" stroke="#241338" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M66 55 Q71 49 76 55" fill="none" stroke="#241338" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="49" cy="55" rx="4.2" ry="5" fill="#241338" />
          <ellipse cx="71" cy="55" rx="4.2" ry="5" fill="#241338" />
          <circle cx="47.5" cy="53" r="1.5" fill="#ffffff" />
          <circle cx="69.5" cy="53" r="1.5" fill="#ffffff" />
        </>
      )}
      {/* Blush */}
      <ellipse cx="41" cy="63" rx="5.5" ry="3" fill="#ff7eb6" opacity="0.55" />
      <ellipse cx="79" cy="63" rx="5.5" ry="3" fill="#ff7eb6" opacity="0.55" />
      {/* Mouth */}
      {isKissing ? (
        <circle cx="52" cy="67" r="2.6" fill="#e05780" />
      ) : (
        <path d="M54 66 Q60 72 66 66" fill="none" stroke="#a64468" strokeWidth="2.4" strokeLinecap="round" />
      )}
      {/* Extending hug arm */}
      <path
        className="char-arm-left"
        d="M42 96 Q22 96 16 106"
        fill="none"
        stroke="#f2a7d5"
        strokeWidth="11"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function AnimeCoupleScene({ variant, replayCount, onReplay }) {
  const cfg = SCENE_CONFIG[variant];
  if (!cfg) return null;

  const isKiss = variant === 'happy-kiss' || variant === 'special-hug-kiss';
  const showMultipleKissMarks = variant === 'special-hug-kiss';

  return (
    <div key={`${variant}-${replayCount}`} className={`anime-scene-card ${cfg.modeClass}`}>
      <div className="anime-scene-badge">
        <Sparkles size={13} /> {cfg.badge}
      </div>

      <div className="anime-stage">
        {/* Sparkling purple stars & floating pink hearts */}
        <div className="scene-particles" aria-hidden="true">
          <span className="scene-heart h1">💗</span>
          <span className="scene-heart h2">💖</span>
          <span className="scene-heart h3">💗</span>
          <span className="scene-heart h4">💕</span>
          <span className="scene-sparkle s1">✦</span>
          <span className="scene-sparkle s2">✦</span>
          <span className="scene-sparkle s3">✦</span>
          <span className="scene-sparkle s4">✦</span>
        </div>

        {/* Soft glowing heart pulse above them */}
        <div className="scene-top-glow-heart">
          <GlowingHeart size={38} />
        </div>

        <div className="anime-characters-pair">
          <div className="anime-char char-boy">
            <AnimeBoySvg isHappy={isKiss} />
            {isKiss && (
              <span className="cheek-kiss-mark" aria-hidden="true">
                💋
              </span>
            )}
            {showMultipleKissMarks && (
              <span className="cheek-kiss-mark second-mark" aria-hidden="true">
                💋
              </span>
            )}
          </div>

          <div className="anime-char char-girl">
            <AnimeGirlSvg isKissing={isKiss} />
          </div>
        </div>
      </div>

      <p className="anime-tanglish-message">{cfg.message}</p>

      <button type="button" className="anime-replay-btn" onClick={onReplay}>
        <RotateCcw size={14} /> {cfg.buttonLabel}
      </button>
    </div>
  );
}
