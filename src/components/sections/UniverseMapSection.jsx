import { useState } from 'react';
import { Sparkles, Send, Heart } from 'lucide-react';
import { GALAXY_NODES } from '../../data/galaxyNodes';
import { useUniverse } from '../../context/UniverseContext';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from '../../utils/storage';
import SectionHeader from '../common/SectionHeader';
import GlowingHeart from '../common/GlowingHeart';
import './UniverseMapSection.css';

export default function UniverseMapSection() {
  const { session } = useUniverse();
  const [selectedNode, setSelectedNode] = useState(GALAXY_NODES[0]);
  const [heartBursts, setHeartBursts] = useState([]);
  const [wishInput, setWishInput] = useState('');
  const [wishes, setWishes] = useState(() => loadFromStorage(STORAGE_KEYS.WISHES, []));
  const [shootingWish, setShootingWish] = useState(false);

  const handleStageClick = (e) => {
    // Only spawn burst when clicking background space, not buttons
    if (e.target.closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setHeartBursts((prev) => [...prev.slice(-10), { id, x, y }]);
    window.setTimeout(() => {
      setHeartBursts((prev) => prev.filter((b) => b.id !== id));
    }, 1100);
  };

  const handleLaunchWish = (e) => {
    e.preventDefault();
    const trimmed = wishInput.trim();
    if (trimmed.length < 3) return;
    const nextWishes = [{ id: Date.now(), text: trimmed }, ...wishes].slice(0, 6);
    setWishes(nextWishes);
    saveToStorage(STORAGE_KEYS.WISHES, nextWishes);
    setWishInput('');
    setShootingWish(true);
    window.setTimeout(() => setShootingWish(false), 1400);
  };

  return (
    <section id="galaxy" className="universe-section galaxy-map-section">
      <SectionHeader
        eyebrow="Chapter VI · Cosmic Centerpiece"
        title="You're My Universe"
        subtitle="Tap each orbiting planet to read its secret, or click anywhere in the sky to scatter stardust hearts."
      />

      <div className="galaxy-map-layout">
        <div
          className="glass-card interactive-cosmos-stage"
          onClick={handleStageClick}
          role="region"
          aria-label="Interactive galaxy orbit map"
        >
          {shootingWish && <span className="wish-shooting-star" aria-hidden="true" />}

          {heartBursts.map((burst) => (
            <span
              key={burst.id}
              className="tap-heart-burst"
              style={{ left: burst.x, top: burst.y }}
              aria-hidden="true"
            >
              ♥
            </span>
          ))}

          {/* Orbit rings */}
          {GALAXY_NODES.map((node) => (
            <div
              key={`${node.id}-ring`}
              className="cosmos-orbit-ring"
              style={{
                width: node.orbitRadius * 2,
                height: node.orbitRadius * 2,
              }}
              aria-hidden="true"
            />
          ))}

          {/* Central Glowing Heart Sun */}
          <div className="cosmos-center-core">
            <GlowingHeart size={52} />
            <span className="cosmos-core-names">
              {session?.member1} ♥ {session?.member2}
            </span>
          </div>

          {/* Orbiting Interactive Planets */}
          {GALAXY_NODES.map((node) => {
            const rad = (node.angle * Math.PI) / 180;
            const offsetX = Math.cos(rad) * node.orbitRadius;
            const offsetY = Math.sin(rad) * node.orbitRadius;
            const isSelected = selectedNode.id === node.id;

            return (
              <button
                key={node.id}
                type="button"
                className={`cosmos-planet-btn ${isSelected ? 'is-selected' : ''}`}
                style={{
                  width: node.size,
                  height: node.size,
                  background: `radial-gradient(circle at 30% 30%, #ffffff, ${node.color} 68%, #1a0b38)`,
                  boxShadow: `0 0 26px ${node.glow}`,
                  transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))`,
                }}
                onClick={() => setSelectedNode(node)}
                aria-label={`Explore ${node.name}`}
              >
                <span className="planet-tooltip">{node.name}</span>
              </button>
            );
          })}
        </div>

        <div className="galaxy-side-panel">
          <div className="glass-card planet-detail-card">
            <span className="planet-detail-eyebrow">
              <Sparkles size={14} /> {selectedNode.subtitle}
            </span>
            <h3 className="planet-detail-title">{selectedNode.name}</h3>
            <p className="planet-detail-message">“{selectedNode.message}”</p>
            <div className="planet-pills">
              {GALAXY_NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  className={`planet-selector-pill ${selectedNode.id === node.id ? 'is-active' : ''}`}
                  onClick={() => setSelectedNode(node)}
                >
                  {node.name}
                </button>
              ))}
            </div>
          </div>

          <form className="glass-card wish-launcher-card" onSubmit={handleLaunchWish}>
            <h4>
              <Heart size={16} /> Send a Shooting Star Wish
            </h4>
            <div className="wish-input-row">
              <input
                type="text"
                className="cosmic-input"
                placeholder="Whisper a wish for us…"
                value={wishInput}
                maxLength={100}
                onChange={(e) => setWishInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" aria-label="Launch wish">
                <Send size={15} />
              </button>
            </div>

            {wishes.length > 0 && (
              <ul className="wish-history-list">
                {wishes.map((w) => (
                  <li key={w.id}>✦ {w.text}</li>
                ))}
              </ul>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
