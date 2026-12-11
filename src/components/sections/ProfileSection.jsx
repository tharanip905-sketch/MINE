import { CalendarHeart, Sparkles } from 'lucide-react';
import { useUniverse } from '../../context/UniverseContext';
import GlowingHeart from '../common/GlowingHeart';
import './ProfileSection.css';

const FIXED_PROFILE_PHOTO = '/images/profile-couple.jpg';

export default function ProfileSection() {
  const { session } = useUniverse();
  const member1 = session?.member1 || 'Thara';
  const member2 = session?.member2 || 'Thiru';

  return (
    <section id="profile" className="universe-section profile-section">
      <div className="glass-card profile-cosmos-card">
        <span className="profile-eyebrow">
          <Sparkles size={14} /> Couple Profile
        </span>

        <h2 className="profile-heading">Our Little Universe 💜</h2>

        <div className="profile-avatar-stage">
          {/* Subtle floating stars and tiny hearts around the photo */}
          <span className="orbit-charm c-star-1" aria-hidden="true">✦</span>
          <span className="orbit-charm c-heart-1" aria-hidden="true">♥</span>
          <span className="orbit-charm c-star-2" aria-hidden="true">✦</span>
          <span className="orbit-charm c-heart-2" aria-hidden="true">💗</span>
          <span className="orbit-charm c-star-3" aria-hidden="true">✦</span>
          <span className="orbit-charm c-heart-3" aria-hidden="true">♥</span>

          <div className="profile-photo-halo">
            <img
              src={FIXED_PROFILE_PHOTO}
              alt={`${member1} and ${member2}`}
              className="profile-couple-photo"
            />
          </div>

          <span className="profile-glow-heart" aria-hidden="true">
            <GlowingHeart size={36} />
          </span>
        </div>

        <h3 className="profile-couple-names">
          {member1} &amp; {member2}
        </h3>

        <div className="profile-date-pill">
          <CalendarHeart size={15} />
          <span>19 September 2025</span>
        </div>

        <p className="profile-tagline">Two names, one beautiful journey. ❤️</p>
      </div>
    </section>
  );
}
