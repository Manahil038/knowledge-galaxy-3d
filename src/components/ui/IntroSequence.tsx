import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, ChevronRight } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { audioService } from '../../services/audioService';
import './IntroSequence.css';

// ── Cluster card data ─────────────────────────────────────
const CLUSTERS = [
  {
    id: 'computer-science',
    blackHoleId: 'bh-formal',
    emoji: '∑',
    name: 'Logic & Math',
    color: '#60A5FA',
    glow: 'rgba(59, 130, 246, 0.18)',
    shadow: 'rgba(59, 130, 246, 0.3)',
    description:
      'The architecture of precise thought — from the abstract symmetry of algebra to the step-by-step machinery of modern computing.',
    topics: ['Mathematics', 'Algorithms', 'Data Science', 'Computer Science', 'Statistics'],
  },
  {
    id: 'space',
    blackHoleId: 'bh-natural',
    emoji: '⚛',
    name: 'Universe & Life',
    color: '#A78BFA',
    glow: 'rgba(139, 92, 246, 0.18)',
    shadow: 'rgba(139, 92, 246, 0.3)',
    description:
      'From quarks to cosmos — the physical laws that govern matter, energy, time, and the extraordinary emergence of life.',
    topics: ['Physics', 'Biology', 'Chemistry', 'Astronomy', 'Quantum Mechanics'],
  },
  {
    id: 'philosophy',
    blackHoleId: 'bh-humanities',
    emoji: '✦',
    name: 'Arts & Ideas',
    color: '#FCD34D',
    glow: 'rgba(245, 158, 11, 0.18)',
    shadow: 'rgba(245, 158, 11, 0.28)',
    description:
      'Human civilisation told through philosophy, art, stories, history, and the music that shapes how we understand ourselves.',
    topics: ['Philosophy', 'History', 'Literature', 'Art', 'Music & Theater'],
  },
];

// ── Helpers ───────────────────────────────────────────────
function fadeUpVariant(delay: number) {
  return {
    hidden: { opacity: 0, y: 28, filter: 'blur(8px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { duration: 0.85, delay, ease: 'easeOut' as const },
    },
  };
}

function cardVariant(i: number) {
  return {
    hidden: { opacity: 0, y: 40, scale: 0.96 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.7, delay: 0.6 + i * 0.14, ease: 'easeOut' as const },
    },
  };
}

