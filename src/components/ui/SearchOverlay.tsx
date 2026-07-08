import { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import {
  getDomainById,
} from '../../data/knowledgeGraph';
import './SearchOverlay.css';

export function SearchOverlay() {
  const { searchQuery, setSearchQuery, toggleSearch, selectNode, nodes } =
    useKnowledgeStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Filter nodes
  const results = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return nodes
      .filter(
        (node) =>
          node.name.toLowerCase().includes(q) ||
          node.summary.toLowerCase().includes(q) ||
          node.tags.some((tag) => tag.toLowerCase().includes(q))
      )
      .slice(0, 12);
  }, [searchQuery, nodes]);

  // Group by domain
  const groupedResults = useMemo(() => {
    const groups: Record<string, typeof results> = {};
    results.forEach((node) => {
      if (!groups[node.domainId]) groups[node.domainId] = [];
      groups[node.domainId].push(node);
    });
    return groups;
  }, [results]);

  // Reset selected index when results change
  useEffect(() => {
    setSelectedIndex(0);
  }, [results.length]);

  const handleSelect = useCallback(
    (nodeId: string) => {
      const node = nodes.find((n) => n.id === nodeId);
      if (node) {
        selectNode(node.id);
        toggleSearch();
      }
    },
    [selectNode, toggleSearch, nodes]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        toggleSearch();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && results[selectedIndex]) {
        handleSelect(results[selectedIndex].id);
      }
    },
    [toggleSearch, results, selectedIndex, handleSelect]
  );

  let flatIndex = 0;

  return (
    <motion.div
      className="search-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={toggleSearch}
    >
      <motion.div
        className="search-modal glass-panel"
        initial={{ opacity: 0, y: -20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.97 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search knowledge nodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
            spellCheck={false}
          />
          <div className="search-shortcuts">
            <kbd className="search-kbd">ESC</kbd>
          </div>
        </div>

        {/* Results */}
        <div className="search-results">
          {searchQuery && results.length === 0 && (
            <div className="search-empty">
              <p className="text-body">No concepts found</p>
              <p className="text-caption">Try different keywords</p>
            </div>
          )}

          {Object.entries(groupedResults).map(([domainId, nodes]) => {
            const domain = getDomainById(domainId);
            if (!domain) return null;

            return (
              <div key={domainId} className="search-group">
                <div className="search-group-header">
                  <span
                    className="domain-dot"
                    style={{ background: domain.color }}
                  />
                  <span>{domain.name}</span>
                </div>
                {nodes.map((node) => {
                  const idx = flatIndex++;
                  return (
                    <button
                      key={node.id}
                      className={`search-result ${
                        idx === selectedIndex ? 'selected' : ''
                      }`}
                      onClick={() => handleSelect(node.id)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      style={
                        {
                          '--result-color': domain.color,
                        } as React.CSSProperties
                      }
                    >
                      <div className="search-result-content">
                        <span className="search-result-name">{node.name}</span>
                        <span className="search-result-summary">
                          {node.summary.slice(0, 80)}...
                        </span>
                      </div>
                      <ArrowRight size={14} className="search-result-arrow" />
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Footer hint */}
        {results.length > 0 && (
          <div className="search-footer">
            <span className="text-caption">
              <kbd className="search-kbd">↑↓</kbd> to navigate ·{' '}
              <kbd className="search-kbd">Enter</kbd> to fly ·{' '}
              <kbd className="search-kbd">ESC</kbd> to close
            </span>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
