import { useEffect, useRef } from 'react';
import './GalaxyBackground.css';

/**
 * Full-screen layered galaxy backdrop featuring an animated HTML5 canvas
 * (twinkling stars, glowing stardust particles, shooting stars) plus CSS nebula
 * clouds and floating planets. Accelerates and brightens during `warpMode`.
 */
export default function GalaxyBackground({ warpMode = false, brightMode = false }) {
  const canvasRef = useRef(null);
  const warpRef = useRef(warpMode);

  useEffect(() => {
    warpRef.current = warpMode;
  }, [warpMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const STAR_COUNT = Math.min(220, Math.floor((width * height) / 7000) + 90);
    const palette = ['#FFFFFF', '#E9D8FF', '#F2A7D5', '#B99AFF', '#F6D365'];

    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: Math.random() * 0.9 + 0.1,
      radius: Math.random() * 1.8 + 0.5,
      twinkleSpeed: Math.random() * 0.025 + 0.008,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const particles = Array.from({ length: 28 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -Math.random() * 0.35 - 0.1,
      radius: Math.random() * 2.5 + 1.2,
      alpha: Math.random() * 0.45 + 0.2,
      color: Math.random() > 0.5 ? 'rgba(242, 167, 213,' : 'rgba(185, 154, 255,',
    }));

    let shootingStar = null;
    let nextShootTime = performance.now() + 2600;

    const render = (now) => {
      const isWarp = warpRef.current;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Stars
      for (const s of stars) {
        s.phase += s.twinkleSpeed * (isWarp ? 2.4 : 1);
        const twinkle = 0.45 + 0.55 * Math.sin(s.phase);

        if (isWarp) {
          const dx = s.x - cx;
          const dy = s.y - cy;
          const speed = 0.035 * s.z + 0.015;
          const prevX = s.x;
          const prevY = s.y;
          s.x += dx * speed;
          s.y += dy * speed;

          ctx.strokeStyle = s.color;
          ctx.globalAlpha = Math.min(1, twinkle + 0.25);
          ctx.lineWidth = s.radius * 1.1;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          if (s.x < -20 || s.x > width + 20 || s.y < -20 || s.y > height + 20) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.random() * 80 + 10;
            s.x = cx + Math.cos(angle) * dist;
            s.y = cy + Math.sin(angle) * dist;
          }
        } else {
          s.y -= 0.08 * s.z;
          if (s.y < -4) {
            s.y = height + 4;
            s.x = Math.random() * width;
          }
          ctx.globalAlpha = twinkle;
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Glowing stardust particles
      for (const p of particles) {
        p.x += p.vx * (isWarp ? 4 : 1);
        p.y += p.vy * (isWarp ? 4 : 1);
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.globalAlpha = 1;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.radius * 4);
        grad.addColorStop(0, `${p.color} ${p.alpha})`);
        grad.addColorStop(1, `${p.color} 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle shooting star
      if (!shootingStar && now > nextShootTime) {
        shootingStar = {
          x: Math.random() * width * 0.7 + width * 0.1,
          y: Math.random() * height * 0.35,
          vx: 11 + Math.random() * 5,
          vy: 4 + Math.random() * 3,
          life: 1,
        };
        nextShootTime = now + 4500 + Math.random() * 5500;
      }

      if (shootingStar) {
        ctx.globalAlpha = shootingStar.life;
        const tailX = shootingStar.x - shootingStar.vx * 6;
        const tailY = shootingStar.y - shootingStar.vy * 6;
        const grad = ctx.createLinearGradient(shootingStar.x, shootingStar.y, tailX, tailY);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.4, '#F2A7D5');
        grad.addColorStop(1, 'transparent');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 0.03;
        if (shootingStar.life <= 0) shootingStar = null;
      }

      ctx.globalAlpha = 1;
      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animId) window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      className={`galaxy-backdrop ${brightMode ? 'is-bright' : ''} ${warpMode ? 'is-warp' : ''}`}
      aria-hidden="true"
    >
      <div className="galaxy-nebula nebula-1" />
      <div className="galaxy-nebula nebula-2" />
      <div className="galaxy-nebula nebula-3" />

      <div className="galaxy-planet planet-lavender" />
      <div className="galaxy-planet planet-ringed">
        <span className="planet-ring" />
      </div>
      <div className="galaxy-planet planet-gold" />

      <canvas ref={canvasRef} className="galaxy-canvas" />
    </div>
  );
}