// ── Component ─────────────────────────────────────────────
export function IntroSequence() {
  const { completeIntro, selectNode, setActiveDomain, toggleSound, soundEnabled, soundVolume, setSoundVolume } =
    useKnowledgeStore();

  const [ready, setReady] = useState(false);

  // Stagger hero entrance after mount
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : 400;
    const t = setTimeout(() => setReady(true), delay);
    return () => clearTimeout(t);
  }, []);

  // Enter the galaxy — called directly from user click (inside gesture window)
  const handleEnter = (withSound: boolean, clusterId?: string, blackHoleId?: string) => {
    if (withSound) {
      if (!soundEnabled) toggleSound();
      // Start audio DIRECTLY here — we ARE inside the user gesture click
      audioService.startAmbientHum();
    } else {
      if (soundEnabled) toggleSound();
      audioService.stopAmbientHum();
    }

    completeIntro();

    if (clusterId && blackHoleId) {
      setActiveDomain(clusterId);
      selectNode(blackHoleId);
    }
  };

  // Volume knob change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setSoundVolume(v);
    audioService.updateVolume(v);
  };

  // Sound preview toggle on homepage — start/stop directly within user gesture
  const handleSoundToggle = () => {
    if (soundEnabled) {
      toggleSound();
      audioService.stopAmbientHum();
    } else {
      toggleSound();
      audioService.startAmbientHum();
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="intro-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Cosmic dust */}
        <div className="intro-dust" aria-hidden="true" />

        {/* Scroll container */}
        <div className="intro-scroll">

          {/* ── Hero ── */}
          <div className="intro-hero">
            {/* Orbital logo */}
            {ready && (
              <motion.div
                className="intro-logo"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                aria-hidden="true"
              >
                <div className="intro-logo-ring intro-logo-ring-1" />
                <div className="intro-logo-ring intro-logo-ring-2" />
                <div className="intro-logo-ring intro-logo-ring-3" />
                <div className="intro-logo-core" />
              </motion.div>
            )}

            <motion.h1
              className="intro-title"
              variants={fadeUpVariant(0.2)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
            >
              Knowledge Galaxy
            </motion.h1>

            <motion.p
              className="intro-tagline"
              variants={fadeUpVariant(0.42)}
              initial="hidden"
              animate={ready ? 'visible' : 'hidden'}
            >
              An interactive cosmos of ideas — explore science, mathematics, art, and philosophy
              orbiting three gravitational centres of human knowledge.
            </motion.p>
          </div>

          {/* ── Cluster Cards ── */}
          <div className="intro-clusters" role="list">
            {CLUSTERS.map((cluster, i) => (
              <motion.article
                key={cluster.id}
                className="cluster-card"
                style={{
                  '--card-color': cluster.color,
                  '--card-glow': cluster.glow,
                  '--card-shadow': cluster.shadow,
                } as React.CSSProperties}
                variants={cardVariant(i)}
                initial="hidden"
                animate={ready ? 'visible' : 'hidden'}
                role="listitem"
              >
                {/* Header */}
                <div className="cluster-card-header">
                  <div className="cluster-icon" aria-hidden="true">
                    {cluster.emoji}
                  </div>
                  <span className="cluster-name">{cluster.name}</span>
                </div>

                {/* Description */}
                <p className="cluster-desc">{cluster.description}</p>

                {/* Topic tags */}
                <div className="cluster-topics" aria-label={`Topics in ${cluster.name}`}>
                  {cluster.topics.map((topic) => (
                    <span key={topic} className="cluster-topic-tag">
                      {topic}
                    </span>
                  ))}
                </div>

                {/* Dive-in button */}
                <button
                  className="cluster-cta"
                  onClick={() => handleEnter(soundEnabled, cluster.id, cluster.blackHoleId)}
                  aria-label={`Explore ${cluster.name}`}
                  id={`cluster-enter-${cluster.id}`}
                >
                  <span>Dive into {cluster.name}</span>
                  <ChevronRight size={15} className="cluster-cta-arrow" />
                </button>
              </motion.article>
            ))}
          </div>

          {/* ── Entry CTAs + Audio ── */}
          <motion.div
            className="intro-actions"
            variants={fadeUpVariant(0.9)}
            initial="hidden"
            animate={ready ? 'visible' : 'hidden'}
          >
            {/* Main entry buttons */}
            <div className="intro-enter-row">
              <button
                className="intro-enter-btn primary"
                onClick={() => handleEnter(true)}
                id="enter-with-audio"
              >
                <Volume2 size={16} />
                <span>Enter with Audio</span>
              </button>
              <button
                className="intro-enter-btn ghost"
                onClick={() => handleEnter(false)}
                id="enter-silent"
              >
                <VolumeX size={16} />
                <span>Enter Silently</span>
              </button>
            </div>

            {/* Audio control strip */}
            <div className="intro-audio-strip">
              <span className="intro-audio-label">Sound</span>
              <button
                className={`intro-audio-btn${soundEnabled ? ' active' : ''}`}
                onClick={handleSoundToggle}
                aria-label={soundEnabled ? 'Mute preview' : 'Unmute preview'}
                id="intro-sound-toggle"
              >
                {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundVolume}
                onChange={handleVolumeChange}
                className="intro-volume-slider"
                aria-label="Volume"
                id="intro-volume"
              />
              <span className="intro-audio-label" style={{ minWidth: '2.5rem', textAlign: 'right' }}>
                {Math.round(soundVolume * 100)}%
              </span>
            </div>

            <p className="intro-hint">
              Drag · Scroll · Click any node to explore — AI assistant included
            </p>
          </motion.div>

        </div>
      </motion.div>
    </AnimatePresence>
  );
}
