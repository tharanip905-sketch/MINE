import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import GalaxyBackground from '../components/common/GalaxyBackground';
import GlowingHeart from '../components/common/GlowingHeart';
import './NotFoundPage.css';

export default function NotFoundPage() {
  return (
    <div className="not-found-root">
      <GalaxyBackground />
      <main className="glass-card not-found-card">
        <GlowingHeart size={56} />
        <h1>Lost Among the Stars</h1>
        <p>This corner of space hasn&apos;t been charted yet. Let&apos;s bring you back home.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} /> Return to Galaxy Gate
        </Link>
      </main>
    </div>
  );
}
