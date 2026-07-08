import { create } from 'zustand';
import type { ViewMode, AIMessage, KnowledgeNode } from '../types/knowledge';
import { knowledgeNodes } from '../data/knowledgeGraph';
import { DEVICE_TIER, type DeviceTier } from '../utils/deviceTier';

interface KnowledgeState {
  // Graph Nodes (initialized from static but dynamically expandable)
  nodes: KnowledgeNode[];

  // Navigation
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  activeDomainId: string | null;
  viewMode: ViewMode;

  // Settings & Animation Controls
  orbitsPaused: boolean;
  soundEnabled: boolean;
  soundVolume: number;
  nodesExpanding: Record<string, boolean>; // track loading portals per node id
  
  // Graphics & Performance Settings
  graphicsTier: DeviceTier;
  postProcessingEnabled: boolean;
  setGraphicsTier: (tier: DeviceTier) => void;
  setPostProcessingEnabled: (enabled: boolean) => void;

  // Camera
  cameraTarget: [number, number, number] | null;
  isFlying: boolean;
  cinemaMode: boolean;        // auto-orbit / cinematic camera mode
  setCinemaMode: (v: boolean) => void;

  // Discovery
  discoveredNodeIds: Set<string>;

  // Search
  searchOpen: boolean;
  searchQuery: string;

  // AI
  aiOpen: boolean;
  aiMessages: AIMessage[];
  aiLoading: boolean;

  // Intro
  introComplete: boolean;

  // Actions
  selectNode: (id: string | null) => void;
  hoverNode: (id: string | null) => void;
  setActiveDomain: (id: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  flyTo: (target: [number, number, number]) => void;
  setIsFlying: (flying: boolean) => void;
  discoverNode: (id: string) => void;
  toggleSearch: () => void;
  setSearchQuery: (query: string) => void;
  toggleAI: () => void;
  addAIMessage: (message: AIMessage) => void;
  setAILoading: (loading: boolean) => void;
  completeIntro: () => void;
  setIntroComplete: (complete: boolean) => void;

  // New Actions for Hierarchical Rebuild
  toggleSound: () => void;
  setSoundVolume: (volume: number) => void;
  toggleOrbits: () => void;
  setNodeExpanding: (id: string, isExpanding: boolean) => void;
  addSubnodes: (parentId: string, newNodes: KnowledgeNode[]) => void;

  // Background Music Player
  musicPlaying: boolean;
  currentTrackIndex: number;
  musicVolume: number;
  toggleMusic: () => void;
  setMusicPlaying: (playing: boolean) => void;
  setCurrentTrackIndex: (index: number) => void;
  setMusicVolume: (volume: number) => void;
}

// Load discovered nodes from localStorage
const loadDiscovered = (): Set<string> => {
  try {
    const saved = localStorage.getItem('kg-discovered');
    if (saved) return new Set(JSON.parse(saved));
  } catch {}
  return new Set();
};

const saveDiscovered = (ids: Set<string>) => {
  try {
    localStorage.setItem('kg-discovered', JSON.stringify([...ids]));
  } catch {}
};

// Load sound setting from localStorage
const loadSoundEnabled = (): boolean => {
  try {
    const saved = localStorage.getItem('kg-sound-enabled');
    return saved ? saved === 'true' : true; // Default to true so sound effects are active on load
  } catch {}
  return true;
};

const loadSoundVolume = (): number => {
  try {
    const saved = localStorage.getItem('kg-sound-volume');
    return saved ? parseFloat(saved) : 0.5;
  } catch {}
  return 0.5;
};

const loadMusicVolume = (): number => {
  try {
    const saved = localStorage.getItem('kg-music-volume');
    return saved ? parseFloat(saved) : 0.3; // Default to medium volume
  } catch {}
  return 0.3;
};

const loadTrackIndex = (): number => {
  try {
    const saved = localStorage.getItem('kg-music-track-index');
    return saved ? parseInt(saved, 10) : 0;
  } catch {}
  return 0;
};

const loadGraphicsTier = (): DeviceTier => {
  try {
    const saved = localStorage.getItem('kg-graphics-tier');
    const detected = DEVICE_TIER;
    // Don't sticky high preset if detected is integrated/low/medium
    if (detected !== 'high' && saved === 'high') {
      localStorage.setItem('kg-graphics-tier', detected);
      return detected;
    }
    if (saved === 'high' || saved === 'medium' || saved === 'low') return saved;
  } catch {}
  return DEVICE_TIER;
};

const loadPostProcessingEnabled = (): boolean => {
  try {
    const saved = localStorage.getItem('kg-post-processing-enabled');
    if (saved) return saved === 'true';
  } catch {}
  return DEVICE_TIER === 'high';
};

export const useKnowledgeStore = create<KnowledgeState>((set, get) => ({
  nodes: knowledgeNodes,

  selectedNodeId: null,
  hoveredNodeId: null,
  activeDomainId: null,
  viewMode: 'galaxy',

  orbitsPaused: false,
  soundEnabled: loadSoundEnabled(),
  soundVolume: loadSoundVolume(),
  nodesExpanding: {},

  graphicsTier: loadGraphicsTier(),
  postProcessingEnabled: loadPostProcessingEnabled(),
  setGraphicsTier: (tier) => {
    try {
      localStorage.setItem('kg-graphics-tier', tier);
    } catch {}
    set({ graphicsTier: tier });
  },
  setPostProcessingEnabled: (enabled) => {
    try {
      localStorage.setItem('kg-post-processing-enabled', String(enabled));
    } catch {}
    set({ postProcessingEnabled: enabled });
  },

  musicPlaying: true,
  currentTrackIndex: loadTrackIndex(),
  musicVolume: loadMusicVolume(),

  cameraTarget: null,
  isFlying: false,
  cinemaMode: false,

  discoveredNodeIds: loadDiscovered(),

  searchOpen: false,
  searchQuery: '',

  aiOpen: false,
  aiMessages: [],
  aiLoading: false,

  introComplete: !!localStorage.getItem('kg-intro-done'),

  selectNode: (id) => {
    set({ selectedNodeId: id, viewMode: id ? 'node' : 'galaxy' });
    if (id) get().discoverNode(id);
  },

  hoverNode: (id) => set({ hoveredNodeId: id }),

  setActiveDomain: (id) => set({ activeDomainId: id }),

  setViewMode: (mode) => set({ viewMode: mode }),

  flyTo: (target) => set({ cameraTarget: target, isFlying: true }),

  setIsFlying: (flying) => set({ isFlying: flying }),

  setCinemaMode: (v) => set({ cinemaMode: v }),

  discoverNode: (id) => {
    const current = get().discoveredNodeIds;
    if (!current.has(id)) {
      const updated = new Set(current);
      updated.add(id);
      saveDiscovered(updated);
      set({ discoveredNodeIds: updated });
    }
  },

  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen, searchQuery: '' })),

