import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import GalaxyBackground from '../components/common/GalaxyBackground';
import Navbar, { UNIVERSE_NAV_ITEMS } from '../components/common/Navbar';
import WelcomeSection from '../components/sections/WelcomeSection';
import ProfileSection from '../components/sections/ProfileSection';
import StorySection from '../components/sections/StorySection';
import MemoryBookSection from '../components/sections/MemoryBookSection';
import OpenWhenSection from '../components/sections/OpenWhenSection';
import ReasonsSection from '../components/sections/ReasonsSection';
import UniverseMapSection from '../components/sections/UniverseMapSection';
import CounterSection from '../components/sections/CounterSection';
import SurprisesSection from '../components/sections/SurprisesSection';
import ForeverNotesSection from '../components/sections/ForeverNotesSection';
import './UniversePage.css';

export default function UniversePage({ initialSection }) {
  const { section } = useParams();
  const targetSection = section || initialSection;
  const [activeSection, setActiveSection] = useState(targetSection || 'welcome');

  const scrollToSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Scroll to route parameter section on initial load or direct route visit
  useEffect(() => {
    if (targetSection && UNIVERSE_NAV_ITEMS.some((i) => i.id === targetSection)) {
      const timer = window.setTimeout(() => scrollToSection(targetSection), 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [targetSection, scrollToSection]);

  // Highlight active section while scrolling
  useEffect(() => {
    const ids = UNIVERSE_NAV_ITEMS.map((i) => i.id);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => b.intersectionRatio - a.intersectionRatio);
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="universe-page-shell">
      <GalaxyBackground />
      <Navbar activeSection={activeSection} onSelectSection={scrollToSection} />

      <main className="universe-main-content">
        <WelcomeSection onBeginJourney={() => scrollToSection('story')} />
        <div className="section-divider" aria-hidden="true" />
        <ProfileSection />
        <div className="section-divider" aria-hidden="true" />
        <StorySection />
        <div className="section-divider" aria-hidden="true" />
        <MemoryBookSection />
        <div className="section-divider" aria-hidden="true" />
        <OpenWhenSection />
        <div className="section-divider" aria-hidden="true" />
        <ReasonsSection />
        <div className="section-divider" aria-hidden="true" />
        <UniverseMapSection />
        <div className="section-divider" aria-hidden="true" />
        <CounterSection />
        <div className="section-divider" aria-hidden="true" />
        <SurprisesSection />
        <div className="section-divider" aria-hidden="true" />
        <ForeverNotesSection onBackToTop={() => scrollToSection('welcome')} />
      </main>
    </div>
  );
}
