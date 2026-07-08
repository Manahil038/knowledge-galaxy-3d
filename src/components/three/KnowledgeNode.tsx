import { useRef, useMemo, useState, useCallback } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { KnowledgeNode as KNType } from '../../types/knowledge';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { domains, resolveNodePosition } from '../../data/knowledgeGraph';
import { audioService } from '../../services/audioService';
import { BlackHoleGalaxy } from './BlackHoleGalaxy';

interface KnowledgeNodeProps {
  node: KNType;
}

// ── GLSL 3D Simplex & FBM Noise Header ────────────────────────
const GLSL_NOISE_HEADER = `
  float hash(vec3 p) {
    p = fract(p * vec3(443.8975, 397.2973, 491.1871));
    p += dot(p.xyz, p.yzx + 19.19);
    return fract(p.x * p.y * p.z);
  }
  
  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), u.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y),
      u.z
    );
  }
  
  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p *= 2.0;
      amplitude *= 0.5;
    }
    return value;
  }
`;

// Shared geometries created once globally to prevent buffer reallocation and GC churn
const sphereGeomSimple = new THREE.SphereGeometry(1, 12, 12);
const sphereGeomDetailed = new THREE.SphereGeometry(1, 64, 64);
const sphereGeomMedium = new THREE.SphereGeometry(1, 32, 32);
const sphereGeomLow = new THREE.SphereGeometry(1, 20, 20);
const sphereGeomMoon = new THREE.SphereGeometry(1, 48, 48);
const ringGeomSaturn = new THREE.RingGeometry(1.5, 2.4, 64);
const ringGeomIce = new THREE.RingGeometry(1.3, 1.9, 64); // Faint rings for ice giants
const coneGeomJet = new THREE.ConeGeometry(0.4, 4.5, 16, 1, true);
const planeGeomDisk = new THREE.PlaneGeometry(13, 13);

// Pre-allocated scratch vector — shared across ALL KnowledgeNode instances
// Prevents `new THREE.Vector3()` GC pressure inside the hot useFrame loop
const _scratchV3 = new THREE.Vector3();