  setSearchQuery: (query) => set({ searchQuery: query }),

  toggleAI: () => set((s) => ({ aiOpen: !s.aiOpen })),

  addAIMessage: (message) =>
    set((s) => ({ aiMessages: [...s.aiMessages, message] })),

  setAILoading: (loading) => set({ aiLoading: loading }),

  completeIntro: () => {
    localStorage.setItem('kg-intro-done', 'true');
    set({ introComplete: true });
  },

  setIntroComplete: (complete) => {
    if (complete) {
      localStorage.setItem('kg-intro-done', 'true');
    } else {
      localStorage.removeItem('kg-intro-done');
    }
    set({ introComplete: complete });
  },

  toggleSound: () => {
    const nextVal = !get().soundEnabled;
    localStorage.setItem('kg-sound-enabled', String(nextVal));
    set({ soundEnabled: nextVal });
  },

  setSoundVolume: (volume) => {
    try {
      localStorage.setItem('kg-sound-volume', String(volume));
    } catch {}
    set({ soundVolume: volume });
  },

  toggleOrbits: () => set((s) => ({ orbitsPaused: !s.orbitsPaused })),

  toggleMusic: () => {
    set((s) => ({ musicPlaying: !s.musicPlaying }));
  },

  setMusicPlaying: (playing) => {
    set({ musicPlaying: playing });
  },

  setCurrentTrackIndex: (index) => {
    try {
      localStorage.setItem('kg-music-track-index', String(index));
    } catch {}
    set({ currentTrackIndex: index });
  },

  setMusicVolume: (volume) => {
    try {
      localStorage.setItem('kg-music-volume', String(volume));
    } catch {}
    set({ musicVolume: volume });
  },

  setNodeExpanding: (id, isExpanding) =>
    set((s) => ({
      nodesExpanding: { ...s.nodesExpanding, [id]: isExpanding },
    })),

  addSubnodes: (parentId, newNodes) => {
    set((s) => {
      // Find all current connections of parent
      const updatedNodes = s.nodes.map((n) => {
        if (n.id === parentId) {
          // Add connections to the newly added subnodes
          const newConnections = newNodes.map((child) => child.id);
          return {
            ...n,
            connections: [...new Set([...n.connections, ...newConnections])],
          };
        }
        return n;
      });

      // Filter out new nodes that might already exist in store (to avoid key collisions)
      const nonCollidingNewNodes = newNodes.filter(
        (newNode) => !s.nodes.some((existingNode) => existingNode.id === newNode.id)
      );

      return {
        nodes: [...updatedNodes, ...nonCollidingNewNodes],
      };
    });
  },
}));
