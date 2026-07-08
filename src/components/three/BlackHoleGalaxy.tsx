import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DEVICE_TIER, TIER_MULTIPLIER } from '../../utils/deviceTier';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';

interface BlackHoleGalaxyProps {
  baseSize: number;
  color: THREE.Color;
  opacity: number;
}

// ── Star texture (shared across all instances) ───────────────────────────────
// Created once, outside React lifecycle — no per-render allocation
const _starTexCanvas = document.createElement('canvas');
_starTexCanvas.width = 32;
_starTexCanvas.height = 32;
(function buildStarTex() {
  const ctx = _starTexCanvas.getContext('2d')!;
  const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0,    'rgba(255,255,255,1)');
  g.addColorStop(0.12, 'rgba(255,255,255,1)');
  g.addColorStop(0.4,  'rgba(255,240,220,0.75)');
  g.addColorStop(1,    'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
})();
const SHARED_STAR_TEX = new THREE.CanvasTexture(_starTexCanvas);

// ── Tier-adaptive parameters ─────────────────────────────────────────────────
const BASE = {
  bulgeCount: 60000,
  armsCount:  120000,
  diskCount:  40000,
  radius:     22.0,
  branches:   3,
  spin:       1.05,
  randomness: 0.22,
  randomnessPower: 3.8,
};

// FBM octave string — injected as a GLSL literal so the loop count is a compile-time constant
// (avoids dynamic looping, which causes GPU driver slowdowns on mobile/integrated GPUs)
const FBM_ITERS = DEVICE_TIER === 'high' ? 4 : DEVICE_TIER === 'medium' ? 3 : 2;

// Index.html color scheme: warm orange → hot pink → deep blue
const C_INSIDE  = new THREE.Color('#ff5500');
const C_MIDDLE  = new THREE.Color('#ff0066');
const C_OUTSIDE = new THREE.Color('#0044ff');
const C_WHITE   = new THREE.Color('#ffffff');
const C_DARK    = new THREE.Color('#10002b');