export function KnowledgeNode({ node }: KnowledgeNodeProps) {
  const groupRef = useRef<THREE.Group>(null!);
  const coreRef = useRef<THREE.Mesh>(null!);
  const secondaryRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.Sprite>(null!);
  const rimRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const jetsRef = useRef<THREE.Group>(null!);
  const flareRef = useRef<THREE.Mesh>(null!);
  const nebulaRef = useRef<THREE.Mesh>(null!);
  const nebulaOuterRef = useRef<THREE.Mesh>(null!);

  const [hovered, setHovered] = useState(false);
  const [isFar, setIsFar] = useState(true);
  // LOD hysteresis: prevents flicker at the transition boundary
  const farHysteresis = useRef(true); // tracks actual LOD state with hysteresis

  const {
    nodes,
    selectNode,
    hoverNode,
    selectedNodeId,
    hoveredNodeId,
    orbitsPaused,
    nodesExpanding,
    activeDomainId,
    graphicsTier,
  } = useKnowledgeStore();

  const domain = domains.find((d) => d.id === node.domainId);
  const domainColor = useMemo(() => new THREE.Color(node.color), [node.color]);
  const isSelected = selectedNodeId === node.id;
  const isHovered = hoveredNodeId === node.id || hovered;
  const isExpanding = nodesExpanding[node.id];

  // Base scale parameters (scaled up for HD shader visibility)
  const baseSize = useMemo(() => {
    switch (node.type) {
      case 'black-hole': return 3.2;
      case 'star': return 1.0 + node.importance * 0.6;
      case 'planet': return 0.44 + node.importance * 0.32;
      case 'moon': return 0.16 + node.importance * 0.16;
      default: return 0.6;
    }
  }, [node.type, node.importance]);

  const targetScale = isSelected ? 1.55 : isHovered ? 1.3 : 1.0;
  const scaleRef = useRef(1);

  const sphereGeomToUse = useMemo(() => {
    if (graphicsTier === 'high') return sphereGeomDetailed;
    if (graphicsTier === 'medium') return sphereGeomMedium;
    return sphereGeomLow;
  }, [graphicsTier]);

  const moonGeomToUse = useMemo(() => {
    if (graphicsTier === 'high') return sphereGeomMoon;
    if (graphicsTier === 'medium') return sphereGeomMedium;
    return sphereGeomLow;
  }, [graphicsTier]);

  const isRocky = node.visualType === 'rocky' || node.visualType === 'cratered-moon' || node.visualType === 'icy-moon' || node.type === 'moon';
  const isVolcanic = node.visualType === 'volcanic';
  const isGasGiant = node.visualType === 'gas-giant';
  const isIceGiant = node.visualType === 'ice-giant';
  const isOcean = node.visualType === 'ocean';
  const isStarType = node.type === 'star' || node.visualType === 'pulsar';
  const isBlackHole = node.visualType === 'black-hole';

  const visualTypeValue = useMemo(() => {
    if (node.visualType === 'gas-giant') return 2.0;
    if (node.visualType === 'ocean') return 3.0;
    if (node.visualType === 'volcanic') return 1.0;
    if (node.visualType === 'ice-giant') return 4.0;
    return 0.0; // rocky, cratered-moon, icy-moon, etc.
  }, [node.visualType]);

  // 1. Rocky Planet Material (3D Vertex Displacement + 3D Bump Mapping)
  const rockyShaderMaterial = useMemo(() => {
    if (!isRocky) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
        uVisualType: { value: node.visualType === 'cratered-moon' ? 5.0 : node.visualType === 'icy-moon' ? 6.0 : 0.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          
          // Crater and ridge vertex displacement deforms the sphere outline
          float n = fbm(position * 3.5);
          float crater = smoothstep(0.40, 0.46, noise(position * 7.0)) * 0.05;
          float height = n * 0.07 - crater;
          vec3 displacedPos = position + normal * height;
          
          vec4 mvPosition = modelViewMatrix * vec4(displacedPos, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uVisualType;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          
          // Finite differences to perturb normal based on noise (volumetric bump mapping)
          vec3 eps = vec3(0.005, 0.0, 0.0);
          float nL = fbm(vPosition - eps.xyy * 4.0);
          float nR = fbm(vPosition + eps.xyy * 4.0);
          float nD = fbm(vPosition - eps.yxy * 4.0);
          float nU = fbm(vPosition + eps.yxy * 4.0);
          float nB = fbm(vPosition - eps.yyx * 4.0);
          float nF = fbm(vPosition + eps.yyx * 4.0);
          vec3 bumpNormal = normalize(norm + vec3(nR - nL, nU - nD, nF - nB) * 0.35);
          
          vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
          float diff = max(dot(bumpNormal, lightDir), 0.0);
          
          // Rocky body texturing with high-frequency noise layers to prevent pixelation when zoomed in
          float baseNoise = fbm(vPosition * 8.0);
          float detailNoise = fbm(vPosition * 24.0) * 0.25;
          float microNoise = fbm(vPosition * 72.0) * 0.08;
          float surfaceNoise = baseNoise + detailNoise + microNoise;
          
          vec3 rockColor;
          
          if (uVisualType > 5.5) {
            // 6.0: Icy Moon - cracked frozen shell with blue-white tint (like Europa/Enceladus)
            vec3 iceBase = mix(vec3(0.58, 0.80, 0.95), vec3(0.92, 0.96, 1.0), surfaceNoise);
            
            // European cracked lines (fractured lines) using narrow noise bands
            float cracks = smoothstep(0.48, 0.52, fbm(vPosition * 6.5));
            float fineCracks = smoothstep(0.49, 0.51, fbm(vPosition * 18.0)) * 0.5;
            vec3 crackColor = mix(uColor * 0.5, vec3(0.18, 0.12, 0.28), 0.55);
            
            rockColor = mix(iceBase, crackColor, max(cracks * 0.40, fineCracks));
            
            // Polar regions have slightly more frozen snow
            float polar = smoothstep(0.55, 0.85, abs(vPosition.y));
            rockColor = mix(rockColor, vec3(0.98, 0.99, 1.0), polar * 0.3);
          }
          else if (uVisualType > 4.5) {
            // 5.0: Cratered Moon - gray, heavily cratered body with dust details (like our Moon)
            vec3 moonBase = mix(vec3(0.18, 0.18, 0.20), vec3(0.48, 0.48, 0.50), surfaceNoise);
            // Stronger craters displacement shading
            float craterShadow = smoothstep(0.38, 0.45, noise(vPosition * 7.5));
            float microCrater = smoothstep(0.44, 0.48, noise(vPosition * 24.0)) * 0.45;
            
            rockColor = mix(moonBase, moonBase * 0.32, max(craterShadow, microCrater));
            rockColor = mix(rockColor, uColor, 0.10); // subtle domain tint
          }
          else {
            // 0.0: Rocky Planet - colorful mineral crust with polar ice caps and bump relief
            vec3 normalBase = mix(vec3(0.20, 0.18, 0.16), vec3(0.46, 0.42, 0.38), surfaceNoise);
            rockColor = mix(normalBase, uColor, 0.35); // stronger domain color tint
            
            // Craters and valleys
            float craterShadow = smoothstep(0.40, 0.46, noise(vPosition * 7.0));
            float microCrater = smoothstep(0.45, 0.50, noise(vPosition * 22.0)) * 0.4;
            rockColor = mix(rockColor, rockColor * 0.4, max(craterShadow, microCrater));
            
            // Polar ice caps (pristine white caps at the north and south poles)
            float polarNoise = fbm(vPosition * 12.0) * 0.08;
            float iceMask = smoothstep(0.68, 0.78, abs(vPosition.y) + polarNoise);
            rockColor = mix(rockColor, vec3(0.96, 0.98, 1.0), iceMask);
          }
          
          vec3 viewDir = normalize(vViewPosition);
          vec3 halfDir = normalize(lightDir + viewDir);
          
          // Specular highlights: icy is highly reflective, rocky is matte
          float specPower = uVisualType > 5.5 ? 45.0 : 8.0;
          float specIntensity = uVisualType > 5.5 ? 0.38 : 0.04;
          float spec = pow(max(dot(bumpNormal, halfDir), 0.0), specPower) * specIntensity;
          
          vec3 finalColor = rockColor * (diff * 0.88 + 0.12) + vec3(0.85, 0.92, 1.0) * spec;
          
          // Subtle atmosphere rim glow for extra visual polish
          float rim = pow(1.0 - max(dot(norm, viewDir), 0.0), 3.5);
          finalColor += uColor * rim * 0.25;
          
          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, isRocky, node.visualType]);

  // 2. Volcanic Planet Material (animated glowing magma fissures)
  const volcanicShaderMaterial = useMemo(() => {
    if (!isVolcanic) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          
          // Perturb normal for cracks relief
          vec3 eps = vec3(0.005, 0.0, 0.0);
          float nL = fbm(vPosition - eps.xyy * 3.0);
          float nR = fbm(vPosition + eps.xyy * 3.0);
          float nD = fbm(vPosition - eps.yxy * 3.0);
          float nU = fbm(vPosition + eps.yxy * 3.0);
          float nB = fbm(vPosition - eps.yyx * 3.0);
          float nF = fbm(vPosition + eps.yyx * 3.0);
          vec3 bumpNormal = normalize(norm + vec3(nR - nL, nU - nD, nF - nB) * 0.2);
          
          vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
          float diff = max(dot(bumpNormal, lightDir), 0.0);
          
          // Basalt rock base with micro-detailed cracks
          float baseNoise = fbm(vPosition * 8.0);
          float detailNoise = fbm(vPosition * 28.0) * 0.22;
          float basaltNoise = baseNoise + detailNoise;
          vec3 basalt = mix(vec3(0.04, 0.04, 0.05), vec3(0.14, 0.14, 0.16), basaltNoise);
          
          // Pulsing cracked veins of lava flowing over time
          vec3 magmaCoord = vPosition * 4.2 + vec3(0.0, uTime * 0.08, uTime * 0.05);
          float vein = smoothstep(0.48, 0.53, fbm(magmaCoord));
          // High frequency micro fissures for ultra detail
          float microVein = smoothstep(0.51, 0.54, fbm(vPosition * 18.0 - vec3(uTime * 0.04, 0.0, 0.0))) * 0.35;
          
          vec3 viewDir = normalize(vViewPosition);
          vec3 halfDir = normalize(lightDir + viewDir);
          float spec = pow(max(dot(bumpNormal, halfDir), 0.0), 12.0) * 0.03 * (1.0 - max(vein, microVein));
          
          // Glowing hot magma (pulsing slowly)
          vec3 magmaColor = vec3(1.0, 0.28, 0.04) * (sin(uTime * 1.5) * 0.25 + 0.75);
          
          vec3 col = mix(basalt * (diff * 0.85 + 0.15) + vec3(0.6) * spec, magmaColor, max(vein, microVein));
          gl_FragColor = vec4(col, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, isVolcanic]);

  // 3. Gas Giant Material (atmospheric band winds and giant red storm vortex)
  const gasGiantShaderMaterial = useMemo(() => {
    if (!isGasGiant) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
          float diff = max(dot(norm, lightDir), 0.0);
          
          // horizontal band structures shifted dynamically
          vec3 bandCoord = vPosition * 2.2 + vec3(uTime * 0.07, 0.0, 0.0);
          float bandFactor = sin(vPosition.y * 16.0 + fbm(bandCoord) * 2.0) * 0.5 + 0.5;
          
          // Micro-bands detail noise to prevent pixelation and look like high-def atmospheric shears
          float microBands = sin(vPosition.y * 72.0 + fbm(vPosition * 12.0) * 3.0) * 0.12;
          float factor = clamp(bandFactor + microBands, 0.0, 1.0);
          
          vec3 bandDark = uColor * 0.22;
          vec3 bandLight = mix(uColor, vec3(1.0, 0.94, 0.84), 0.50);
          vec3 gasBase = mix(bandDark, bandLight, factor);
          
          // Jupiter-like red vortex storm simulation with high-frequency shear lines
          float theta = atan(vPosition.z, vPosition.x);
          vec2 stormUV = vec2(theta / 3.14159, vPosition.y);
          vec2 stormCenter = vec2(0.20, -0.18);
          float distToStorm = length(stormUV - stormCenter);
          
          // Swirling storm pattern detail
          float swirl = sin(distToStorm * 48.0 - uTime * 3.0) * 0.15;
          float stormMask = smoothstep(0.12, 0.0, distToStorm + swirl);
          
          vec3 stormColor = vec3(0.85, 0.18, 0.06) * (sin(uTime * 1.5) * 0.2 + 0.8);
          // Add micro detail noise to the storm
          stormColor += vec3(0.2, 0.1, 0.0) * fbm(vPosition * 24.0);
          
          vec3 col = mix(gasBase, stormColor, stormMask);
          
          vec3 viewDir = normalize(vViewPosition);
          vec3 halfDir = normalize(lightDir + viewDir);
          float spec = pow(max(dot(norm, halfDir), 0.0), 12.0) * 0.06;
          
          vec3 finalColor = col * (diff * 0.90 + 0.10) + vec3(1.0, 0.95, 0.88) * spec;
          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, isGasGiant]);

  // 3b. Ice Giant Material (Neptune/Uranus — deep teal/blue with swirling methane bands + aurora)
  const iceGiantShaderMaterial = useMemo(() => {
    if (!isIceGiant) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
          float diff = max(dot(norm, lightDir), 0.0);

          // ── Deep methane-ocean base color: rich teal-blue ──
          vec3 deepBlue = vec3(0.02, 0.10, 0.38);
          vec3 midBlue  = mix(uColor, vec3(0.0, 0.55, 0.88), 0.5);
          vec3 iceBlue  = vec3(0.55, 0.88, 1.0);

          // ── Slowly drifting turbulent cloud bands ──
          vec3 bandCoord = vPosition * 3.0 + vec3(uTime * 0.04, 0.0, uTime * 0.02);
          float bandFactor = sin(vPosition.y * 12.0 + fbm(bandCoord) * 3.5) * 0.5 + 0.5;
          float microBands = sin(vPosition.y * 56.0 + fbm(vPosition * 10.0) * 4.0) * 0.10;
          float factor = clamp(bandFactor + microBands, 0.0, 1.0);

          // ── Deep-pressure vortex (Great Dark Spot analog) ──
          float theta = atan(vPosition.z, vPosition.x);
          vec2 stormUV = vec2(theta / 3.14159, vPosition.y);
          vec2 stormCenter = vec2(-0.15, 0.25);
          float distToStorm = length(stormUV - stormCenter);
          float swirl = sin(distToStorm * 32.0 - uTime * 2.0) * 0.12;
          float stormMask = smoothstep(0.10, 0.0, distToStorm + swirl) * 0.8;
          vec3 stormColor = vec3(0.01, 0.02, 0.15); // deep dark spot

          // ── Polar aurora glow ──
          float polar = smoothstep(0.65, 1.0, abs(vPosition.y));
          float auroraNoise = fbm(vPosition * 8.0 + vec3(0.0, uTime * 0.12, 0.0)) * 0.5 + 0.5;
          vec3 auroraColor = mix(vec3(0.1, 1.0, 0.6), vec3(0.5, 0.2, 1.0), auroraNoise);
          float auroraAlpha = polar * auroraNoise * 0.6;

          // ── Combine ──
          vec3 baseColor = mix(deepBlue, midBlue, factor);
          baseColor = mix(baseColor, iceBlue, pow(factor, 3.0) * 0.4);
          baseColor = mix(baseColor, stormColor, stormMask);
          baseColor = mix(baseColor, auroraColor, auroraAlpha);

          // ── Specular highlight (icy atmosphere) ──
          vec3 halfDir = normalize(lightDir + viewDir);
          float spec = pow(max(dot(norm, halfDir), 0.0), 32.0) * 0.18;

          // ── Fresnel limb brightening ──
          float rim = pow(1.0 - max(dot(norm, viewDir), 0.0), 3.5);

          vec3 finalColor = baseColor * (diff * 0.85 + 0.15) + vec3(0.8, 0.95, 1.0) * spec;
          finalColor += uColor * rim * 0.35;

          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, isIceGiant]);

  // 4. Ocean Planet Material (continents and water specular)
  const oceanShaderMaterial = useMemo(() => {
    if (!isOcean) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
          float diff = max(dot(norm, lightDir), 0.0);
          
          // Generate 3D procedural continental landmasses with fine-grained coastlines
          float baseLand = fbm(vPosition * 2.8);
          float detailLand = fbm(vPosition * 14.0) * 0.15;
          float land = smoothstep(0.46, 0.49, baseLand + detailLand);
          
          vec3 deepWater = uColor * 0.15;
          // Greenish continental forest landmasses with micro desert/beach details
          vec3 landColor = mix(vec3(0.06, 0.22, 0.08), vec3(0.24, 0.38, 0.18), fbm(vPosition * 8.0));
          // Beach/sand outlines along land edges
          float beachMask = smoothstep(0.44, 0.47, baseLand + detailLand) * (1.0 - land);
          vec3 beachColor = vec3(0.88, 0.82, 0.65);
          
          vec3 col = mix(deepWater, landColor, land);
          col = mix(col, beachColor, beachMask * 0.7);
          
          // Specular light calculations on water
          vec3 viewDir = normalize(vViewPosition);
          vec3 halfDir = normalize(lightDir + viewDir);
          float spec = pow(max(dot(norm, halfDir), 0.0), 64.0) * 0.65;
          
          vec3 finalColor = col * (diff * 0.90 + 0.10);
          finalColor += vec3(0.85, 0.92, 1.0) * spec * (1.0 - land); // specular highlight on water only
          
          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, isOcean]);

  // 5. Ocean Planet Clouds Cover Material (Swirling clouds shell)
  const cloudsShaderMaterial = useMemo(() => {
    if (!isOcean) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uOpacity: { value: 1.0 },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vPosition;
        void main() {
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        uniform float uTime;
        varying vec3 vPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          // Cloud shapes moving at different speeds
          vec3 cloudCoord = vPosition * 3.5 + vec3(uTime * 0.06, 0.0, uTime * 0.04);
          float d = fbm(cloudCoord);
          float alpha = smoothstep(0.44, 0.58, d) * 0.65 * uOpacity;
          
          gl_FragColor = vec4(vec3(0.98), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [isOcean]);

  // 6. Fresnel Atmosphere Shader (Atmosphere Glow Shell)
  const atmosphereMaterial = useMemo(() => {
    if (isBlackHole) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uGlowPower: { value: 3.8 },
        uCoefficient: { value: 0.12 },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uGlowPower;
        uniform float uCoefficient;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          float intensity = pow(uCoefficient + 1.0 - dot(normal, viewDir), uGlowPower);
          gl_FragColor = vec4(uColor, intensity * uOpacity);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, [domainColor, isBlackHole]);

  // 7. Ultra HD Blazing Star Shader — Solar Granulation + Prominences + Coronal Loops
  const starPlasmaMaterial = useMemo(() => {
    if (!isStarType) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);

          // ── Solar convective granulation cells (high-freq cell structure) ──
          vec3 grainCoord = vPosition * 28.0 + vec3(uTime * 0.08, uTime * 0.18, 0.0);
          float cells = noise(grainCoord);
          // Sub-granulation micro-detail
          float microCell = noise(vPosition * 88.0 + vec3(uTime * 0.4, 0.0, 0.0)) * 0.15;
          float grain = smoothstep(0.32, 0.68, cells + microCell) * 0.25 + 0.75;

          // ── Multi-octave turbulent plasma flow ──
          float n1 = fbm(vPosition * 4.5 + vec3(uTime * 0.10, uTime * 0.08, 0.0));
          float n2 = fbm(vPosition * 9.0 - vec3(0.0, uTime * 0.16, uTime * 0.06));
          float n3 = fbm(vPosition * 18.0 + vec3(uTime * 0.22, 0.0, uTime * 0.18)) * 0.35;
          float pattern = n1 * n2 + n3 + 0.28;

          // ── Surface coloring: hot white core → orange-yellow → domain color ──
          vec3 hotWhite = vec3(1.0, 0.98, 0.92);
          vec3 coronaYellow = vec3(1.0, 0.82, 0.28);
          vec3 surfaceColor = mix(uColor * 0.7, coronaYellow, clamp(pattern, 0.0, 1.0));
          surfaceColor = mix(surfaceColor, hotWhite, clamp(pattern * 1.4 - 0.6, 0.0, 1.0));
          surfaceColor *= grain;

          // ── Solar prominences: bright filament arches erupting from limb ──
          // Prominence mask: strong near the rim and in specific angular bands
          float prominence1 = fbm(vPosition * 6.0 + vec3(uTime * 0.06, 0.0, 0.0));
          float prominence2 = fbm(vPosition * 6.0 + vec3(0.0, uTime * 0.07, 1.8));
          float prominenceMask = smoothstep(0.56, 0.72, max(prominence1, prominence2));
          float rimFactor = pow(1.0 - max(dot(norm, viewDir), 0.0), 2.2);
          prominenceMask *= rimFactor * 2.0;
          vec3 prominenceColor = mix(vec3(1.0, 0.55, 0.08), vec3(1.0, 0.95, 0.7), prominence1);

          // ── Corona: exponential intensity falloff with turbulence ──
          float coronal = pow(1.0 - max(dot(norm, viewDir), 0.0), 5.5);
          float coronalNoise = fbm(vPosition * 3.5 + vec3(uTime * 0.04)) * 0.5 + 0.5;
          vec3 coronaColor = uColor * (coronal * coronalNoise * 3.5);

          // ── Chromosphere: thin roiling layer just above surface ──
          float chromo = fbm(vPosition * 14.0 + vec3(0.0, uTime * 0.28, 0.0));
          vec3 chromoColor = mix(vec3(1.0, 0.3, 0.1), vec3(1.0, 0.85, 0.4), chromo) * 0.45;
          chromoColor *= rimFactor * 0.6;

          // ── Combine all layers ──
          vec3 finalColor = surfaceColor;
          finalColor += prominenceColor * prominenceMask * 1.8;
          finalColor += coronaColor;
          finalColor += chromoColor;

          // Final brightness boost — stars should BLAZE
          finalColor *= 4.2;

          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, isStarType]);

  // 8. Volumetric Black Hole Accretion Disk Shader
  const accretionDiskMaterial = useMemo(() => {
    if (!isBlackHole) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;

        float hash(float n) { return fract(sin(n) * 43758.5453123); }
        float noise(vec2 x) {
          vec2 p = floor(x); vec2 f = fract(x);
          f = f*f*(3.0-2.0*f);
          float n = p.x + p.y*57.0;
          return mix(mix(hash(n+0.0),hash(n+1.0),f.x),
                     mix(hash(n+57.0),hash(n+58.0),f.x),f.y);
        }

        void main() {
          vec2 uv = vUv - 0.5;
          float r = length(uv);

          // Ring boundaries matching index.html exactly
          if (r > 0.5 || r < 0.08) discard;

          float dist  = r * 2.0;
          float angle = atan(uv.y, uv.x);

          // Keplerian velocity — inner orbits faster (index.html formula)
          float speed = 2.8 / (dist + 0.06);
          float n = noise(vec2(dist * 13.0, angle - uTime * speed));

          // White-hot inner core → hot orange-red outer edge
          vec3 plasmaColor = mix(vec3(1.0, 0.22, 0.0), vec3(1.0, 0.95, 0.65), n);
          float density = smoothstep(1.0, 0.35, dist) * smoothstep(0.12, 0.28, dist) * (0.35 + 0.65 * n);

          gl_FragColor = vec4(plasmaColor * density * 2.6, density * uOpacity);
        }
      `,
      // drop the now-unused uColor uniform — uOpacity stays
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [domainColor, isBlackHole]);

  // 9. Black Hole Photon Ring (Thin Gravitational Light Wrap)
  const photonRingMaterial = useMemo(() => {
    if (!isBlackHole) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color('#ff9911') },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          float intensity = pow(1.0 - dot(normal, viewDir), 7.0);
          gl_FragColor = vec4(uColor * 3.8, intensity * uOpacity);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, [isBlackHole]);

  // 10. Planet/Moon Far LOD Shader Material
  const planetFarMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
        uVisualType: { value: visualTypeValue },
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        uniform float uTime;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          
          // Slow Y rotation for rotating surface details from afar
          float angle = uTime * 0.08;
          float c = cos(angle);
          float s = sin(angle);
          vec3 rotPos = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c);
          vPosition = rotPos;
          
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uVisualType;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        float hash(vec3 p) {
          p = fract(p * vec3(127.1, 311.7, 74.7));
          return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        }
        
        float simpleNoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          vec3 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0.0,0.0,0.0)), hash(i + vec3(1.0,0.0,0.0)), u.x),
                mix(hash(i + vec3(0.0,1.0,0.0)), hash(i + vec3(1.0,1.0,0.0)), u.x), u.y),
            mix(mix(hash(i + vec3(0.0,0.0,1.0)), hash(i + vec3(1.0,0.0,1.0)), u.x),
                mix(hash(i + vec3(0.0,1.0,1.0)), hash(i + vec3(1.0,1.0,1.0)), u.x), u.y),
            u.z
          );
        }

        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          vec3 lightDir = normalize(vec3(0.5, 0.8, 0.3));
          
          float diff = max(dot(normal, lightDir), 0.0);
          float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
          
          vec3 baseColor = uColor;
          
          if (uVisualType < 0.5) {
            // 0.0: Rocky / Moon - detailed craters & elevation contours
            float n = simpleNoise(vPosition * 6.0) * 0.7 + simpleNoise(vPosition * 15.0) * 0.3;
            baseColor = mix(uColor * 0.45, uColor * 1.15, n);
            if (n < 0.38) {
              baseColor *= 0.65; // depth shadow
            }
          } else if (uVisualType < 1.5) {
            // 1.0: Volcanic - dark cooling basalt rock crust with flowing magma veins
            float n = simpleNoise(vPosition * 8.0);
            float lava = smoothstep(0.48, 0.54, n);
            vec3 basalt = mix(vec3(0.06, 0.05, 0.06), vec3(0.18, 0.15, 0.18), simpleNoise(vPosition * 5.0));
            baseColor = mix(basalt, uColor * 2.2, lava);
          } else if (uVisualType < 2.5) {
            // 2.0: Gas Giant - sweeping atmospheric clouds bands
            float bands = sin(vPosition.y * 16.0 + simpleNoise(vPosition * 4.0) * 2.0) * 0.5 + 0.5;
            baseColor = mix(uColor * 0.45, mix(uColor, vec3(1.0, 0.95, 0.85), 0.4), bands);
          } else {
            // 3.0: Ocean - continental shapes + ocean specular fields
            float landVal = simpleNoise(vPosition * 4.2) + simpleNoise(vPosition * 9.0) * 0.15;
            float land = step(0.46, landVal);
            vec3 oceanCol = uColor * 0.22;
            vec3 landCol = mix(vec3(0.08, 0.32, 0.12), vec3(0.26, 0.38, 0.18), simpleNoise(vPosition * 6.0));
            baseColor = mix(oceanCol, landCol, land);
          }
          
          // Calculate specular reflection (Blinn-Phong)
          vec3 halfDir = normalize(lightDir + viewDir);
          float spec = pow(max(dot(normal, halfDir), 0.0), 20.0);
          vec3 specColor = vec3(0.0);
          
          if (uVisualType < 0.5) {
            specColor = vec3(0.7) * pow(max(dot(normal, halfDir), 0.0), 8.0) * 0.04;
          } else if (uVisualType < 1.5) {
            specColor = vec3(0.6) * pow(max(dot(normal, halfDir), 0.0), 12.0) * 0.03;
          } else if (uVisualType < 2.5) {
            specColor = vec3(1.0, 0.95, 0.88) * pow(max(dot(normal, halfDir), 0.0), 16.0) * 0.06;
          } else {
            float landVal = simpleNoise(vPosition * 4.2) + simpleNoise(vPosition * 9.0) * 0.15;
            float land = step(0.46, landVal);
            specColor = vec3(0.9, 0.95, 1.0) * pow(max(dot(normal, halfDir), 0.0), 64.0) * 0.65 * (1.0 - land);
          }

          // Lambertian diffuse lighting + specular reflection + atmospheric backlighting rim glow
          vec3 litColor = baseColor * (diff * 0.80 + 0.20) + specColor;
          vec3 finalColor = mix(litColor, uColor * 1.5, rim * 0.45);
          
          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, visualTypeValue]);

  // 11. Star Far LOD Shader Material (Dynamic convective plasma & bright solar corona)
  const starFarMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        float hash(vec3 p) {
          p = fract(p * vec3(127.1, 311.7, 74.7));
          return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        }
        
        float simpleNoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          vec3 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0.0,0.0,0.0)), hash(i + vec3(1.0,0.0,0.0)), u.x),
                mix(hash(i + vec3(0.0,1.0,0.0)), hash(i + vec3(1.0,1.0,0.0)), u.x), u.y),
            mix(mix(hash(i + vec3(0.0,0.0,1.0)), hash(i + vec3(1.0,0.0,1.0)), u.x),
                mix(hash(i + vec3(0.0,1.0,1.0)), hash(i + vec3(1.0,1.0,1.0)), u.x), u.y),
            u.z
          );
        }

        void main() {
          vec3 normal = normalize(vNormal);
          float intensity = max(dot(normal, vec3(0.0, 0.0, 1.0)), 0.0);
          
          // Convective granulation noise pulsing (faster, more roiling)
          vec3 grainCoord = vPosition * 12.0 + vec3(0.0, uTime * 0.45, uTime * 0.2);
          float grain = simpleNoise(grainCoord) * 0.28 + 0.72;
          
          float pulse = sin(uTime * 4.0) * 0.05 + 0.95;
          float core = pow(intensity, 4.0) * pulse;
          
          // Blazing corona edge glow
          float rim = pow(1.0 - intensity, 2.5);
          
          vec3 hotWhite = vec3(1.0, 0.98, 0.92);
          vec3 coronaYellow = vec3(1.0, 0.82, 0.28);
          vec3 baseColor = mix(uColor * 0.7, coronaYellow, clamp(grain, 0.0, 1.0));
          vec3 coreColor = mix(baseColor, hotWhite, core) * grain;
          
          vec3 finalColor = coreColor + uColor * (rim * 2.2 * pulse);
          
          // Boost final brightness so far star sparkles
          finalColor *= 3.8;
          
          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor]);

  // 13. Procedural Star Burst/Lens Flare Shader Material (Soft, realistic 4-point halo flare)
  const starFlareMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: domainColor },
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uTime;
        uniform float uOpacity;
        varying vec2 vUv;
        
        void main() {
          vec2 uv = vUv - 0.5;
          float r = length(uv);
          if (r > 0.5) discard;
          
          float fade = smoothstep(0.5, 0.0, r);
          
          // Smooth, hot, natural stellar body core
          float core = 0.015 / (r + 0.012);
          
          // Faint, slow rotating 4-point spikes (vertical & horizontal)
          float angle = uTime * 0.02;
          float c = cos(angle);
          float s = sin(angle);
          vec2 uvRot = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c);
          
          float spikeX = smoothstep(0.003, 0.0, abs(uvRot.y)) * smoothstep(0.45, 0.0, abs(uvRot.x));
          float spikeY = smoothstep(0.003, 0.0, abs(uvRot.x)) * smoothstep(0.45, 0.0, abs(uvRot.y));
          float spikes = max(spikeX, spikeY) * 0.28; // extremely soft, subtle spikes
          
          // Combine glowing core, soft halo, and faint spikes
          vec3 col = uColor * (core * 0.45 + spikes + fade * 0.22);
          col += vec3(1.0) * (pow(core, 2.5) * 0.08); // pure white burning center
          
          // Hot plasma shimmering
          float shimmer = 0.92 + 0.08 * sin(uTime * 3.5);
          
          gl_FragColor = vec4(col * shimmer, (core * 0.15 + spikes) * fade * uOpacity);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }, [domainColor]);

  // 14. Swirling Galaxy Nebula/Ecosystem Material for Black Holes (Soft, volumetric, gaseous disc)
  const galaxyNebulaMaterial = useMemo(() => {
    if (!isBlackHole) return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uCoreColor: { value: new THREE.Color('#ffaa11') }, // Gold core
        uOuterColor: { value: domainColor.clone() },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uCoreColor;
        uniform vec3 uOuterColor;
        uniform float uOpacity;
        varying vec2 vUv;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec2 uv = vUv - 0.5;
          float r = length(uv);
          float theta = atan(uv.y, uv.x);
          
          if (r > 0.5) discard;
          
          // Soft, non-hard radial fade curve to remove any 2D edge boundaries
          float radialFade = pow(smoothstep(0.5, 0.05, r), 2.2);
          
          // Very wide, precessing spiral density waves
          float spiral = theta - 4.5 * log(r) - uTime * 0.45;
          float arm = cos(2.0 * spiral) * 0.5 + 0.5; // soft double arm pattern
          
          // Multi-octave animated gaseous noise with secondary high-frequency dust structures
          vec3 noisePos = vec3(uv * 7.5 - vec2(uTime * 0.03), uTime * 0.07);
          float gasNoise = fbm(noisePos);
          float gasNoise2 = fbm(noisePos * 2.8) * 0.35;
          float combinedNoise = (gasNoise + gasNoise2) / 1.35;
          
          // Blend mathematical arms with rich noise to create volumetric clouds
          float density = mix(combinedNoise, combinedNoise * arm, 0.42);
          
          // Soften the density highlights
          density = smoothstep(0.15, 0.85, density);
          
          // Smooth color transitions: gold core shifting to outer color
          vec3 col = mix(uCoreColor * 1.5, uOuterColor, r * 2.0);
          
          // Highlight dense gas filaments
          col = mix(col, vec3(1.0, 0.96, 0.88), density * 0.22);
          
          // Increased opacity multiplier to 0.45 for a denser, richer galaxy effect
          float alpha = density * radialFade * 0.45 * uOpacity;
          
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [domainColor, isBlackHole]);

  // 15. Volumetric Pulsar Jet Material (flowing, fading plasma beam)
  const pulsarJetMaterial = useMemo(() => {
    if (node.visualType !== 'pulsar') return null;
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: domainColor },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying vec3 vViewPosition;
        
        ${GLSL_NOISE_HEADER}
        
        void main() {
          vec3 norm = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          
          // Volumetric center-line glow (brightest in middle, soft at edges)
          float centerGlow = pow(abs(dot(norm, viewDir)), 2.5);
          
          // Fade along the length of the cone jet (from base y=-2.25 to tip y=2.25)
          float lengthFade = smoothstep(2.25, -2.25, vPosition.y);
          
          // Animated flowing plasma noise along the jet
          vec3 noisePos = vec3(vPosition.x * 2.0, vPosition.y * 1.5 - uTime * 3.5, vPosition.z * 2.0);
          float plasma = fbm(noisePos) * 0.4 + 0.6;
          
          float intensity = centerGlow * lengthFade * plasma;
          
          // Core shifts to bright white at the densest base center
          vec3 col = mix(uColor * 0.8, vec3(1.0, 0.95, 1.0), intensity * lengthFade);
          col *= 2.5; // boost brightness for bloom glow
          
          float alpha = intensity * 0.55 * uOpacity;
          
          gl_FragColor = vec4(col, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
  }, [domainColor, node.visualType]);

  // 12. Black Hole Far LOD Shader Material
  const blackHoleFarMaterial = useMemo(() => {
    // Warm orange/gold glow for space bh, or domain-specific color
    const baseColor = node.domainId === 'space' ? new THREE.Color('#ffa01e') : new THREE.Color(domainColor);
    return new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: baseColor },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          // Sharpened rim power (5.5) for a defined lensing ring, leaving center event horizon pitch black
          float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 5.5);
          
          // Solid black event horizon core + gold/orange lensing rim
          vec3 finalColor = mix(vec3(0.0), uColor * 2.2, rim);
          gl_FragColor = vec4(finalColor, uOpacity);
        }
      `,
      transparent: true,
    });
  }, [domainColor, node.domainId]);

  // Close-range glow sprite
  const glowMaterial = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    
    // Warm orange/gold glow for black holes, domain color for other nodes
    const colorToUse = node.type === 'black-hole' ? new THREE.Color('#ffaa11') : domainColor;
    const r = Math.round(colorToUse.r * 255);
    const g = Math.round(colorToUse.g * 255);
    const b = Math.round(colorToUse.b * 255);
    
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (node.type === 'black-hole') {
      // Black holes need a dark core / event horizon void center, not white-hot!
      gradient.addColorStop(0, 'rgba(0,0,0,0.0)');
      gradient.addColorStop(0.24, 'rgba(0,0,0,0.0)');
      gradient.addColorStop(0.38, `rgba(${r},${g},${b},0.85)`);
      gradient.addColorStop(0.65, `rgba(${r},${g},${b},0.15)`);
      gradient.addColorStop(1, 'transparent');
    } else {
      gradient.addColorStop(0, `rgba(255,255,255,0.92)`);
      gradient.addColorStop(0.18, `rgba(${r},${g},${b},0.55)`);
      gradient.addColorStop(0.55, `rgba(${r},${g},${b},0.10)`);
      gradient.addColorStop(1, 'transparent');
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    const texture = new THREE.CanvasTexture(canvas);
    return new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, [domainColor, node.type]);



  // Frame animations loop
  useFrame((state) => {
    const time = state.clock.getElapsedTime();

    // 1. Dynamic Keplerian position solver
    const t = orbitsPaused ? 0 : time;
    const currentPos = resolveNodePosition(node, nodes, t);
    if (groupRef.current) {
      groupRef.current.position.copy(currentPos);
    }

    // 2. Smooth scale interpolation — gentle easing (0.06 = slow, cinematic)
    scaleRef.current += (targetScale - scaleRef.current) * 0.055;
    const currentSize = baseSize * scaleRef.current;

    // 3. Ambient Pulsing Glow — slower, more meditative
    const pulse = 1 + Math.sin(time * 0.9 + node.orbitPhase) * 0.05;
    const isDimmed = activeDomainId !== null && node.domainId !== activeDomainId;
    const targetOpacity = isDimmed ? 0.22 : 1.0;

    // ── Level Of Detail (LOD) with hysteresis to prevent pop/flicker ──
    const dist = state.camera.position.distanceTo(currentPos);

    // ── Distance-based culling ──
    const isMoon = node.type === 'moon';
    const cullDist = isMoon ? 140 : 380;
    const isImmune = node.type === 'black-hole' || (node.type === 'star' && !node.parentId);
    if (!isImmune && dist > cullDist) {
      if (groupRef.current) groupRef.current.visible = false;
      return;
    }
    if (groupRef.current) groupRef.current.visible = true;

    const apparentSize = currentSize / Math.max(dist, 0.1);
    // Use asymmetric thresholds: switch TO far at 0.013, switch BACK at 0.018
    // This prevents rapid LOD toggling when camera is right on the boundary
    const currentlyFar = farHysteresis.current;
    const newFar = currentlyFar
      ? apparentSize < 0.018  // already far: stay far until closer
      : apparentSize < 0.013; // already near: only go far if clearly far
    if (newFar !== currentlyFar) {
      farHysteresis.current = newFar;
      setIsFar(newFar);
    }

    // Close glow sprite (always animated for black holes and stars, only close for other nodes)
    if (glowRef.current && (!isFar || node.type === 'black-hole' || node.type === 'star')) {
      const glowScale = currentSize * (node.type === 'star' ? 6.2 : 3.8 + (isHovered ? 1.4 : 0)) * pulse;
      glowRef.current.scale.setScalar(glowScale);
      glowRef.current.material.opacity = isHovered ? 0.85 : (isDimmed ? 0.08 : 0.45);
      
      // For black holes, shift the glow sprite slightly towards the camera to prevent 3D occlusion from above/angles
      if (node.type === 'black-hole') {
        const camDir = _scratchV3.copy(state.camera.position).sub(currentPos).normalize();
        glowRef.current.position.copy(camDir).multiplyScalar(currentSize * 0.16);
      } else {
        glowRef.current.position.set(0, 0, 0);
      }
    }

    // Scale the 3D mesh core
    if (coreRef.current) {
      coreRef.current.scale.setScalar(currentSize);
    }
    if (rimRef.current) {
      rimRef.current.scale.setScalar(currentSize * (isFar ? 1.15 : 1.18));
    }

    if (node.visualType === 'pulsar' && jetsRef.current && !isFar) {
      jetsRef.current.visible = true;
      jetsRef.current.rotation.y = time * 2.8;
    }

    // 4. Update Uniforms and Rotations
    if (isFar) {
      if (node.type === 'black-hole') {
        blackHoleFarMaterial.uniforms.uOpacity.value = targetOpacity;
        if (ringRef.current) {
          ringRef.current.rotation.z = -time * 0.15;
        }
        if (accretionDiskMaterial) {
          accretionDiskMaterial.uniforms.uTime.value = time;
          accretionDiskMaterial.uniforms.uOpacity.value = targetOpacity;
        }
      } else if (node.type === 'star') {
        starFarMaterial.uniforms.uOpacity.value = targetOpacity;
        starFarMaterial.uniforms.uTime.value = time;
      } else {
        planetFarMaterial.uniforms.uOpacity.value = targetOpacity;
        planetFarMaterial.uniforms.uTime.value = time;
      }
    } else {
      if (atmosphereMaterial && atmosphereMaterial.uniforms.uOpacity) atmosphereMaterial.uniforms.uOpacity.value = targetOpacity;
      if (starPlasmaMaterial && starPlasmaMaterial.uniforms.uOpacity) starPlasmaMaterial.uniforms.uOpacity.value = targetOpacity;
      if (accretionDiskMaterial && accretionDiskMaterial.uniforms.uOpacity) accretionDiskMaterial.uniforms.uOpacity.value = targetOpacity;
      if (photonRingMaterial && photonRingMaterial.uniforms.uOpacity) photonRingMaterial.uniforms.uOpacity.value = targetOpacity;
      if (rockyShaderMaterial && rockyShaderMaterial.uniforms.uOpacity) rockyShaderMaterial.uniforms.uOpacity.value = targetOpacity;
      if (volcanicShaderMaterial && volcanicShaderMaterial.uniforms.uOpacity) volcanicShaderMaterial.uniforms.uOpacity.value = targetOpacity;
      if (gasGiantShaderMaterial && gasGiantShaderMaterial.uniforms.uOpacity) gasGiantShaderMaterial.uniforms.uOpacity.value = targetOpacity;
      if (iceGiantShaderMaterial && iceGiantShaderMaterial.uniforms.uOpacity) iceGiantShaderMaterial.uniforms.uOpacity.value = targetOpacity;
      if (oceanShaderMaterial && oceanShaderMaterial.uniforms.uOpacity) oceanShaderMaterial.uniforms.uOpacity.value = targetOpacity;
      if (cloudsShaderMaterial && cloudsShaderMaterial.uniforms.uOpacity) cloudsShaderMaterial.uniforms.uOpacity.value = targetOpacity;

      if (node.visualType === 'black-hole') {
        if (ringRef.current) {
          ringRef.current.rotation.z = -time * 0.15;
        }
        if (accretionDiskMaterial) accretionDiskMaterial.uniforms.uTime.value = time;
      } else {
        if (coreRef.current) coreRef.current.rotation.y = time * 0.08;
        if (secondaryRef.current) secondaryRef.current.rotation.y = time * 0.12;

        if (node.type === 'star' && starPlasmaMaterial) starPlasmaMaterial.uniforms.uTime.value = time;
        if (node.visualType === 'volcanic' && volcanicShaderMaterial) volcanicShaderMaterial.uniforms.uTime.value = time;
        if (node.visualType === 'gas-giant' && gasGiantShaderMaterial) gasGiantShaderMaterial.uniforms.uTime.value = time;
        if (node.visualType === 'ice-giant' && iceGiantShaderMaterial) iceGiantShaderMaterial.uniforms.uTime.value = time;
        if (node.visualType === 'ocean' && oceanShaderMaterial && cloudsShaderMaterial) {
          oceanShaderMaterial.uniforms.uTime.value = time;
          cloudsShaderMaterial.uniforms.uTime.value = time;
        }
        if ((node.visualType === 'rocky' || node.visualType === 'cratered-moon' || node.visualType === 'icy-moon' || node.type === 'moon') && rockyShaderMaterial) {
          rockyShaderMaterial.uniforms.uTime.value = time;
        }
      }
    }

    // Update uTime and scale for new shaders (both detailed and simple LODs)
    if (galaxyNebulaMaterial) {
      galaxyNebulaMaterial.uniforms.uTime.value = time;
      galaxyNebulaMaterial.uniforms.uOpacity.value = targetOpacity;
    }
    if (starFlareMaterial) {
      starFlareMaterial.uniforms.uTime.value = time;
      starFlareMaterial.uniforms.uOpacity.value = targetOpacity;
    }
    if (pulsarJetMaterial) {
      pulsarJetMaterial.uniforms.uTime.value = time;
      pulsarJetMaterial.uniforms.uOpacity.value = targetOpacity;
    }

    if (nebulaRef.current) {
      nebulaRef.current.rotation.z = -time * 0.05;
      nebulaRef.current.scale.setScalar(baseSize * 2.2 * scaleRef.current);
    }

    if (nebulaOuterRef.current) {
      // Parallax scroll speed rotation
      nebulaOuterRef.current.rotation.z = -time * 0.032;
      nebulaOuterRef.current.scale.setScalar(baseSize * 2.65 * scaleRef.current);
    }

    if (flareRef.current) {
      flareRef.current.quaternion.copy(state.camera.quaternion);
      const flareScale = currentSize * (node.type === 'star' ? 4.8 : 2.5) * pulse;
      flareRef.current.scale.setScalar(flareScale);
    }
  });

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      selectNode(node.id);

      // Play zen sounds appropriate to the node type
      if (node.type === 'black-hole') {
        audioService.playDrone();   // deep gravitational sub-bass meditation
      } else if (node.type === 'star') {
        audioService.playBirth();   // ascending celestial pentatonic shimmer
      } else {
        audioService.playChime();   // singing bowl — meditative planet/moon
      }
      // Note: CameraController handles the fly-to via selectedNodeId change
    },
    [node, selectNode]
  );

  const handlePointerOver = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHovered(true);
      hoverNode(node.id);
      document.body.style.cursor = 'pointer';
    },
    [node.id, hoverNode]
  );

  const handlePointerOut = useCallback(() => {
    setHovered(false);
    hoverNode(null);
    document.body.style.cursor = 'auto';
  }, [hoverNode]);

  // ── Render Meshes (Splits into detailed procedural and cheap shaded standard LOD) ───────────────────
  const renderDetailedCelestialMesh = () => {
    const isDimmed = activeDomainId !== null && node.domainId !== activeDomainId;
    const targetOpacity = isDimmed ? 0.22 : 1.0;

    if (node.visualType === 'black-hole') {
      return (
        <group>
          {/* Full index.html Galaxy Ecosystem: 220k stars + FBM nebula + Keplerian accretion disk */}
          <BlackHoleGalaxy baseSize={baseSize} color={domainColor} opacity={targetOpacity} />

          {/* Void Sphere Core (event horizon — pitch black) */}
          <mesh ref={coreRef} scale={baseSize * 0.95} geometry={sphereGeomToUse} onClick={handleClick} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
            <meshBasicMaterial color="#000000" />
          </mesh>

          {/* Gravitational Photon Ring — Fresnel lensing glow */}
          {photonRingMaterial && (
            <mesh ref={rimRef} scale={baseSize * 1.18} geometry={sphereGeomToUse} material={photonRingMaterial} />
          )}
        </group>
      );
    }

    if (node.visualType === 'pulsar') {
      return (
        <group>
          {/* High-Definition Blazing Core */}
          {starPlasmaMaterial && (
            <mesh ref={coreRef} geometry={sphereGeomToUse} material={starPlasmaMaterial} onClick={handleClick} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
            </mesh>
          )}
          {/* Fresnel Atmosphere glow */}
          {atmosphereMaterial && (
            <mesh scale={[baseSize * 1.15, baseSize * 1.15, baseSize * 1.15]} geometry={sphereGeomToUse} material={atmosphereMaterial}>
            </mesh>
          )}
          {/* Polar cone light jets */}
          <group ref={jetsRef}>
            {pulsarJetMaterial && (
              <>
                <mesh position={[0, baseSize * 2.5, 0]} rotation={[0, 0, 0]} geometry={coneGeomJet} scale={baseSize} material={pulsarJetMaterial} />
                <mesh position={[0, -baseSize * 2.5, 0]} rotation={[Math.PI, 0, 0]} geometry={coneGeomJet} scale={baseSize} material={pulsarJetMaterial} />
              </>
            )}
          </group>
        </group>
      );
    }

    if (node.visualType === 'gas-giant') {
      return (
        <group>
          {/* High-definition sphere */}
          {gasGiantShaderMaterial && (
            <mesh
              ref={coreRef}
              geometry={sphereGeomToUse}
              material={gasGiantShaderMaterial}
              onClick={handleClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
            </mesh>
          )}
          {/* Fresnel Atmosphere */}
          {atmosphereMaterial && (
            <mesh scale={[baseSize * 1.12, baseSize * 1.12, baseSize * 1.12]} geometry={sphereGeomToUse} material={atmosphereMaterial}>
            </mesh>
          )}
          {/* Saturn Rings */}
          <mesh rotation={[Math.PI / 2.6, Math.PI / 12, 0]} geometry={ringGeomSaturn} scale={baseSize}>
            <meshBasicMaterial
              color={node.color}
              transparent
              opacity={0.35 * targetOpacity}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      );
    }

    if (node.visualType === 'ice-giant') {
      return (
        <group>
          {/* Ice Giant sphere — deep teal Neptune-like */}
          {iceGiantShaderMaterial && (
            <mesh
              ref={coreRef}
              geometry={sphereGeomToUse}
              material={iceGiantShaderMaterial}
              onClick={handleClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
            </mesh>
          )}
          {/* Fresnel Atmosphere — icy blue tint */}
          {atmosphereMaterial && (
            <mesh scale={[baseSize * 1.13, baseSize * 1.13, baseSize * 1.13]} geometry={sphereGeomToUse} material={atmosphereMaterial}>
            </mesh>
          )}
          {/* Faint thin rings (like Uranus) */}
          <mesh rotation={[Math.PI / 2.2, Math.PI / 8, 0]} geometry={ringGeomIce} scale={baseSize}>
            <meshBasicMaterial
              color="#88ccee"
              transparent
              opacity={0.18 * targetOpacity}
              side={THREE.DoubleSide}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      );
    }

    if (node.visualType === 'ocean') {
      return (
        <group>
          {/* Ocean Sphere */}
          {oceanShaderMaterial && (
            <mesh
              ref={coreRef}
              geometry={sphereGeomToUse}
              material={oceanShaderMaterial}
              onClick={handleClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
            </mesh>
          )}
          {/* clouds layer shell */}
          {cloudsShaderMaterial && (
            <mesh ref={secondaryRef} scale={[baseSize * 1.018, baseSize * 1.018, baseSize * 1.018]} geometry={sphereGeomToUse} material={cloudsShaderMaterial}>
            </mesh>
          )}
          {/* Fresnel Atmosphere */}
          {atmosphereMaterial && (
            <mesh scale={[baseSize * 1.14, baseSize * 1.14, baseSize * 1.14]} geometry={sphereGeomToUse} material={atmosphereMaterial}>
            </mesh>
          )}
        </group>
      );
    }

    if (node.visualType === 'volcanic') {
      return (
        <group>
          {/* Volcanic Sphere */}
          {volcanicShaderMaterial && (
            <mesh
              ref={coreRef}
              geometry={sphereGeomToUse}
              material={volcanicShaderMaterial}
              onClick={handleClick}
              onPointerOver={handlePointerOver}
              onPointerOut={handlePointerOut}
            >
            </mesh>
          )}
          {/* Fresnel Atmosphere */}
          {atmosphereMaterial && (
            <mesh scale={[baseSize * 1.12, baseSize * 1.12, baseSize * 1.12]} geometry={sphereGeomToUse} material={atmosphereMaterial}>
            </mesh>
          )}
        </group>
      );
    }

    if (node.type === 'star') {
      return (
        <group>
          {/* Evolving Plasma surface */}
          {starPlasmaMaterial && (
            <mesh ref={coreRef} geometry={sphereGeomToUse} material={starPlasmaMaterial} onClick={handleClick} onPointerOver={handlePointerOver} onPointerOut={handlePointerOut}>
            </mesh>
          )}
          {/* Blazing Corona */}
          {atmosphereMaterial && (
            <mesh scale={[baseSize * 1.16, baseSize * 1.16, baseSize * 1.16]} geometry={sphereGeomToUse} material={atmosphereMaterial}>
            </mesh>
          )}
          {/* Procedural diffraction lens flare */}
          {starFlareMaterial && (
            <mesh ref={flareRef} geometry={planeGeomDisk} material={starFlareMaterial}>
            </mesh>
          )}
        </group>
      );
    }

    // Default rocky cratered moons & rocky planets (with 3D vertex displacement)
    const isMoon = node.type === 'moon';
    const geom = isMoon ? moonGeomToUse : sphereGeomToUse;

    return (
      <group>
        {rockyShaderMaterial && (
          <mesh
            ref={coreRef}
            geometry={geom}
            material={rockyShaderMaterial}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          >
          </mesh>
        )}
        {/* Subtle, thin atmospheric glow for Moons */}
        {atmosphereMaterial && (
          <mesh scale={[baseSize * 1.14, baseSize * 1.14, baseSize * 1.14]} geometry={geom} material={atmosphereMaterial}>
          </mesh>
        )}
      </group>
    );
  };

  const renderSimpleMesh = () => {
    if (node.type === 'black-hole') {
      const isDimmed = activeDomainId !== null && node.domainId !== activeDomainId;
      const targetOpacity = isDimmed ? 0.22 : 1.0;
      return (
        <group>
          {/* Full index.html Galaxy Ecosystem (visible even from far) */}
          <BlackHoleGalaxy baseSize={baseSize} color={domainColor} opacity={targetOpacity} />

          {/* Black singularity core */}
          <mesh
            ref={coreRef}
            scale={baseSize * 0.95}
            geometry={sphereGeomSimple}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          >
            <meshBasicMaterial color="#000000" transparent={isDimmed} opacity={targetOpacity} />
          </mesh>

          {/* Lensing rim glow */}
          <mesh ref={rimRef} scale={baseSize * 1.15} geometry={sphereGeomSimple} material={blackHoleFarMaterial} />
        </group>
      );
    }

    if (node.type === 'star') {
      return (
        <group>
          <mesh
            ref={coreRef}
            geometry={sphereGeomSimple}
            material={starFarMaterial}
            onClick={handleClick}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
          />
          {starFlareMaterial && (
            <mesh ref={flareRef} geometry={planeGeomDisk} material={starFlareMaterial} />
          )}
        </group>
      );
    }

    return (
      <mesh
        ref={coreRef}
        geometry={sphereGeomSimple}
        material={planetFarMaterial}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />
    );
  };

  const renderCelestialMesh = () => {
    return isFar ? renderSimpleMesh() : renderDetailedCelestialMesh();
  };

  return (
    <group ref={groupRef}>
      {renderCelestialMesh()}

      {/* Halo glow sprite - rendered only when close for extreme performance, always for black holes and stars */}
      {(!isFar || node.type === 'black-hole' || node.type === 'star') && <sprite ref={glowRef} material={glowMaterial} />}

      {/* Dynamic spawning loading spinner */}
      {isExpanding && (
        <Html center>
          <div className="portal-spinner">
            <div className="portal-ring" style={{ borderColor: node.color }} />
            <div className="portal-text">Summoning Space...</div>
          </div>
        </Html>
      )}

      {/* Legible scale-independent labels */}
      {isHovered && !isSelected && !isExpanding && (
        <Html center style={{ pointerEvents: 'none', userSelect: 'none', whiteSpace: 'nowrap' }}>
          <div
            style={{
              background: 'rgba(5, 7, 18, 0.94)',
              backdropFilter: 'blur(16px)',
              border: `1.5px solid ${node.color}cc`,
              borderRadius: '10px',
              padding: '10px 22px',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '18px',
              fontWeight: 600,
              color: '#ffffff',
              transform: 'translateY(-35px)',
              boxShadow: `0 0 30px ${node.color}55`,
            }}
          >
            {node.name}
            {node.isCustom && <span style={{ fontSize: '12px', opacity: 0.85, marginLeft: '6px', color: '#10B981' }}>[AI]</span>}
          </div>
        </Html>
      )}
    </group>
  );
}
