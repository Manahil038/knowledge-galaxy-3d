import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { X, Send, Sparkles } from 'lucide-react';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { getAIChatResponse } from '../../services/aiService';
import type { AIMessage } from '../../types/knowledge';
import './AIExplorer.css';

// Helper to parse bold text (**text**) inside JSX elements
function parseBold(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

// Custom Markdown formatter to render headers, bullet points, blockquotes and bold tags
function renderMarkdown(content: string) {
  if (!content) return null;
  const lines = content.split(/\r?\n/);
  return lines.map((line, i) => {
    const trimmed = line.trim();
    
    // Headings
    if (trimmed.startsWith('### ')) {
      return <h4 key={i} className="md-h3">{parseBold(trimmed.slice(4))}</h4>;
    }
    if (trimmed.startsWith('## ')) {
      return <h3 key={i} className="md-h2">{parseBold(trimmed.slice(3))}</h3>;
    }
    if (trimmed.startsWith('# ')) {
      return <h2 key={i} className="md-h1">{parseBold(trimmed.slice(2))}</h2>;
    }

    // List items (supports standard markdown -, *, custom bullet •, and numbered lists like 1.)
    const listMatch = trimmed.match(/^([-*•]|\d+\.)\s+(.*)$/);
    if (listMatch) {
      const text = listMatch[2];
      return (
        <li key={i} className="md-li">
          <span className="md-li-bullet" />
          <span>{parseBold(text)}</span>
        </li>
      );
    }

    // Blockquotes
    if (trimmed.startsWith('> ')) {
      return <blockquote key={i} className="md-blockquote">{parseBold(trimmed.slice(2))}</blockquote>;
    }

    // Empty space
    if (trimmed === '') {
      return <div key={i} className="md-space" />;
    }
    
    // Check if the line is entirely bolded and short (treat as heading if it looks like one)
    if (trimmed.startsWith('**') && trimmed.endsWith('**') && trimmed.length < 80) {
      return <h3 key={i} className="md-h2">{parseBold(trimmed.slice(2, -2))}</h3>;
    }

    return <p key={i} className="md-p">{parseBold(line)}</p>;
  });
}

export function AIExplorer() {
  const {
    nodes,
    toggleAI,
    selectedNodeId,
    aiMessages,
    addAIMessage,
    aiLoading,
    setAILoading,
  } = useKnowledgeStore();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedNode = selectedNodeId ? nodes.find((n) => n.id === selectedNodeId) : null;
  const domainColor = selectedNode ? selectedNode.color : 'rgba(59, 130, 246, 0.5)';

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [aiMessages.length]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!input.trim() || aiLoading) return;

      const userText = input.trim();
      const userMessage: AIMessage = {
        id: `user-${Date.now()}`,
        role: 'user',
        content: userText,
        timestamp: Date.now(),
      };
      
      addAIMessage(userMessage);
      setInput('');
      setAILoading(true);

      try {
        // Collect conversation history
        const history = aiMessages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        }));

        // Fetch dynamic answer from failover client
        const response = await getAIChatResponse(
          userText,
          history,
          selectedNode?.name
        );

        const aiMessage: AIMessage = {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: response,
          timestamp: Date.now(),
        };
        addAIMessage(aiMessage);
      } catch (err) {
        console.error('[AIExplorer] Chat request error:', err);
      } finally {
        setAILoading(false);
      }
    },
    [input, aiLoading, aiMessages, addAIMessage, setAILoading, selectedNode]
  );

  const handleSuggestion = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  const suggestions = selectedNode
    ? [
        `Summarize ${selectedNode.name}?`,
        `How does ${selectedNode.name} connect to other domains?`,
        `Describe the scientific mechanisms behind ${selectedNode.name}.`,
      ]
    : [
        'How do algorithms relate to philosophical thinking?',
        'What is the connection between quantum physics and beauty?',
        'Tell me about the historical origins of computing.',
      ];

  return (
    <motion.div
      className="ai-explorer glass-panel glow-soft"
      initial={{ opacity: 0, x: 60, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.97 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      style={{ '--ai-glow-color': domainColor } as React.CSSProperties}
    >
      {/* Header */}
      <div className="ai-header">
        <div className="ai-header-title">
          <Sparkles size={16} className="ai-icon-pulse" />
          <span>AI Guide Chat</span>
        </div>
        <button
          className="btn-icon"
          onClick={toggleAI}
          aria-label="Close AI Explorer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Context Badge */}
      {selectedNode && (
        <div className="ai-context" style={{ borderLeftColor: selectedNode.color }}>
          <span className="domain-dot animate-pulse-glow" style={{ background: selectedNode.color }} />
          <span className="text-caption">
            Focused on: <strong>{selectedNode.name}</strong>
          </span>
        </div>
      )}

      {/* Message Area */}
      <div className="ai-messages">
        {aiMessages.length === 0 && (
          <div className="ai-welcome">
            <p className="text-body">
              I am your cosmic guide. Ask me to establish bridges between topics,
              explain deep physical phenomena, or trace the history of ideas.
            </p>
            <div className="ai-suggestions">
              {suggestions.map((s) => (
                <button
                  key={s}
                  className="ai-suggestion-btn"
                  onClick={() => handleSuggestion(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {aiMessages.map((msg) => (
          <div key={msg.id} className={`ai-message-row ai-message-row-${msg.role}`}>
            {msg.role === 'assistant' && (
              <div className="ai-avatar animate-pulse-glow" style={{ background: domainColor }}>
                <Sparkles size={11} className="text-white" />
              </div>
            )}
            <div className="ai-message-content">
              {msg.role === 'assistant' ? renderMarkdown(msg.content) : msg.content}
            </div>
          </div>
        ))}

        {aiLoading && (
          <div className="ai-message-row ai-message-row-assistant">
            <div className="ai-avatar animate-pulse-glow" style={{ background: domainColor }}>
              <Sparkles size={11} className="text-white animate-spin" />
            </div>
            <div className="ai-message-content ai-typing">
              <span className="ai-typing-dot" />
              <span className="ai-typing-dot" />
              <span className="ai-typing-dot" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form className="ai-input-form" onSubmit={handleSubmit}>
        <input
          ref={inputRef}
          type="text"
          className="ai-input"
          placeholder="Ask the cosmic oracle..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={aiLoading}
        />
        <button
          type="submit"
          className="ai-send-btn btn-icon"
          disabled={!input.trim() || aiLoading}
          aria-label="Send message"
        >
          <Send size={16} />
        </button>
      </form>
    </motion.div>
  );
}
