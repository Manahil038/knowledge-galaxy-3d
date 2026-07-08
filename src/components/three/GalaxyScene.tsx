import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { StarField } from './StarField';
import { KnowledgeNode } from './KnowledgeNode';
import { ConstellationLines } from './ConstellationLines';
import { NebulaClouds } from './NebulaClouds';
import { CameraController } from './CameraController';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { DEVICE_TIER, PIXEL_RATIO_CAP } from '../../utils/deviceTier';

// Tier-adaptive rendering constants (resolved once at module load)
const MSAA = DEVICE_TIER === 'high' ? 4 : DEVICE_TIER === 'medium' ? 2 : 0;
const BLOOM_THRESH = DEVICE_TIER === 'low' ? 0.45 : 0.32;
const STAR_COUNT = DEVICE_TIER === 'low' ? 4000 : 8000;
const DPR_CAP = PIXEL_RATIO_CAP[DEVICE_TIER];

export function GalaxyScene() {
  const { nodes, selectNode, postProcessingEnabled, graphicsTier } = useKnowledgeStore();

  const handleCanvasClick = () => {
    selectNode(null);
  };

  return (
    <Canvas
      camera={{
        position: [0, 88, 148],
        fov: 72,
        near: 0.1,
        far: 2000,
      }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
        alpha: false,
        powerPreference: 'high-performance',
      }}
      dpr={Math.min(window.devicePixelRatio, PIXEL_RATIO_CAP[graphicsTier])}
      frameloop="always"
      onPointerMissed={handleCanvasClick}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
      }}
    >
      {/* Background space void color */}
      <color attach="background" args={['#000008']} />

      {/* Atmospheric depth fog — fades distant void at extreme range, doesn't hide galaxies */}
      <fog attach="fog" args={['#000008', 350, 1200]} />

      {/* Ambient & Cosmic point lights — spread to cover wider galaxy positions */}
      <ambientLight intensity={0.12} color="#334466" />
      <pointLight position={[-110, 20, -40]} intensity={0.55} color="#5577cc" distance={200} />
      <pointLight position={[110, 25, -100]} intensity={0.55} color="#7744bb" distance={200} />
      <pointLight position={[0, -60, 90]} intensity={0.50} color="#cc8822" distance={200} />
      <pointLight position={[0, 30, 0]} intensity={0.18} color="#aabbff" distance={300} />

      <Suspense fallback={null}>
        {/* Background Twinkling Stars & Nebula Sky Dome */}
        <StarField count={graphicsTier === 'low' ? 3000 : graphicsTier === 'medium' ? 6000 : 10000} />

        {/* Volumetric Gaseous Nebulae */}
        <NebulaClouds />

        {/* Orbit Dust Lanes & Dynamic Constellation Lines */}
        <ConstellationLines />

        {/* Knowledge Nodes (Stars, Planets, Moons, Black Holes) */}
        {nodes.map((node) => (
          <KnowledgeNode key={node.id} node={node} />
        ))}

        {/* Camera fly-to controller */}
        <CameraController />

        {/* Film-grade post-processing */}
        <EffectComposer enabled={true} multisampling={graphicsTier === 'high' ? 4 : graphicsTier === 'medium' ? 2 : 0}>
          <Bloom
            enabled={postProcessingEnabled}
            intensity={0.80}
            luminanceThreshold={graphicsTier === 'low' ? 0.45 : 0.32}
            luminanceSmoothing={0.90}
            mipmapBlur={graphicsTier !== 'low'}
          />
          <Vignette enabled={postProcessingEnabled} offset={0.32} darkness={0.68} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
}
