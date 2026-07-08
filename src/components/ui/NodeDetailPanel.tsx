import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Sparkles,
  Tag,
  ArrowRight,
  Info,
  List,
  GitBranch,
  BookOpen,
  Orbit,
  Zap,
} from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { getDomainById } from '../../data/knowledgeGraph';
import { getStructuredExplanation, generateSpawningSubnodes, type StructuredExplanation } from '../../services/aiService';
import { audioService } from '../../services/audioService';
import './NodeDetailPanel.css';

export function NodeDetailPanel() {
  const {
    nodes,
    selectedNodeId,
    selectNode,
    flyTo,
    toggleAI,
    setNodeExpanding,
    nodesExpanding,
    addSubnodes,
    orbitsPaused,
  } = useKnowledgeStore();

  const [explanation, setExplanation] = useState<StructuredExplanation | null>(null);
  const [explLoading, setExplLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'facts' | 'concept' | 'connections'>('overview');
  // panelVisible = false means the panel is minimised (but node stays selected)
  const [panelVisible, setPanelVisible] = useState(true);

  const node = useMemo(() => {
    return selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : null;
  }, [selectedNodeId, nodes]);

  const domain = useMemo(() => {
    return node ? getDomainById(node.domainId) : null;
  }, [node]);

  const connectedNodes = useMemo(() => {
    if (!node) return [];
    return node.connections
      .map((id) => nodes.find((n) => n.id === id))
      .filter((n): n is typeof nodes[0] => n !== undefined);
  }, [node, nodes]);

  // Load Structured Explanation when Node changes
  useEffect(() => {
    if (!node || !domain) return;
    setExplanation(null);
    setExplLoading(true);
    setActiveTab('overview');

    getStructuredExplanation(node.id, node.name, node.type, domain.name)
      .then((res) => {
        setExplanation(res);
        setExplLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setExplLoading(false);
      });

    // Re-show panel whenever a new node is selected
    setPanelVisible(true);
  }, [selectedNodeId, domain]);

  if (!node || !domain) return null;
  // Panel is collapsed (node still selected — just hidden from view)
  if (!panelVisible) {
    return (
      <motion.button
        initial={{ opacity: 0, x: 40 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 40 }}
        transition={{ duration: 0.3 }}
        className="panel-reopen-btn"
        onClick={() => setPanelVisible(true)}
        title={`Show panel: ${node.name}`}
        style={{
          position: 'fixed',
          right: '16px',
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '6px',
          padding: '10px 8px',
          background: 'rgba(10,8,30,0.75)',
          backdropFilter: 'blur(16px)',
          border: `1px solid ${domain.color}44`,
          borderRadius: '12px',
          color: domain.color,
          cursor: 'pointer',
          zIndex: 200,
          boxShadow: `0 0 16px ${domain.glowColor}55`,
          fontSize: '10px',
          fontWeight: 500,
          letterSpacing: '0.05em',
          writingMode: 'vertical-rl',
          textOrientation: 'mixed',
        }}
      >
        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: domain.color, display: 'block', margin: '0 auto' }} />
        {node.name}
      </motion.button>
    );
  }

  const domainClass = `domain-${node.domainId.split('-')[0]}`;
  const isExpanding = nodesExpanding[node.id] || false;

  // Level names for HUD/Visual clarity
  const levelNames = {
    'black-hole': 'Gravity Core (Subject)',
    'star': 'Branch Core (Star)',
    'planet': 'System Center (Planet)',
    'moon': 'Satellite (Moon)',
  };

  const handleNavigateToNode = (targetNodeId: string) => {
    const target = nodes.find((n) => n.id === targetNodeId);
    if (target) {
      selectNode(target.id);
      // We wait for the click audio to handle itself inside the click callback
    }
  };

  // Expand node via AI (Explore Deeper)
  const handleExploreDeeper = async () => {
    if (isExpanding) return;
    try {
      setNodeExpanding(node.id, true);
      const currentChildrenCount = nodes.filter((n) => n.parentId === node.id).length;
      
      const newSubnodes = await generateSpawningSubnodes(node, currentChildrenCount);
      
      // Synthesize pop sound
      audioService.playBirth();
      
      // Inject new subnodes
      addSubnodes(node.id, newSubnodes);
    } catch (err) {
      console.error('[NodeDetailPanel] Expansion error:', err);
    } finally {
      setNodeExpanding(node.id, false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.aside
        key={node.id}
        className="node-detail-panel glass-panel glow-soft"
        initial={{ opacity: 0, x: 80, scale: 0.97 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 80, scale: 0.97 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        style={
          {
            '--panel-accent': domain.color,
            '--panel-glow': domain.glowColor,
          } as React.CSSProperties
        }
      >
        {/* Top accent glow line */}
        <div className="panel-accent-line" />

        {/* Header */}
        <div className="panel-header">
          <div className="panel-header-content">
            <div className={`domain-badge ${domainClass}`}>
              <span className="domain-dot" style={{ background: domain.color }} />
              {domain.name}
            </div>
            <div className="node-type-label">{levelNames[node.type]}</div>
            <h2 className="panel-title">{node.name}</h2>
          </div>
          <button
            className="btn-icon panel-close"
            onClick={() => setPanelVisible(false)}
            aria-label="Hide detail panel (node stays selected)"
            title="Hide panel — node remains selected"
          >
            <X size={18} />
          </button>
        </div>

        {/* Dynamic Explore Deeper Button */}
        {node.type !== 'moon' && (
          <div className="expansion-container">
            <button
              className="btn-primary explore-deeper-btn"
              onClick={handleExploreDeeper}
              disabled={isExpanding}
              style={{
                background: `linear-gradient(135deg, ${domain.color}, #ffffff)`,
                color: '#030014',
                fontWeight: 600,
                boxShadow: `0 0 15px ${domain.glowColor}`,
              }}
            >
              <Orbit size={14} className={isExpanding ? 'spin-anim' : ''} />
              <span>{isExpanding ? 'Expanding Space...' : 'Explore Deeper (Expand Node)'}</span>
            </button>
          </div>
        )}

        {/* Tab Headers */}
        <div className="tabs-header">
          <button
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
            aria-label="Overview Tab"
          >
            <Info size={14} />
            <span>Overview</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'facts' ? 'active' : ''}`}
            disabled={explLoading || !explanation}
            onClick={() => setActiveTab('facts')}
            aria-label="Facts Tab"
          >
            <List size={14} />
            <span>Facts</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'concept' ? 'active' : ''}`}
            disabled={explLoading || !explanation}
            onClick={() => setActiveTab('concept')}
            aria-label="Concept Tab"
          >
            <BookOpen size={14} />
            <span>Details</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'connections' ? 'active' : ''}`}
            disabled={explLoading || !explanation}
            onClick={() => setActiveTab('connections')}
            aria-label="Connections Tab"
          >
            <GitBranch size={14} />
            <span>Connections</span>
          </button>
        </div>

        {/* Tab Content Panels */}
        <div className="tab-content">
          {explLoading ? (
            <div className="explanation-skeleton">
              <div className="skeleton-line shimmer-anim width-80" />
              <div className="skeleton-line shimmer-anim" />
              <div className="skeleton-line shimmer-anim width-90" />
              <div className="skeleton-line shimmer-anim width-60" />
              <div className="skeleton-loader-text">Summoning cosmic records...</div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="tab-overview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="tab-pane"
                >
                  <p className="panel-summary">{explanation?.overview || node.summary}</p>
                  
                  {/* Tags */}
                  <div className="tags-section">
                    <div className="section-small-header">
                      <Tag size={12} />
                      <span>Keywords</span>
                    </div>
                    <div className="panel-tags">
                      {node.tags.map((tag) => (
                        <span key={tag} className="panel-tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'facts' && explanation && (
                <motion.div
                  key="tab-facts"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="tab-pane"
                >
                  <ul className="facts-list">
                    {explanation.facts.map((fact, idx) => (
                      <motion.li
                        key={`fact-${idx}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                      >
                        <Zap size={10} className="fact-bullet-icon" />
                        <span>{fact}</span>
                      </motion.li>
                    ))}
                  </ul>
                </motion.div>
              )}

              {activeTab === 'concept' && explanation && (
                <motion.div
                  key="tab-concept"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="tab-pane"
                >
                  <div className="scientific-concept-container">
                    <p className="concept-description">
                      {explanation.scientificConcept}
                    </p>
                  </div>
                </motion.div>
              )}

              {activeTab === 'connections' && explanation && (
                <motion.div
                  key="tab-connections"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="tab-pane"
                >
                  {/* Structural connections */}
                  {connectedNodes.length > 0 && (
                    <div className="structural-connections-section">
                      <div className="section-small-header">
                        <span>Constellation Neighbors</span>
                      </div>
                      <div className="panel-connections">
                        {connectedNodes.map((connected) => {
                          const connDomain = getDomainById(connected.domainId);
                          return (
                            <button
                              key={connected.id}
                              className="panel-connection-btn"
                              onClick={() => handleNavigateToNode(connected.id)}
                              style={
                                {
                                  '--conn-color': connDomain?.color ?? '#4B5580',
                                } as React.CSSProperties
                              }
                            >
                              <span
                                className="conn-dot"
                                style={{ background: connDomain?.color ?? '#4B5580' }}
                              />
                              <span className="conn-name">{connected.name}</span>
                              <ArrowRight size={12} className="conn-arrow" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* AI Generated Cross-Domain Bridges */}
                  {explanation.connections && explanation.connections.length > 0 && (
                    <div className="ai-connections-section">
                      <div className="section-small-header">
                        <span>Cross-Domain Bridges</span>
                      </div>
                      <div className="ai-bridges-list">
                        {explanation.connections.map((bridge, idx) => (
                          <div key={`bridge-${idx}`} className="ai-bridge-card">
                            <h4 className="bridge-target-name">{bridge.targetName}</h4>
                            <p className="bridge-relationship">{bridge.relationship}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>

        {/* Footer Actions */}
        <div className="panel-actions">
          <button className="btn-ghost panel-action-btn" onClick={toggleAI}>
            <Sparkles size={14} />
            <span>Consult AI Guide</span>
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}
