import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { DEVICE_TIER, TIER_MULTIPLIER, PIXEL_RATIO_CAP } from '../../utils/deviceTier';

interface DomainGalaxyProps {
  center: [number, number, number];
  color: string;
  domainId: string;
}

// Base particle parameters
const parameters = {
  bulgeCount:  40000,
  armsCount:   80000,
  diskCount:   20000,
  brightCount: 8000,
  gasCount:    10000,
  size: 0.08,
  radius: 45.0,
  branches: 3,
  spin: 1.05,
  randomness: 0.22,
  randomnessPower: 3.8,
};

const FBM_ITERS = DEVICE_TIER === 'high' ? 4 : DEVICE_TIER === 'medium' ? 3 : 2;

// ── Star Particles Custom Shaders ──
const STAR_VERT = `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uOpacity;
  attribute float aScale;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;
    vAlpha = aAlpha * uOpacity;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Smooth twinkling frequency offset per star
    float twinkle = sin(uTime * 2.5 + position.x * 12.3 + position.z * 8.7) * 0.32 + 0.68;
    
    // Apparent size attenuation (180.0 scales star thickness relative to camera distance)
    gl_PointSize = uSize * aScale * twinkle * uPixelRatio * (180.0 / -mvPosition.z);
  }
`;

const STAR_FRAG = `
  uniform sampler2D uTexture;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 texColor = texture2D(uTexture, gl_PointCoord);
    if (texColor.a < 0.05) discard;
    // Boost intensity slightly for bloom threshold integration
    gl_FragColor = vec4(vColor * texColor.rgb * 1.4, texColor.a * vAlpha);
  }
`;

// ── Volumetric Nebula Gas Custom Shaders ──
const GAS_VERT = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;
  uniform float uOpacity;
  attribute float aScale;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;
    vAlpha = aAlpha * uOpacity;
    
    // Slow fluid waving movement of gas coordinates
    vec3 pos = position;
    float dist = length(pos.xz);
    float angle = atan(pos.z, pos.x);
    float wave = sin(uTime * 0.15 + dist * 0.3) * 0.25;
    pos.x += cos(angle) * wave;
    pos.z += sin(angle) * wave;
    pos.y += sin(uTime * 0.2 + pos.x * 0.4) * 0.15;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    
    // Gas particles are large, scale them smoothly by distance
    gl_PointSize = uSize * aScale * uPixelRatio * (280.0 / -mvPosition.z);
  }
`;

const GAS_FRAG = `
  uniform sampler2D uTexture;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 texColor = texture2D(uTexture, gl_PointCoord);
    // Gas clouds are soft and blended (opacity scale down for additive stacking)
    gl_FragColor = vec4(vColor * texColor.rgb, texColor.a * vAlpha * 0.45);
  }
