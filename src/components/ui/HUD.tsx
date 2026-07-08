import { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  ChevronRight,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Home,
  SkipBack,
  SkipForward,
  Settings,
} from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { audioService, TRACKS } from '../../services/audioService';
import { domains } from '../../data/knowledgeGraph';
import './HUD.css';

export function HUD() {
  const {
    nodes,
    activeDomainId,
    setActiveDomain,
    discoveredNodeIds,
    toggleSearch,
    toggleAI,
    selectedNodeId,
    selectNode,
    aiOpen,
    soundEnabled,
    toggleSound,
    soundVolume,
    setSoundVolume,
    orbitsPaused,
    toggleOrbits,
    setIntroComplete,
    musicPlaying,
    currentTrackIndex,
    musicVolume,
    toggleMusic,
    setCurrentTrackIndex,
    setMusicVolume,
    cinemaMode,
    setCinemaMode,
    graphicsTier,
    setGraphicsTier,
    postProcessingEnabled,
    setPostProcessingEnabled,
  } = useKnowledgeStore();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalNodes = nodes.length;
  const discoveredCount = discoveredNodeIds.size;
  const progress = Math.round((discoveredCount / totalNodes) * 100);

  const activeDomain = useMemo(
    () => domains.find((d) => d.id === activeDomainId),
    [activeDomainId]
  );

  // Recursive path resolver for the Selected Node breadcrumb trail
  const breadcrumbTrail = useMemo(() => {
    if (!selectedNodeId) return [];
    const path = [];
    let current = nodes.find((n) => n.id === selectedNodeId);
    while (current) {
      path.unshift(current);
      const parentId = current.parentId;
      current = parentId ? nodes.find((n) => n.id === parentId) : undefined;
    }
    return path;
  }, [selectedNodeId, nodes]);

  return (
    <div className="hud-container no-select">
      {/* Top Bar */}
      <motion.div
        className="hud-top"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Brand Logo — animated orbital CSS icon */}
        <div
          className="hud-brand"
          onClick={() => { selectNode(null); setActiveDomain(null); setIntroComplete(false); }}
          style={{ cursor: 'pointer' }}
          title="Back to Home"
          role="button"
          aria-label="Return to homepage"
        >
          <div className="hud-logo-container" aria-hidden="true">
            <div className="hud-logo-core" />
            <div className="hud-logo-ring hud-logo-ring-1" />
            <div className="hud-logo-ring hud-logo-ring-2" />
            <div className="hud-logo-ring hud-logo-ring-3" />
          </div>
          <span className="hud-brand-text">Knowledge Galaxy</span>
        </div>

        {/* Domain Filters */}
        <div className="hud-domains">
          <button
            className={`hud-domain-pill ${!activeDomainId ? 'active' : ''}`}
            onClick={() => {
              setActiveDomain(null);
              selectNode(null);
            }}
          >
            All
          </button>
          {domains.map((domain) => (
            <button
              key={domain.id}
              className={`hud-domain-pill ${activeDomainId === domain.id ? 'active' : ''}`}
              onClick={() => {
                const nextDomainId = activeDomainId === domain.id ? null : domain.id;
                setActiveDomain(nextDomainId);
                if (nextDomainId) {
                  const bhNodeMap: Record<string, string> = {
                    'computer-science': 'bh-formal',
                    'space': 'bh-natural',
                    'philosophy': 'bh-humanities',
                  };
                  selectNode(bhNodeMap[nextDomainId]);
                } else {
                  selectNode(null);
                }
              }}
              style={
                {
                  '--pill-color': domain.color,
                  '--pill-glow': domain.glowColor,
                } as React.CSSProperties
              }
            >
              <span
                className="hud-domain-dot"
                style={{ background: domain.color }}
              />
              {domain.name}
            </button>
          ))}
        </div>

        {/* Action controls */}
        <div className="hud-actions">
          {/* Small integrated Music Player Pill */}
          <div className="hud-music-group" style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            background: 'rgba(7, 11, 26, 0.4)', 
            borderRadius: '20px', 
            padding: '4px 10px 4px 6px', 
            border: '1px solid rgba(147, 197, 253, 0.05)',
            boxShadow: '0 0 10px rgba(0, 0, 0, 0.2)',
            transition: 'all 0.3s ease'
          }}>
            {/* Spinning Disc Cover */}
            <div 
              className={`hud-music-disc ${musicPlaying ? 'playing' : ''}`} 
              style={{ 
                position: 'relative',
                width: '24px', 
                height: '24px', 
                borderRadius: '50%', 
                overflow: 'hidden',
                flexShrink: 0,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer'
              }}
              title={`${TRACKS[currentTrackIndex]?.name} - ${TRACKS[currentTrackIndex]?.artist}`}
            >
              <img 
                src={TRACKS[currentTrackIndex]?.cover} 
                alt="Cover" 
                style={{ 
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover',
                  animation: musicPlaying ? 'hud-disc-spin 10s linear infinite' : 'none'
                }} 
              />
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
              <button
                className="hud-music-btn"
                onClick={() => {
                  const prevIdx = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
                  setCurrentTrackIndex(prevIdx);
                }}
                title="Previous Track"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.6)',
                  cursor: 'pointer',
                  padding: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'color 0.2s ease'
                }}
              >
                <SkipBack size={12} />
              </button>

              <button
                className="hud-music-btn"
                onClick={toggleMusic}
                title={musicPlaying ? "Pause Music" : "Play Music"}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  padding: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'transform 0.2s ease'
                }}
              >
                {musicPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
              </button>

              <button
                className="hud-music-btn"
                onClick={() => {
                  const nextIdx = (currentTrackIndex + 1) % TRACKS.length;
                  setCurrentTrackIndex(nextIdx);
                }}
                title="Next Track"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.6)',
                  cursor: 'pointer',
                  padding: '3px',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'color 0.2s ease'
                }}
              >
                <SkipForward size={12} />
              </button>
            </div>

            {/* Volume Control */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', borderLeft: '1px solid rgba(255,255,255,0.08)', paddingLeft: '6px' }}>
              {musicVolume === 0 ? <VolumeX size={12} style={{ color: 'rgba(255,255,255,0.4)' }} /> : <Volume2 size={12} style={{ color: 'rgba(255,255,255,0.6)' }} />}
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicVolume}
                onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                style={{
                  width: '45px',
                  height: '3px',
                  background: 'rgba(255,255,255,0.15)',
                  borderRadius: '2px',
                  outline: 'none',
                  cursor: 'pointer',
                  accentColor: 'var(--star-blue)',
                  border: 'none',
                }}
                title="Music Volume"
              />
            </div>
          </div>

          {/* Sound Toggle & Slider Group */}
          <div className="hud-sound-group" style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(7, 11, 26, 0.4)', borderRadius: '10px', paddingRight: soundEnabled ? '10px' : '0px', border: '1px solid rgba(147, 197, 253, 0.05)', transition: 'all 0.3s ease' }}>
            <button
              className={`btn-icon ${soundEnabled ? 'active' : ''}`}
              onClick={() => {
                if (soundEnabled) {
                  toggleSound();
                  audioService.stopAmbientHum();
                } else {
                  toggleSound();
                  audioService.startAmbientHum();
                }
              }}
              aria-label="Toggle Sound"
              title={soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
              style={{ border: 'none', background: 'transparent' }}
            >
              {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            
            {soundEnabled && (
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                className="hud-volume-slider"
                title="Adjust Volume"
                style={{
                  width: '60px',
                  height: '3px',
                  background: 'rgba(255,255,255,0.15)',
                  borderRadius: '2px',
                  outline: 'none',
                  cursor: 'pointer',
                  accentColor: 'var(--star-gold)',
                  border: 'none',
                }}
              />
            )}
          </div>

          {/* Orbit Pause Toggle */}
          <button
            className={`btn-icon ${orbitsPaused ? 'active' : ''}`}
            onClick={toggleOrbits}
            aria-label="Pause Orbits"
            title={orbitsPaused ? 'Resume Orbit Motion' : 'Freeze Orbit Motion'}
          >
            {orbitsPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>

          {/* Search Trigger */}
          <button
            className="btn-icon"
            onClick={toggleSearch}
            aria-label="Search knowledge"
            title="Search Graph"
          >
            <Search size={18} />
          </button>

          {/* AI Guide Chat Toggle */}
          <button
            className={`btn-icon ${aiOpen ? 'active' : ''}`}
            onClick={toggleAI}
            aria-label="AI Explorer"
            title="AI Guide Chat"
          >
            <Sparkles size={18} />
          </button>

          {/* Settings Trigger */}
          <div className="hud-settings-wrapper" ref={settingsRef}>
            <button
              className={`btn-icon ${settingsOpen ? 'active' : ''}`}
              onClick={() => setSettingsOpen(!settingsOpen)}
              aria-label="Graphics & Performance Settings"
              title="Graphics & Performance Settings"
            >
              <Settings size={18} />
            </button>
            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  className="hud-settings-dropdown glass-panel-popup"
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                >
                  <div className="settings-header">
                    <h4>Performance Settings</h4>
                  </div>
                  <div className="settings-section">
                    <label className="settings-label">Graphics Quality</label>
                    <div className="preset-selector-group">
                      {(['low', 'medium', 'high'] as const).map((tier) => (
                        <button
                          key={tier}
                          className={`preset-btn ${graphicsTier === tier ? 'active' : ''}`}
                          onClick={() => setGraphicsTier(tier)}
                        >
                          {tier.charAt(0).toUpperCase() + tier.slice(1)}
                        </button>
                      ))}
                    </div>
                    <p className="settings-help-text">
                      {graphicsTier === 'low' && 'Optimized for integrated or older graphics. Active particle counts are scaled down and far-away elements are culled for smooth frames.'}
                      {graphicsTier === 'medium' && 'Balanced experience. Gaseous nebulae and star counts are slightly optimized while preserving details.'}
                      {graphicsTier === 'high' && 'Full fidelity. Ultra high definition shaders, full particle counts, and all visual layers active.'}
                    </p>
                  </div>
                  <div className="settings-section" style={{ marginBottom: 0, borderBottom: 'none', paddingBottom: 0 }}>
                    <div className="toggle-setting-row">
                      <div className="toggle-setting-text">
                        <label className="settings-label">Post-Processing</label>
                        <p className="settings-help-text">Cinematic glow & bloom. Disable for a major performance boost.</p>
                      </div>
                      <button
                        className={`toggle-switch ${postProcessingEnabled ? 'active' : ''}`}
                        onClick={() => setPostProcessingEnabled(!postProcessingEnabled)}
                        aria-label="Toggle Post Processing"
                      >
                        <div className="toggle-slider" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>

      {/* breadcrumb Navigation Trail */}
      <AnimatePresence>
        {selectedNodeId && breadcrumbTrail.length > 0 && (
          <motion.div
            className="hud-breadcrumb glass-panel-subtle"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <button
              className="breadcrumb-home"
              onClick={() => selectNode(null)}
              aria-label="Galaxy Home"
            >
              <Home size={13} />
            </button>
            
            {breadcrumbTrail.map((item, idx) => (
              <div key={item.id} className="breadcrumb-segment">
                <ChevronRight size={12} className="breadcrumb-divider" />
                <button
                  className={`breadcrumb-node-btn ${
                    idx === breadcrumbTrail.length - 1 ? 'active' : ''
                  }`}
                  onClick={() => selectNode(item.id)}
                  style={{ '--breadcrumb-accent': item.color } as React.CSSProperties}
                  disabled={idx === breadcrumbTrail.length - 1}
                >
                  {item.name}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Status panel */}
      <motion.div
        className="hud-bottom"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Discovery Progress bar */}
        <div className="hud-progress">
          <div className="hud-progress-bar">
            <motion.div
              className="hud-progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1.5, delay: 1, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <span className="hud-progress-text">
            {discoveredCount}/{totalNodes} concepts explored
          </span>
        </div>

        {/* Current domain description */}
        <AnimatePresence mode="wait">
          {activeDomain && (
            <motion.div
              key={activeDomain.id}
              className="hud-domain-info"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <span
                className="hud-domain-dot"
                style={{ background: activeDomain.color }}
              />
              <span className="text-caption">{activeDomain.description}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation hint + Zen mode toggle */}
        <div className="hud-hint text-caption" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span>Drag to orbit · Scroll to zoom · Click to explore</span>
          <span style={{opacity:0.45}}>· Shift=slow · Ctrl=pan · R=home · F=focus · Z=zen</span>
          {/* Zen mode button — minimal, premium */}
          <button
            onClick={() => setCinemaMode(!cinemaMode)}
            title={cinemaMode ? 'Exit Zen mode (Z)' : 'Enter Zen mode – meditative orbit (Z)'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px 4px 8px',
              borderRadius: '20px',
              border: cinemaMode
                ? '1px solid rgba(167,139,250,0.50)'
                : '1px solid rgba(255,255,255,0.12)',
              background: cinemaMode
                ? 'rgba(109,40,217,0.18)'
                : 'rgba(255,255,255,0.04)',
              color: cinemaMode ? 'rgba(216,180,254,0.95)' : 'rgba(255,255,255,0.50)',
              fontSize: '10.5px',
              fontWeight: 450,
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: cinemaMode ? '0 0 12px rgba(139,92,246,0.25)' : 'none',
              letterSpacing: '0.04em',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Subtle animated dot indicator */}
            <span style={{
              width: '5px',
              height: '5px',
              borderRadius: '50%',
              background: cinemaMode ? 'rgba(167,139,250,0.9)' : 'rgba(255,255,255,0.25)',
              display: 'inline-block',
              flexShrink: 0,
              boxShadow: cinemaMode ? '0 0 6px rgba(167,139,250,0.8)' : 'none',
              animation: cinemaMode ? 'zenPulse 2.5s ease-in-out infinite' : 'none',
            }} />
            Zen
          </button>
        </div>
      </motion.div>
    </div>
  );
}
