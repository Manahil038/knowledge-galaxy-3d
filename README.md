# Knowledge Galaxy

Knowledge Galaxy is an interactive 3D graph visualization and AI discovery engine that maps intellectual domains as celestial bodies. Built using React, TypeScript, and Three.js (via React Three Fiber), the application visualizes relational data as a dynamic space environment. It integrates generative AI for dynamic node generation, custom GLSL shaders for planet rendering, procedural Web Audio synthesis, and device-tier adaptive performance scaling.

---

## Core Features

### 1. Hierarchical 3D Visualization & Orbit Physics
- Maps data structures across three primary domains: **Logic & Math** (Formal Sciences), **Universe & Life** (Natural Sciences), and **Arts & Ideas** (Humanities).
- Implements a hierarchical gravity model:
  - **Level 0 (Black Holes):** Subject domain gravity centers.
  - **Level 1 (Stars):** Major disciplines.
  - **Level 2 (Planets):** Specific subtopics.
  - **Level 3 (Moons):** Concepts and fine-grained terms.
- Employs customized orbit mathematics featuring inclined planes, custom phases, and velocity calculated as a function of the orbital radius to ensure stable, non-overlapping spatial layouts.

### 2. Custom GLSL Shader System
- Avoids flat texture wrapping by utilizing custom vertex and fragment shaders for astronomical bodies:
  - **Rocky Bodies & Moons:** Uses 3D Simplex noise for vertex displacement and volumetric bump mapping via finite difference gradients.
  - **Black Holes:** Accretion disks rendered with custom gravity-warping visual approximations.
  - **Pulsars:** Emits rotating energy beams and particle fields.
  - **Gas Giants & Ice Giants:** Procedurally maps atmospheric banding with dynamic speed adjustments.
  - **Volcanic & Ocean Worlds:** Renders dynamic surface wave animations, glowing lava streams, and specular highlights.

### 3. Dynamic Node Spawning via Generative AI
- Enables real-time exploration expansion. Selecting a node allows users to spawn three context-aware subnodes.
- Integrates a structured JSON parser that requests specific formats from Google Gemini API (primary) or OpenRouter (failover).
- Calculates orbit lanes and spacing using concentric physics models on-the-fly to prevent collision and overlapping orbits.

### 4. Context-Aware AI Chat Guide
- Integrates an interactive sidebar assistant powered by Gemini 2.5 Flash.
- Maintains short-term conversational history.
- Automatically captures the user's current spatial focus (selected node context) to answer questions and explain connections across different branches.

### 5. Procedural Web Audio Engine
- Synthesizes space ambient soundscapes programmatically using the Web Audio API.
- Generates a low-frequency hum, high-frequency twinkles, and random ambient chords.
- Features a real-time convolution reverb built from a procedurally generated white noise impulse response, combined with LFO-modulated low-pass filter sweeps and feedback delay lines.
- Includes an integrated background music player pill with disk-spin animations and player controls.

### 6. Hardware-Adaptive Performance Tiering
- Assesses hardware capability on start-up based on logical CPU cores (`navigator.hardwareConcurrency`), RAM memory estimation, and WebGL parameter limits.
- Automatically assigns a performance tier (`high`, `medium`, or `low`) to dynamically scale:
  - Particle star counts (from 3,000 up to 10,000).
  - Fractional Brownian Motion (FBM) noise octaves.
  - Device Pixel Ratio (DPR) cap to protect GPU fill rate.
  - MSAA anti-aliasing levels and Post-Processing passes (Bloom, Vignette).

---

## Technical Stack

- **Framework:** React 19, Vite 8, TypeScript 6
- **3D Graphics:** Three.js, React Three Fiber (R3F), `@react-three/drei`, `@react-three/postprocessing`
- **Animations:** GSAP (GreenSock), Framer Motion
- **State Management:** Zustand 5
- **Icons:** Lucide React
- **Audio:** Web Audio API (Synthesizer), HTMLAudioElement (Playback)
- **AI Models:** Google Gemini Developer API, OpenRouter API

---

## Project Structure

```text
src/
├── assets/             # Static design files and system resources
├── components/
│   ├── three/          # WebGL Canvas, Camera, and 3D Shader Meshes
│   │   ├── BlackHoleGalaxy.tsx
│   │   ├── CameraController.tsx
│   │   ├── ConstellationLines.tsx
│   │   ├── DomainGalaxy.tsx
│   │   ├── GalaxyScene.tsx
│   │   ├── KnowledgeNode.tsx
│   │   ├── NebulaClouds.tsx
│   │   └── StarField.tsx
│   └── ui/             # Glassmorphism HTML/CSS User Interfaces
│       ├── AIExplorer.tsx
│       ├── HUD.tsx
│       ├── IntroSequence.tsx
│       ├── NodeDetailPanel.tsx
│       └── SearchOverlay.tsx
├── data/               # Static knowledge graphs and pre-authored explanations
├── services/
│   ├── aiService.ts    # API integrations, fallback client, and caching layer
│   └── audioService.ts # Web Audio synthesis and music playback coordinator
├── store/
│   └── useKnowledgeStore.ts # Central Zustand state management
├── types/
│   └── knowledge.ts    # TypeScript type definitions
└── utils/
    └── deviceTier.ts   # Device benchmarking and performance throttling profiles
```

---

## Performance Optimizations

1. **Memory Allocations & Garbage Collection Mitigation:** Pre-allocates vectors, matrices, and colors globally instead of instantiating new objects inside the high-frequency `requestAnimationFrame` loop.
2. **Buffer Reuse:** Geometries (spheres, rings, planes) are declared as constants and reused across instances of nodes, reducing GPU memory overhead.
3. **Local Caching:** AI-generated explanations and subnodes are stored in `localStorage` to avoid redundant network requests and API cost.
4. **Hysteresis LOD (Level of Detail):** Avoids flickering at threshold boundaries of node details by implementing a state hysteresis buffer.

---

## Setup & Installation

### Prerequisites
- Node.js (version 18 or above recommended)
- npm or yarn

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/knowledge-galaxy.git
   cd knowledge-galaxy
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. Create a `.env` file in the root directory:
   ```env
   VITE_GOOGLE_API_KEY=your_gemini_api_key
   VITE_OPENROUTER_API_KEY=your_openrouter_api_key
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Build the project for production:
   ```bash
   npm run build
   ```

6. Preview the production build locally:
   ```bash
   npm run preview
   ```