// ── Merged geometry builder ───────────────────────────────────────────────────
// All particles (bulge + arms + disk) go into ONE BufferGeometry → ONE draw call.
// This halves the GPU submission overhead vs. two separate Points objects.
function buildMergedGalaxyGeometry() {
  const total     = BASE.bulgeCount + BASE.armsCount + BASE.diskCount;
  const positions = new Float32Array(total * 3);
  const colors    = new Float32Array(total * 3);
  let idx = 0;

  // 1. Spherical bulge (white-hot core)
  for (let i = 0; i < BASE.bulgeCount; i++) {
    const i3     = idx * 3;
    const radius = Math.pow(Math.random(), 2.2) * BASE.radius * 0.22;
    const theta  = Math.random() * Math.PI * 2;
    const phi    = Math.acos(2.0 * Math.random() - 1.0);

    positions[i3]     = radius * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = radius * Math.cos(phi);

    const mc = C_WHITE.clone().lerp(C_INSIDE, Math.random() * 0.7);
    colors[i3]     = mc.r;
    colors[i3 + 1] = mc.g;
    colors[i3 + 2] = mc.b;
    idx++;
  }

  // 2. Spiral arms (orange → pink → blue)
  for (let i = 0; i < BASE.armsCount; i++) {
    const i3     = idx * 3;
    const radius = 0.25 + Math.random() * (BASE.radius - 0.25);
    const spin   = radius * BASE.spin;
    const branch = ((i % BASE.branches) / BASE.branches) * Math.PI * 2;

    const rx = Math.pow(Math.random(), BASE.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * BASE.randomness * radius;
    const ry = Math.pow(Math.random(), BASE.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * BASE.randomness * radius * 0.35;
    const rz = Math.pow(Math.random(), BASE.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * BASE.randomness * radius;

    positions[i3]     = Math.cos(branch + spin) * radius + rx;
    positions[i3 + 1] = ry;
    positions[i3 + 2] = Math.sin(branch + spin) * radius + rz;

    const mc = C_INSIDE.clone();
    if (radius < BASE.radius * 0.35) {
      mc.lerp(C_MIDDLE,  radius / (BASE.radius * 0.35));
    } else {
      mc.lerp(C_OUTSIDE, (radius - BASE.radius * 0.35) / (BASE.radius * 0.65));
    }
    colors[i3]     = mc.r;
    colors[i3 + 1] = mc.g;
    colors[i3 + 2] = mc.b;
    idx++;
  }

  // 3. Scattered disk haze (dark blue fill between arms)
  for (let i = 0; i < BASE.diskCount; i++) {
    const i3     = idx * 3;
    const radius = Math.random() * BASE.radius;
    const angle  = Math.random() * Math.PI * 2;
    const ry     = (Math.random() - 0.5) * 0.08 * (1.0 - radius / BASE.radius);

    positions[i3]     = Math.cos(angle) * radius;
    positions[i3 + 1] = ry;
    positions[i3 + 2] = Math.sin(angle) * radius;

    const mc = C_OUTSIDE.clone().lerp(C_DARK, Math.random() * 0.5);
    colors[i3]     = mc.r;
    colors[i3 + 1] = mc.g;
    colors[i3 + 2] = mc.b;
    idx++;
  }

  // Fisher-Yates Shuffle at particle level to allow representative setDrawRange subsets
  for (let i = total - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    // Swap positions
    let temp = positions[i * 3];
    positions[i * 3] = positions[j * 3];
    positions[j * 3] = temp;

    temp = positions[i * 3 + 1];
    positions[i * 3 + 1] = positions[j * 3 + 1];
    positions[j * 3 + 1] = temp;

    temp = positions[i * 3 + 2];
    positions[i * 3 + 2] = positions[j * 3 + 2];
    positions[j * 3 + 2] = temp;

    // Swap colors
    temp = colors[i * 3];
    colors[i * 3] = colors[j * 3];
    colors[j * 3] = temp;

    temp = colors[i * 3 + 1];
    colors[i * 3 + 1] = colors[j * 3 + 1];
    colors[j * 3 + 1] = temp;

    temp = colors[i * 3 + 2];
    colors[i * 3 + 2] = colors[j * 3 + 2];
    colors[j * 3 + 2] = temp;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color',    new THREE.BufferAttribute(colors,    3));
  // Explicit bounding sphere so frustum culling works correctly
  geo.computeBoundingSphere();
  return geo;
}

// ── FBM nebula disk GLSL (octave count injected as compile-time constant) ────
function buildNebulaMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1.0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;

      float hash(float n) { return fract(sin(n) * 43758.5453123); }
      float noise(vec3 x) {
        vec3 p = floor(x); vec3 f = fract(x);
        f = f*f*(3.0-2.0*f);
        float n = p.x + p.y*57.0 + 113.0*p.z;
        return mix(mix(mix(hash(n+0.0),  hash(n+1.0),  f.x),
                       mix(hash(n+57.0), hash(n+58.0), f.x), f.y),
                   mix(mix(hash(n+113.0),hash(n+114.0),f.x),
                       mix(hash(n+170.0),hash(n+171.0),f.x), f.y), f.z);
      }
      float fbm(vec3 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < ${FBM_ITERS}; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
        return v;
      }

      void main() {
        vec2 uv = vUv - 0.5;
        float r = length(uv);
        if (r > 0.5) discard;

        float dist   = r * 2.0;
        float angle  = atan(uv.y, uv.x);
        float spiral = angle - dist * 4.2;
        float arms   = sin(spiral * 3.0);

        vec3 nc = vec3(uv * 7.5, uTime * 0.12);
        float n = fbm(nc + vec3(arms * 0.45));

        float armDen  = smoothstep(-0.75, 0.28, arms);
        float radDen  = smoothstep(1.0, 0.08, dist) * smoothstep(0.0, 0.12, dist);
        float gasGlow = n * armDen * radDen * 0.45;

        vec3 colI = vec3(1.0, 0.38, 0.02);
        vec3 colM = vec3(1.0, 0.0,  0.5);
        vec3 colO = vec3(0.04, 0.32, 1.0);
        vec3 gasColor = dist < 0.35
          ? mix(colI, colM, dist / 0.35)
          : mix(colM, colO, (dist - 0.35) / 0.65);

        // H-II starburst zones — skip second fbm call on low/medium tier
        float hiiI = 0.0;
        ${FBM_ITERS >= 4 ? `
        float hiiN = fbm(vec3(uv * 22.0, uTime * 0.28));
        hiiI = smoothstep(0.66, 0.85, hiiN) * armDen * radDen * 0.8;
        ` : ''}
        vec3 hiiC = vec3(1.0, 0.0, 0.22);

        vec3  fc = gasColor * gasGlow + hiiC * hiiI;
        float fa = (gasGlow + hiiI * 0.65) * uOpacity;
        gl_FragColor = vec4(fc, fa);
      }
    `,
  });
}

// ── Keplerian accretion disk ──────────────────────────────────────────────────
function buildAccretionMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1.0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uOpacity;

      float hash(float n) { return fract(sin(n) * 43758.5453123); }
      float noise(vec2 x) {
        vec2 p = floor(x); vec2 f = fract(x);
        f = f*f*(3.0-2.0*f);
        float n = p.x + p.y*57.0;
        return mix(mix(hash(n+0.0), hash(n+1.0), f.x),
                   mix(hash(n+57.0),hash(n+58.0),f.x), f.y);
      }

      void main() {
        vec2 uv = vUv - 0.5;
        float r = length(uv);
        if (r > 0.5 || r < 0.08) discard;

        float dist  = r * 2.0;
        float angle = atan(uv.y, uv.x);
        float speed = 2.8 / (dist + 0.06);
        float n = noise(vec2(dist * 13.0, angle - uTime * speed));

        vec3  col     = mix(vec3(1.0, 0.22, 0.0), vec3(1.0, 0.95, 0.65), n);
        float density = smoothstep(1.0, 0.35, dist) * smoothstep(0.12, 0.28, dist) * (0.35 + 0.65 * n);

        gl_FragColor = vec4(col * density * 2.6, density * uOpacity);
      }
    `,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
export function BlackHoleGalaxy({ baseSize, color: _color, opacity }: BlackHoleGalaxyProps) {
  const pointsRef  = useRef<THREE.Points>(null!);   // single merged Points object
  const nebulaRef  = useRef<THREE.Mesh>(null!);
  const diskRef    = useRef<THREE.Mesh>(null!);

  const total = BASE.bulgeCount + BASE.armsCount + BASE.diskCount;
  const { graphicsTier } = useKnowledgeStore();

  // All geometry + materials are created once (memoised) — no per-frame allocation
  const geo  = useMemo(() => buildMergedGalaxyGeometry(), []);

  const mat  = useMemo(() => new THREE.PointsMaterial({
    size: DEVICE_TIER === 'low' ? 0.055 : 0.052,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    map: SHARED_STAR_TEX,
    transparent: true,
    opacity: 1.0,
  }), []);

  const nebulaMat  = useMemo(() => buildNebulaMaterial(), []);
  const accretMat  = useMemo(() => buildAccretionMaterial(), []);

  const nebulaGeo  = useMemo(() => new THREE.PlaneGeometry(BASE.radius * 2.25, BASE.radius * 2.25), []);
  const diskGeo    = useMemo(() => new THREE.PlaneGeometry(BASE.radius * 0.4,  BASE.radius * 0.4),  []);

  useEffect(() => {
    if (pointsRef.current) {
      const mult = TIER_MULTIPLIER[graphicsTier];
      const activeCount = Math.round(total * mult);
      pointsRef.current.geometry.setDrawRange(0, activeCount);
    }
  }, [graphicsTier, total]);

  // ── Frame loop ─────────────────────────────────────────────────────────────
  // Use a frame-counter skip on low-end: update nebula uniforms every other frame
  // (rotation is continuous, so skipping one uTime update per 2 frames is invisible)
  const frameCount = useRef(0);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    frameCount.current++;

    // Cohesive galaxy rotation — applied directly to the Points node (no matrix rebuild needed)
    const galaxyRot = t * 0.055;
    if (pointsRef.current) pointsRef.current.rotation.y = galaxyRot;
    if (nebulaRef.current) nebulaRef.current.rotation.y = galaxyRot;
    if (diskRef.current)   diskRef.current.rotation.y   = galaxyRot * 1.6;

    // Update material opacity every frame (cheap)
    mat.opacity = opacity;

    // Skip uniform push every other frame on medium/low — saves ~0.3ms/frame
    const shouldUpdateUniforms = DEVICE_TIER === 'high' || (frameCount.current & 1) === 0;
    if (shouldUpdateUniforms) {
      nebulaMat.uniforms.uTime.value    = t;
      nebulaMat.uniforms.uOpacity.value = opacity;
      accretMat.uniforms.uTime.value    = t;
      accretMat.uniforms.uOpacity.value = opacity;
    }
  });

  // Scale the whole galaxy so it looks right from the default camera distance
  const scale = (baseSize / 3.2) * 4.8;

  return (
    <group scale={[scale, scale, scale]}>
      {/* FBM Nebula Disk */}
      <mesh ref={nebulaRef} geometry={nebulaGeo} material={nebulaMat}
            rotation={[-Math.PI * 0.5, 0, 0]}
            frustumCulled={false} />

      {/* Keplerian Accretion Disk */}
      <mesh ref={diskRef} geometry={diskGeo} material={accretMat}
            rotation={[-Math.PI * 0.5, 0, 0]}
            frustumCulled={false} />

      {/* All stars — ONE draw call */}
      <points ref={pointsRef} geometry={geo} material={mat} frustumCulled={false} />
    </group>
  );
}
