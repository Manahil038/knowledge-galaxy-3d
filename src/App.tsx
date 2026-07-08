import { GalaxyScene } from './components/three/GalaxyScene';
import { HUD } from './components/ui/HUD';
import { NodeDetailPanel } from './components/ui/NodeDetailPanel';
import { SearchOverlay } from './components/ui/SearchOverlay';
import { IntroSequence } from './components/ui/IntroSequence';
import { AIExplorer } from './components/ui/AIExplorer';
import { useKnowledgeStore } from './store/useKnowledgeStore';

export default function App() {
  const { introComplete, searchOpen, aiOpen, selectedNodeId } =
    useKnowledgeStore();

  return (
    <>
      {/* 3D Galaxy Canvas — always rendered so it's live behind the homepage */}
      <GalaxyScene />

      {/* Homepage / Intro Overlay (shown when introComplete is false) */}
      {!introComplete && <IntroSequence />}

      {/* HUD Overlay — hidden while homepage is open */}
      {introComplete && <HUD />}

      {/* Node Detail Panel (slides in on node selection) */}
      {introComplete && selectedNodeId && <NodeDetailPanel />}

      {/* Search Modal */}
      {introComplete && searchOpen && <SearchOverlay />}

      {/* AI Explorer Panel */}
      {introComplete && aiOpen && <AIExplorer />}
    </>
  );
}
