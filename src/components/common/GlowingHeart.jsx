import './GlowingHeart.css';

export default function GlowingHeart({ size = 54, className = '' }) {
  return (
    <span
      className={`glowing-heart-wrap ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="glowing-heart-svg">
        <defs>
          <linearGradient id="galaxyHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#B99AFF" />
            <stop offset="55%" stopColor="#F2A7D5" />
            <stop offset="100%" stopColor="#F6D365" />
          </linearGradient>
        </defs>
        <path
          d="M32 56.5C32 56.5 8 40.4 8 23.2C8 14.5 14.9 8.5 22.8 8.5C27.5 8.5 30.6 11.1 32 13.7C33.4 11.1 36.5 8.5 41.2 8.5C49.1 8.5 56 14.5 56 23.2C56 40.4 32 56.5 32 56.5Z"
          fill="url(#galaxyHeartGrad)"
        />
      </svg>
    </span>
  );
}