`;

export function DomainGalaxy({ center, color, domainId }: DomainGalaxyProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const frameCount = useRef(0); // used for skip-frame optimization

  const bulgeRef = useRef<THREE.Points>(null!);
  const gasRef = useRef<THREE.Points>(null!);
  const starsRef = useRef<THREE.Points>(null!);
  const brightRef = useRef<THREE.Points>(null!);

  const { activeDomainId, graphicsTier } = useKnowledgeStore();
  const isDimmed = activeDomainId !== null && activeDomainId !== domainId;

  // 1. Regular Star texture generator (creates a soft radial gradient canvas)
  const starTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;

    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.12, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.4, 'rgba(255, 240, 220, 0.75)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // 2. Bright cross-flared giant star texture
  const brightStarTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    // Base glow
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 24);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.08, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(230, 240, 255, 0.85)');
    gradient.addColorStop(0.45, 'rgba(100, 150, 255, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);

    // Horizontal flare spike
    const horizGrad = ctx.createLinearGradient(8, 32, 56, 32);
    horizGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    horizGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
    horizGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = horizGrad;
    ctx.fillRect(8, 30.5, 48, 3);

    // Vertical flare spike
    const vertGrad = ctx.createLinearGradient(32, 8, 32, 56);
    vertGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    vertGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.85)');
    vertGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = vertGrad;
    ctx.fillRect(30.5, 8, 3, 48);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // 3. Puffy organic cloud texture for gaseous nebulae
  const nebulaCloudTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.35)');
    gradient.addColorStop(0.25, 'rgba(255, 255, 255, 0.22)');
    gradient.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Generate particle systems data
  const {
    positions, colors, scales, alphas,
    bulgePositions, bulgeColors, bulgeScales, bulgeAlphas,
    brightPositions, brightColors, brightScales, brightAlphas,
    gasPositions, gasColors, gasScales, gasAlphas
  } = useMemo(() => {
    // 1. Set up high-definition multi-stage color gradients per domain
    let hexCore = '#ffffff';
    let hexInner = '#a5f3fc';
    let hexMid = '#3b82f6';
    let hexOuter = '#4f46e5';
    let hexEdge = '#1e1b4b';

    if (domainId === 'computer-science') {
      hexCore = '#fffbf0';  // Warm stellar core
      hexInner = '#a5f3fc'; // Light cyan
      hexMid = '#3b82f6';   // Logic blue
      hexOuter = '#4f46e5'; // Violet blue
      hexEdge = '#171442';  // Deep space indigo
    } else if (domainId === 'space') {
      hexCore = '#fffbf0';  // Warm stellar core
      hexInner = '#f472b6'; // Hot pink
      hexMid = '#8b5cf6';   // Nebula purple
      hexOuter = '#06b6d4'; // Glowing teal
      hexEdge = '#0f3a38';  // Deep cosmic green-teal
    } else if (domainId === 'philosophy') {
      hexCore = '#fffbf0';  // Warm stellar core
      hexInner = '#fbbf24'; // Golden yellow
      hexMid = '#f97316';   // Orange flame
      hexOuter = '#f43f5e'; // Hot rose/red
      hexEdge = '#4c0519';  // Deep maroon space
    }

    const cCore = new THREE.Color(hexCore);
    const cInner = new THREE.Color(hexInner);
    const cMid = new THREE.Color(hexMid);
    const cOuter = new THREE.Color(hexOuter);
    const cEdge = new THREE.Color(hexEdge);

    // Box-Muller Gaussian helper
    const gauss = () => {
      let u = 0, v = 0;
      while (u === 0) u = Math.random();
      while (v === 0) v = Math.random();
      return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
    };

    // 1. Generate Volumetric Bulge Core Stars
    const bulgePositions = new Float32Array(parameters.bulgeCount * 3);
    const bulgeColors = new Float32Array(parameters.bulgeCount * 3);
    const bulgeScales = new Float32Array(parameters.bulgeCount);
    const bulgeAlphas = new Float32Array(parameters.bulgeCount);

    for (let i = 0; i < parameters.bulgeCount; i++) {
      const i3 = i * 3;
      const r = Math.pow(Math.random(), 2.2) * parameters.radius * 0.22;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2.0 * Math.random() - 1.0);

      bulgePositions[i3] = r * Math.sin(phi) * Math.cos(theta);
      bulgePositions[i3 + 1] = r * Math.cos(phi) * 0.45; // Flatten bulge vertically
      bulgePositions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      // Blends from white core to inner galaxy color
      const mixedColor = cCore.clone().lerp(cInner, Math.random() * 0.75);
      bulgeColors[i3] = mixedColor.r;
      bulgeColors[i3 + 1] = mixedColor.g;
      bulgeColors[i3 + 2] = mixedColor.b;

      bulgeScales[i] = 0.2 + Math.random() * 0.8;
      // Fade bulge stars near the event horizon to keep center clear
      bulgeAlphas[i] = THREE.MathUtils.smoothstep(0.4, 1.8, r);
    }

    // 2. Generate Arms and Disk Stars
    const totalCount = parameters.armsCount + parameters.diskCount;
    const positions = new Float32Array(totalCount * 3);
    const colors = new Float32Array(totalCount * 3);
    const scales = new Float32Array(totalCount);
    const alphas = new Float32Array(totalCount);

    let starIdx = 0;

    // Spiral Arms Stars (with correct flared 3D profile)
    for (let i = 0; i < parameters.armsCount; i++) {
      const i3 = starIdx * 3;
      const r = 1.2 + Math.random() * (parameters.radius - 1.2);
      const spinAngle = r * parameters.spin * (6.0 / parameters.radius); // Angular spin scale
      const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

      const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * r;
      
      // Volumetric flared thickness: thick near center (1.6 units), thin at edge (0.35 units)
      const flare = 1.6 * Math.exp(-r / 18.0) + 0.35;
      const randomY = gauss() * flare;
      const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * r;

      positions[i3] = Math.cos(branchAngle + spinAngle) * r + randomX;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + randomZ;

      // Stage-by-stage color interpolation for rich color transitions
      const col = new THREE.Color();
      if (r < parameters.radius * 0.1) {
        col.copy(cCore).lerp(cInner, r / (parameters.radius * 0.1));
      } else if (r < parameters.radius * 0.35) {
        col.copy(cInner).lerp(cMid, (r - parameters.radius * 0.1) / (parameters.radius * 0.25));
      } else if (r < parameters.radius * 0.7) {
        col.copy(cMid).lerp(cOuter, (r - parameters.radius * 0.35) / (parameters.radius * 0.35));
      } else {
        col.copy(cOuter).lerp(cEdge, (r - parameters.radius * 0.7) / (parameters.radius * 0.3));
      }

      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;

      // Regular stars are crisp and small
      scales[starIdx] = 0.15 + Math.random() * 0.85;

      // Radial boundaries fades
      const fi = THREE.MathUtils.smoothstep(1.2, 5.0, r);
      const fo = THREE.MathUtils.smoothstep(parameters.radius, parameters.radius - 8.0, r);
      alphas[starIdx] = fi * fo;

      starIdx++;
    }

    // Scattered Disk Haze Stars (properly flared)
    for (let i = 0; i < parameters.diskCount; i++) {
      const i3 = starIdx * 3;
      const r = Math.random() * parameters.radius;
      const angle = Math.random() * Math.PI * 2;
      
      const randomY = gauss() * 0.6 * (1.0 - r / parameters.radius);

      positions[i3] = Math.cos(angle) * r;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] = Math.sin(angle) * r;

      const col = cOuter.clone().lerp(cEdge, Math.random() * 0.65);
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;

      scales[starIdx] = 0.1 + Math.random() * 0.65;

      const fi = THREE.MathUtils.smoothstep(1.5, 4.0, r);
      const fo = THREE.MathUtils.smoothstep(parameters.radius, parameters.radius - 6.0, r);
      alphas[starIdx] = fi * fo * 0.75; // Slightly dimmer background disk stars

      starIdx++;
    }

    // 3. Generate Supergiant Bright Cross-Flared Stars
    const brightPositions = new Float32Array(parameters.brightCount * 3);
    const brightColors = new Float32Array(parameters.brightCount * 3);
    const brightScales = new Float32Array(parameters.brightCount);
    const brightAlphas = new Float32Array(parameters.brightCount);

    for (let i = 0; i < parameters.brightCount; i++) {
      const i3 = i * 3;
      // Scatter primarily in the spiral arms
      const r = 1.8 + Math.random() * (parameters.radius - 4.8);
      const spinAngle = r * parameters.spin * (6.0 / parameters.radius);
      const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

      const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * r * 0.8;
      const flare = 1.2 * Math.exp(-r / 18.0) + 0.25;
      const randomY = gauss() * flare;
      const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * r * 0.8;

      brightPositions[i3] = Math.cos(branchAngle + spinAngle) * r + randomX;
      brightPositions[i3 + 1] = randomY;
      brightPositions[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + randomZ;

      // Giant stars are white-hot, light blue, or yellow
      const col = new THREE.Color();
      const randVal = Math.random();
      if (randVal < 0.45) {
        col.copy(cCore); // Bright warm white core
      } else if (randVal < 0.8) {
        col.copy(cInner); // Inner domain color (light cyan/pink/yellow)
      } else {
        col.copy(cMid); // Saturated mid color
      }

      brightColors[i3] = col.r;
      brightColors[i3 + 1] = col.g;
      brightColors[i3 + 2] = col.b;

      // Heavy-tailed scales to make them stand out
      brightScales[i] = 1.0 + Math.random() * 2.2;

      const fi = THREE.MathUtils.smoothstep(1.5, 5.0, r);
      const fo = THREE.MathUtils.smoothstep(parameters.radius, parameters.radius - 8.0, r);
      brightAlphas[i] = fi * fo * 0.95;
    }

    // 4. Generate Volumetric Nebula Gas Clumps
    const gasPositions = new Float32Array(parameters.gasCount * 3);
    const gasColors = new Float32Array(parameters.gasCount * 3);
    const gasScales = new Float32Array(parameters.gasCount);
    const gasAlphas = new Float32Array(parameters.gasCount);

    for (let i = 0; i < parameters.gasCount; i++) {
      const i3 = i * 3;
      const isBulge = Math.random() < 0.28;

      if (isBulge) {
        const r = Math.pow(Math.random(), 2.0) * parameters.radius * 0.35;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2.0 * Math.random() - 1.0);

        gasPositions[i3] = r * Math.sin(phi) * Math.cos(theta);
        gasPositions[i3 + 1] = r * Math.cos(phi) * 0.75;
        gasPositions[i3 + 2] = r * Math.sin(phi) * Math.sin(theta);

        const mixedColor = cCore.clone().lerp(cInner, Math.random() * 0.7);
        gasColors[i3] = mixedColor.r;
        gasColors[i3 + 1] = mixedColor.g;
        gasColors[i3 + 2] = mixedColor.b;

        gasScales[i] = 2.5 + Math.random() * 3.5;
        gasAlphas[i] = 0.55 * (1.0 - r / (parameters.radius * 0.35));
      } else {
        const r = 1.0 + Math.random() * (parameters.radius - 2.0);
        const spinAngle = r * parameters.spin * (6.0 / parameters.radius);
        const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

        const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * r * 1.3;
        const flare = 2.4 * Math.exp(-r / 18.0) + 0.6; // Volumetrically thick flare
        const randomY = gauss() * flare;
        const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * r * 1.3;

        gasPositions[i3] = Math.cos(branchAngle + spinAngle) * r + randomX;
        gasPositions[i3 + 1] = randomY;
        gasPositions[i3 + 2] = Math.sin(branchAngle + spinAngle) * r + randomZ;

        const col = new THREE.Color();
        if (r < parameters.radius * 0.15) {
          col.copy(cCore).lerp(cInner, r / (parameters.radius * 0.15));
        } else if (r < parameters.radius * 0.45) {
          col.copy(cInner).lerp(cMid, (r - parameters.radius * 0.15) / (parameters.radius * 0.3));
        } else if (r < parameters.radius * 0.75) {
          col.copy(cMid).lerp(cOuter, (r - parameters.radius * 0.45) / (parameters.radius * 0.3));
        } else {
          col.copy(cOuter).lerp(cEdge, (r - parameters.radius * 0.75) / (parameters.radius * 0.25));
        }

        gasColors[i3] = col.r;
        gasColors[i3 + 1] = col.g;
        gasColors[i3 + 2] = col.b;

        gasScales[i] = 1.8 + Math.random() * 2.8;
        
        const fi = THREE.MathUtils.smoothstep(0.8, 3.5, r);
        const fo = THREE.MathUtils.smoothstep(parameters.radius, parameters.radius - 8.0, r);
        gasAlphas[i] = fi * fo * 0.45;
      }
    }
    // Fisher-Yates Shuffle on bulge stars
    for (let i = parameters.bulgeCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      let temp = bulgePositions[i * 3];
      bulgePositions[i * 3] = bulgePositions[j * 3];
      bulgePositions[j * 3] = temp;
      temp = bulgePositions[i * 3 + 1];
      bulgePositions[i * 3 + 1] = bulgePositions[j * 3 + 1];
      bulgePositions[j * 3 + 1] = temp;
      temp = bulgePositions[i * 3 + 2];
      bulgePositions[i * 3 + 2] = bulgePositions[j * 3 + 2];
      bulgePositions[j * 3 + 2] = temp;
      temp = bulgeColors[i * 3];
      bulgeColors[i * 3] = bulgeColors[j * 3];
      bulgeColors[j * 3] = temp;
      temp = bulgeColors[i * 3 + 1];
      bulgeColors[i * 3 + 1] = bulgeColors[j * 3 + 1];
      bulgeColors[j * 3 + 1] = temp;
      temp = bulgeColors[i * 3 + 2];
      bulgeColors[i * 3 + 2] = bulgeColors[j * 3 + 2];
      bulgeColors[j * 3 + 2] = temp;
      temp = bulgeScales[i];
      bulgeScales[i] = bulgeScales[j];
      bulgeScales[j] = temp;
      temp = bulgeAlphas[i];
      bulgeAlphas[i] = bulgeAlphas[j];
      bulgeAlphas[j] = temp;
    }

    // Fisher-Yates Shuffle on regular stars (arms + disk)
    for (let i = totalCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      let temp = positions[i * 3];
      positions[i * 3] = positions[j * 3];
      positions[j * 3] = temp;
      temp = positions[i * 3 + 1];
      positions[i * 3 + 1] = positions[j * 3 + 1];
      positions[j * 3 + 1] = temp;
      temp = positions[i * 3 + 2];
      positions[i * 3 + 2] = positions[j * 3 + 2];
      positions[j * 3 + 2] = temp;
      temp = colors[i * 3];
      colors[i * 3] = colors[j * 3];
      colors[j * 3] = temp;
      temp = colors[i * 3 + 1];
      colors[i * 3 + 1] = colors[j * 3 + 1];
      colors[j * 3 + 1] = temp;
      temp = colors[i * 3 + 2];
      colors[i * 3 + 2] = colors[j * 3 + 2];
      colors[j * 3 + 2] = temp;
      temp = scales[i];
      scales[i] = scales[j];
      scales[j] = temp;
      temp = alphas[i];
      alphas[i] = alphas[j];
      alphas[j] = temp;
    }

    // Fisher-Yates Shuffle on bright stars
    for (let i = parameters.brightCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      let temp = brightPositions[i * 3];
      brightPositions[i * 3] = brightPositions[j * 3];
      brightPositions[j * 3] = temp;
      temp = brightPositions[i * 3 + 1];
      brightPositions[i * 3 + 1] = brightPositions[j * 3 + 1];
      brightPositions[j * 3 + 1] = temp;
      temp = brightPositions[i * 3 + 2];
      brightPositions[i * 3 + 2] = brightPositions[j * 3 + 2];
      brightPositions[j * 3 + 2] = temp;
      temp = brightColors[i * 3];
      brightColors[i * 3] = brightColors[j * 3];
      brightColors[j * 3] = temp;
      temp = brightColors[i * 3 + 1];
      brightColors[i * 3 + 1] = brightColors[j * 3 + 1];
      brightColors[j * 3 + 1] = temp;
      temp = brightColors[i * 3 + 2];
      brightColors[i * 3 + 2] = brightColors[j * 3 + 2];
      brightColors[j * 3 + 2] = temp;
      temp = brightScales[i];
      brightScales[i] = brightScales[j];
      brightScales[j] = temp;
      temp = brightAlphas[i];
      brightAlphas[i] = brightAlphas[j];
      brightAlphas[j] = temp;
    }

    // Fisher-Yates Shuffle on gas clumps
    for (let i = parameters.gasCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      let temp = gasPositions[i * 3];
      gasPositions[i * 3] = gasPositions[j * 3];
      gasPositions[j * 3] = temp;
      temp = gasPositions[i * 3 + 1];
      gasPositions[i * 3 + 1] = gasPositions[j * 3 + 1];
      gasPositions[j * 3 + 1] = temp;
      temp = gasPositions[i * 3 + 2];
      gasPositions[i * 3 + 2] = gasPositions[j * 3 + 2];
      gasPositions[j * 3 + 2] = temp;
      temp = gasColors[i * 3];
      gasColors[i * 3] = gasColors[j * 3];
      gasColors[j * 3] = temp;
      temp = gasColors[i * 3 + 1];
      gasColors[i * 3 + 1] = gasColors[j * 3 + 1];
      gasColors[j * 3 + 1] = temp;
      temp = gasColors[i * 3 + 2];
      gasColors[i * 3 + 2] = gasColors[j * 3 + 2];
      gasColors[j * 3 + 2] = temp;
      temp = gasScales[i];
      gasScales[i] = gasScales[j];
      gasScales[j] = temp;
      temp = gasAlphas[i];
      gasAlphas[i] = gasAlphas[j];
      gasAlphas[j] = temp;
    }

    return {
      positions, colors, scales, alphas,
      bulgePositions, bulgeColors, bulgeScales, bulgeAlphas,
      brightPositions, brightColors, brightScales, brightAlphas,
      gasPositions, gasColors, gasScales, gasAlphas
    };
  }, [domainId]);

  // Shader Material for the gaseous FBM nebula disk (Face-on detailed reference planes)
  const createNebulaMaterial = (insideColorHex: string, middleColorHex: string, outsideColorHex: string, scrollSpeed: number) => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
        uInsideColor: { value: new THREE.Color(insideColorHex) },
        uMiddleColor: { value: new THREE.Color(middleColorHex) },
        uOutsideColor: { value: new THREE.Color(outsideColorHex) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec2 vUv;
        uniform float uTime;
        uniform float uOpacity;
        uniform vec3 uInsideColor;
        uniform vec3 uMiddleColor;
        uniform vec3 uOutsideColor;

        float hash(float n) { return fract(sin(n) * 43758.5453123); }
        float noise(vec3 x) {
          vec3 p = floor(x);
          vec3 f = fract(x);
          f = f*f*(3.0-2.0*f);
          float n = p.x + p.y*57.0 + 113.0*p.z;
          return mix(mix(mix(hash(n+0.0), hash(n+1.0), f.x),
                         mix(hash(n+57.0), hash(n+58.0), f.x), f.y),
                     mix(mix(hash(n+113.0), hash(n+114.0), f.x),
                         mix(hash(n+170.0), hash(n+171.0), f.x), f.y), f.z);
        }

        float fbm(vec3 p) {
          float value = 0.0;
          float amplitude = 0.5;
          float frequency = 1.0;
          for (int i = 0; i < ${FBM_ITERS}; i++) {
            value += amplitude * noise(p * frequency);
            frequency *= 2.0;
            amplitude *= 0.5;
          }
          return value;
        }

        void main() {
          vec2 uvCoords = vUv - vec2(0.5);
          float r = length(uvCoords);

          if (r > 0.5) discard;

          float dist = r * 2.0;
          float angle = atan(uvCoords.y, uvCoords.x);
          float spin = 4.2;
          float spiral = angle - dist * spin;
          float branches = sin(spiral * 3.0);

          vec3 noiseCoords = vec3(uvCoords * 7.5, uTime * ${scrollSpeed.toFixed(3)});
          float n = fbm(noiseCoords + vec3(branches * 0.45));

          float armDensity = smoothstep(-0.75, 0.28, branches);
          float radialDensity = smoothstep(1.0, 0.06, dist) * smoothstep(0.0, 0.09, dist);
          float gasGlow = n * armDensity * radialDensity * 0.45;

          vec3 gasColor = uInsideColor;
          if (dist < 0.35) {
            gasColor = mix(uInsideColor, uMiddleColor, dist / 0.35);
          } else {
            gasColor = mix(uMiddleColor, uOutsideColor, (dist - 0.35) / 0.65);
          }

          float hiiIntensity = 0.0;
          ${FBM_ITERS >= 3 ? `
          float hiiNoise = fbm(vec3(uvCoords * 22.0, uTime * ${ (scrollSpeed * 2.2).toFixed(3) }));
          hiiIntensity = smoothstep(0.66, 0.85, hiiNoise) * armDensity * radialDensity * 0.8;
          ` : ''}
          vec3 hiiColor = vec3(1.0, 0.05, 0.35); // glowing starburst pink-red

          vec3 finalColor = (gasColor * gasGlow + hiiColor * hiiIntensity) * uOpacity;
          float finalAlpha = (gasGlow + hiiIntensity * 0.65) * uOpacity;

          gl_FragColor = vec4(finalColor, finalAlpha);
        }
      `,
    });
  };

  // Stacked scrolling nebula material layers
  const { nebula1Material, nebula2Material } = useMemo(() => {
    let inHex = '#ffffff', midHex = '#ff0066', outHex = '#0044ff';

    if (domainId === 'computer-science') {
      inHex = '#a5f3fc'; midHex = '#3b82f6'; outHex = '#4f46e5';
    } else if (domainId === 'space') {
      inHex = '#f472b6'; midHex = '#8b5cf6'; outHex = '#06b6d4';
    } else if (domainId === 'philosophy') {
      inHex = '#fbbf24'; midHex = '#f97316'; outHex = '#f43f5e';
    }

    const n1 = createNebulaMaterial(inHex, midHex, outHex, 0.07);
    const n2 = createNebulaMaterial(midHex, outHex, inHex, 0.045); // Reversed/alternated offsets
    return { nebula1Material: n1, nebula2Material: n2 };
  }, [domainId]);

  // Star points shader materials
  const starShaderUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSize: { value: parameters.size },
    uPixelRatio: { value: 1.0 },
    uOpacity: { value: 1.0 },
    uTexture: { value: starTexture }
  }), [starTexture]);

  const bulgeShaderUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSize: { value: parameters.size * 0.65 },
    uPixelRatio: { value: 1.0 },
    uOpacity: { value: 0.8 },
    uTexture: { value: starTexture }
  }), [starTexture]);

  const starsMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    uniforms: starShaderUniforms,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), []);

  const bulgeMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    uniforms: bulgeShaderUniforms,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), []);

  // Gas material
  const gasShaderUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSize: { value: 5.6 }, // adjusted dynamically in useEffect
    uPixelRatio: { value: 1.0 },
    uOpacity: { value: 1.0 },
    uTexture: { value: nebulaCloudTexture }
  }), [nebulaCloudTexture]);

  const gasMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: GAS_VERT,
    fragmentShader: GAS_FRAG,
    uniforms: gasShaderUniforms,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), []);

  // Bright supergiants shader materials
  const brightShaderUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uSize: { value: parameters.size * 1.35 },
    uPixelRatio: { value: 1.0 },
    uOpacity: { value: 1.0 },
    uTexture: { value: brightStarTexture }
  }), [brightStarTexture]);

  const brightMaterial = useMemo(() => new THREE.ShaderMaterial({
    vertexShader: `
      uniform float uTime;
      uniform float uSize;
      uniform float uPixelRatio;
      uniform float uOpacity;
      attribute float aScale;
      attribute float aAlpha;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = color;
        vAlpha = aAlpha * uOpacity;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        
        // Slow breathing twinkle frequency for giant stars
        float twinkle = sin(uTime * 1.4 + position.x * 6.7 + position.z * 4.2) * 0.45 + 0.55;
        gl_PointSize = uSize * aScale * twinkle * uPixelRatio * (180.0 / -mvPosition.z);
      }
    `,
    fragmentShader: STAR_FRAG,
    uniforms: brightShaderUniforms,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  }), []);

  useEffect(() => {
    const M = TIER_MULTIPLIER[graphicsTier];
    const dpr = Math.min(window.devicePixelRatio, PIXEL_RATIO_CAP[graphicsTier]);

    // Update draw ranges dynamically
    if (bulgeRef.current) bulgeRef.current.geometry.setDrawRange(0, Math.round(parameters.bulgeCount * M));
    if (starsRef.current) starsRef.current.geometry.setDrawRange(0, Math.round((parameters.armsCount + parameters.diskCount) * M));
    if (brightRef.current) brightRef.current.geometry.setDrawRange(0, Math.round(parameters.brightCount * M));
    if (gasRef.current) gasRef.current.geometry.setDrawRange(0, Math.round(parameters.gasCount * M));

    // Update pixel ratio uniforms directly (avoid material recreation)
    starsMaterial.uniforms.uPixelRatio.value = dpr;
    bulgeMaterial.uniforms.uPixelRatio.value = dpr;
    gasMaterial.uniforms.uPixelRatio.value = dpr;
    brightMaterial.uniforms.uPixelRatio.value = dpr;

    // Adjust gas size dynamically based on tier
    gasMaterial.uniforms.uSize.value = graphicsTier === 'low' ? 4.2 : 5.6;
  }, [graphicsTier, starsMaterial, bulgeMaterial, gasMaterial, brightMaterial]);

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    frameCount.current++;

    if (groupRef.current) {
      groupRef.current.rotation.y = elapsed * 0.045;
    }

    const targetOpacity = isDimmed ? 0.15 : 1.0;

    // On low/medium: skip every other frame for uniform updates
    // Rotation is still smooth — only shader time/opacity is throttled
    const shouldUpdate = DEVICE_TIER === 'high' || (frameCount.current & 1) === 0;
    if (!shouldUpdate) return;

    const lerpSpeed = 0.1;
    bulgeMaterial.uniforms.uTime.value = elapsed;
    bulgeMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(bulgeMaterial.uniforms.uOpacity.value, targetOpacity * 0.8, lerpSpeed);

    starsMaterial.uniforms.uTime.value = elapsed;
    starsMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(starsMaterial.uniforms.uOpacity.value, targetOpacity, lerpSpeed);

    brightMaterial.uniforms.uTime.value = elapsed;
    brightMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(brightMaterial.uniforms.uOpacity.value, targetOpacity * 0.95, lerpSpeed);

    gasMaterial.uniforms.uTime.value = elapsed;
    gasMaterial.uniforms.uOpacity.value = THREE.MathUtils.lerp(gasMaterial.uniforms.uOpacity.value, targetOpacity * 0.78, lerpSpeed);

    nebula1Material.uniforms.uTime.value = elapsed;
    nebula1Material.uniforms.uOpacity.value = THREE.MathUtils.lerp(nebula1Material.uniforms.uOpacity.value, targetOpacity * 0.15, lerpSpeed);

    nebula2Material.uniforms.uTime.value = elapsed;
    nebula2Material.uniforms.uOpacity.value = THREE.MathUtils.lerp(nebula2Material.uniforms.uOpacity.value, targetOpacity * 0.10, lerpSpeed);
  });

  return (
    <group position={center}>
      <group ref={groupRef}>
        {/* 1. Volumetric Dual-Layer Detailed Reference Planes */}
        <mesh position={[0, -0.4, 0]} rotation={[-Math.PI * 0.5, 0, 0]} material={nebula1Material}>
          <planeGeometry args={[parameters.radius * 2.3, parameters.radius * 2.3]} />
        </mesh>
        {graphicsTier === 'high' && (
          <mesh position={[0, 0.4, 0]} rotation={[-Math.PI * 0.5, 0.1, 0.1]} material={nebula2Material}>
            <planeGeometry args={[parameters.radius * 2.5, parameters.radius * 2.5]} />
          </mesh>
        )}

        {/* 2. True 3D Gaseous Nebula Clumps */}
        <points ref={gasRef} material={gasMaterial} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[gasPositions, 3]} />
            <bufferAttribute attach="attributes-color" args={[gasColors, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[gasScales, 1]} />
            <bufferAttribute attach="attributes-aAlpha" args={[gasAlphas, 1]} />
          </bufferGeometry>
        </points>

        {/* 3. Twinkling Bulge Core Stars */}
        <points ref={bulgeRef} material={bulgeMaterial} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[bulgePositions, 3]} />
            <bufferAttribute attach="attributes-color" args={[bulgeColors, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[bulgeScales, 1]} />
            <bufferAttribute attach="attributes-aAlpha" args={[bulgeAlphas, 1]} />
          </bufferGeometry>
        </points>

        {/* 4. Twinkling Regular Spiral Arms & Disk Stars */}
        <points ref={starsRef} material={starsMaterial} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-color" args={[colors, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
            <bufferAttribute attach="attributes-aAlpha" args={[alphas, 1]} />
          </bufferGeometry>
        </points>

        {/* 5. Bright Twinkling Supergiants */}
        <points ref={brightRef} material={brightMaterial} frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[brightPositions, 3]} />
            <bufferAttribute attach="attributes-color" args={[brightColors, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[brightScales, 1]} />
            <bufferAttribute attach="attributes-aAlpha" args={[brightAlphas, 1]} />
          </bufferGeometry>
        </points>
      </group>
    </group>
  );
}
