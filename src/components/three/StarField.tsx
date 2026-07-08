import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { DEVICE_TIER, PIXEL_RATIO_CAP } from '../../utils/deviceTier';

const SKY_FBM_ITERS = DEVICE_TIER === 'high' ? 3 : DEVICE_TIER === 'medium' ? 2 : 1;

interface StarFieldProps {
  count?: number;
}

export function StarField({ count = 10000 }: StarFieldProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const skyRef = useRef<THREE.Mesh>(null!);
  const { graphicsTier } = useKnowledgeStore();

  // 1. Starfield Particles Generation
  const { positions, sizes, opacities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const opacities = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Distribute stars in a larger cosmic bubble to cover wider galaxy spread
      const radius = 200 + Math.random() * 280;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      sizes[i] = 0.28 + Math.random() * 1.6;
      opacities[i] = 0.35 + Math.random() * 0.65;
    }

    return { positions, sizes, opacities };
  }, [count]);

  // 2. Stars Twinkling Shader Material
  const starsShaderMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: 1.0 },
        },
        vertexShader: `
          attribute float aSize;
          attribute float aOpacity;
          varying float vOpacity;
          varying float vColor;
          uniform float uTime;
          uniform float uPixelRatio;

          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            float twinkle = sin(uTime * 0.85 + position.x * 11.3 + position.y * 7.4) * 0.25 + 0.75;
            vOpacity = aOpacity * twinkle;
            vColor   = aOpacity;
            gl_PointSize = aSize * uPixelRatio * (80.0 / -mvPosition.z);
            gl_Position  = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying float vOpacity;
          varying float vColor;

          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            float alpha = pow(1.0 - smoothstep(0.0, 0.5, dist), 1.6) * vOpacity;
            // Color: cool blue-white for dimmer stars, warm white for brighter
            vec3 coolBlue  = vec3(0.75, 0.88, 1.0);
            vec3 warmWhite = vec3(1.0, 0.97, 0.88);
            vec3 starColor = mix(coolBlue, warmWhite, step(0.72, vColor));
            gl_FragColor = vec4(starColor, alpha);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    []
  );

  // 3. Volumetric Nebula Sky Dome Shader Material
  const skyShaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vLocalPosition;
        void main() {
          vLocalPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        varying vec3 vLocalPosition;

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

        // Optimized FBM for base gas
        float fbm(vec3 p) {
          float value = 0.0;
          float amplitude = 0.5;
          for (int i = 0; i < ${SKY_FBM_ITERS}; i++) {
            value += amplitude * noise(p);
            p *= 2.1;
            amplitude *= 0.5;
          }
          return value;
        }

        float ridgedNoise(vec3 p) {
          return 1.0 - abs(noise(p) * 2.0 - 1.0);
        }

        // Optimized 2-octave ridged FBM for filaments
        float ridgedFbm(vec3 p) {
          float value = 0.0;
          float amplitude = 0.5;
          for (int i = 0; i < 2; i++) {
            value += amplitude * ridgedNoise(p);
            p *= 2.0;
            amplitude *= 0.5;
          }
          return value;
        }

        void main() {
          vec3 sphereCoord = normalize(vLocalPosition);

          // Domain warping for organic flow
          vec3 warpCoord = sphereCoord * 2.5 + vec3(uTime * 0.003, 0.0, -uTime * 0.002);
          vec3 warp = vec3(
            noise(warpCoord),
            noise(warpCoord + vec3(5.2, 1.3, 8.2)),
            noise(warpCoord + vec3(2.8, 9.1, 4.3))
          );

          // Evaluate gas and filaments
          vec3 gasPos = sphereCoord * 1.8 + warp * 0.4;
          float gasVal = fbm(gasPos);

          vec3 filamentPos = sphereCoord * 3.2 - warp * 0.3;
          float filamentVal = ridgedFbm(filamentPos);

          // Highly localized gas using exponential power to keep space dark
          float baseGas = pow(gasVal, 3.5);
          float thinVeins = pow(filamentVal, 4.0);

          vec3 basePurple = vec3(0.05, 0.01, 0.10);
          vec3 gasTeal = vec3(0.0, 0.15, 0.20);
          vec3 gasOrange = vec3(0.30, 0.08, 0.01);

          vec3 col = vec3(0.001, 0.0005, 0.002); // Deep dark space base tint
          col = mix(col, basePurple, baseGas * 1.1);
          col = mix(col, gasTeal, baseGas * 0.70 + 0.15 * noise(sphereCoord * 3.5));
          col = mix(col, gasOrange, baseGas * 0.40);

          // Add gaseous neon core highlights
          col += vec3(0.75, 0.6, 0.98) * pow(gasVal, 5.0) * 0.55;

          // Add glowing filament veins
          col += vec3(0.18, 0.58, 0.98) * thinVeins * 0.40; // turquoise filaments
          col += vec3(0.98, 0.38, 0.12) * smoothstep(0.65, 0.85, thinVeins * baseGas) * 0.32; // golden threads

          // Evaluate dark dust lanes (cold absorption nebulas)
          vec3 dustPos = sphereCoord * 2.8 + warp * 0.6 + vec3(uTime * 0.001, -uTime * 0.001, uTime * 0.002);
          float dustVal = fbm(dustPos);
          float dustMask = pow(dustVal, 2.5) * 0.88; // Sharp mask for dark dust clouds
          
          // Apply cold absorption and scattering
          vec3 dustScatter = vec3(0.02, 0.01, 0.005) * dustMask;
          col = col * (1.0 - dustMask) + dustScatter;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      transparent: false,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    const dpr = Math.min(window.devicePixelRatio, PIXEL_RATIO_CAP[graphicsTier]);
    starsShaderMaterial.uniforms.uPixelRatio.value = dpr;
  }, [graphicsTier, starsShaderMaterial]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    starsShaderMaterial.uniforms.uTime.value = t;
    skyShaderMaterial.uniforms.uTime.value = t;

    // Keep sky dome centered on camera to avoid clipping
    if (skyRef.current) {
      skyRef.current.position.copy(state.camera.position);
      skyRef.current.rotation.y = t * 0.0005; // extremely slow celestial rotation
    }

    // Very slow star drift
    if (pointsRef.current) {
      pointsRef.current.rotation.y = t * 0.001;
    }
  });

  return (
    <group>
      {/* Volumetric Nebula Sky Dome Background (centered on camera) */}
      <mesh ref={skyRef} material={skyShaderMaterial}>
        <sphereGeometry args={[420, 32, 16]} />
      </mesh>

      {/* Twinkling star particles */}
      <points key={`stars-${count}`} ref={pointsRef} material={starsShaderMaterial}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
          <bufferAttribute attach="attributes-aOpacity" args={[opacities, 1]} />
        </bufferGeometry>
      </points>
    </group>
  );
}
