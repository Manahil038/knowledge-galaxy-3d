import { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { resolveNodePosition, getOrbitLocalPos } from '../../data/knowledgeGraph';
import type { KnowledgeNode as KNType } from '../../types/knowledge';

// ── Particle Orbital Dust Lane (Nebula Trail Visualizer) ──
interface OrbitalDustLaneProps {
  node: KNType;
}

function OrbitalDustLane({ node }: OrbitalDustLaneProps) {
  const pointsRef = useRef<THREE.Points>(null!);
  const { nodes, orbitsPaused, activeDomainId } = useKnowledgeStore();
  
  const parentNode = useMemo(() => {
    return nodes.find((n) => n.id === node.parentId);
  }, [nodes, node.parentId]);

  // Soft dot texture generated once globally in context
  const dustTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.7)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 16);
    const tex = new THREE.CanvasTexture(canvas);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Pre-calculate fuzzy dust properties
  const { positions, aRadii, aPhases, aSpeeds, aYOffsets, aSizes } = useMemo(() => {
    const count = 120; // 120 dust grains for high-definition rings
    const positions = new Float32Array(count * 3); // placeholder [0,0,0]
    const aRadii = new Float32Array(count);
    const aPhases = new Float32Array(count);
    const aSpeeds = new Float32Array(count);
    const aYOffsets = new Float32Array(count);
    const aSizes = new Float32Array(count);

    // Speed of orbit: Keplerian speed scales with 1 / sqrt(radius)
    const baseSpeed = (1.5 / Math.sqrt(node.orbitRadius)) * (node.orbitSpeed || 0.15);

    for (let i = 0; i < count; i++) {
      // Even angular division + noise for phase
      aPhases[i] = (i / count) * Math.PI * 2 + Math.random() * 0.15;
      
      // Radius variation (spread width)
      aRadii[i] = node.orbitRadius + (Math.random() - 0.5) * 0.15;
      
      // Keplarian velocity variation
      aSpeeds[i] = baseSpeed * (0.85 + Math.random() * 0.3);
      
      // Small vertical dispersion
      aYOffsets[i] = (Math.random() - 0.5) * 0.08;
      
      // Size variation
      aSizes[i] = 0.3 + Math.random() * 0.8;
      
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
    }

    return { positions, aRadii, aPhases, aSpeeds, aYOffsets, aSizes };
  }, [node.orbitRadius, node.orbitSpeed]);

  const inclination = useMemo(() => {
    const inc = node.orbitInclination || [0, 0];
    return new THREE.Vector2(inc[0] || 0, inc[1] || 0);
  }, [node.orbitInclination]);

  const dustColor = useMemo(() => {
    if (node.type === 'black-hole') {
      return new THREE.Color('#ffaa11'); // Warm gold/orange for black hole trails
    }
    return new THREE.Color(node.color);
  }, [node.color, node.type]);

  const dustMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uParentPos: { value: new THREE.Vector3() },
        uInclination: { value: inclination },
        uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        uColor: { value: dustColor },
        uTexture: { value: dustTexture },
        uOpacity: { value: 0.22 },
        uType: { value: node.type === 'star' ? 2.0 : node.type === 'planet' ? 1.0 : 0.0 },
      },
      vertexShader: `
        uniform float uTime;
        uniform vec3 uParentPos;
        uniform vec2 uInclination;
        uniform float uPixelRatio;
        uniform float uType;

        attribute float aRadius;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aYOffset;
        attribute float aSize;

        varying float vAlpha;

        vec3 rotateX(vec3 p, float angle) {
          float c = cos(angle);
          float s = sin(angle);
          return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
        }

        vec3 rotateZ(vec3 p, float angle) {
          float c = cos(angle);
          float s = sin(angle);
          return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z);
        }

        void main() {
          // Slowed down by 5x (uTime * 0.2) to match JS orbit speed exactly
          float meanAnomaly = (uTime * 0.2) * aSpeed + aPhase;
          
          float ecc = 0.0;
          float precession = 0.0;
          
          if (uType > 1.5) {
            ecc = 0.24;
            precession = -0.06 * aRadius;
          } else if (uType > 0.5) {
            ecc = 0.12;
            precession = 0.0;
          } else {
            ecc = 0.04;
            precession = 0.0;
          }

          // Solve Kepler's equation: M = E - e * sin(E)
          float E = meanAnomaly;
          for (int i = 0; i < 4; i++) {
            E = E - (E - ecc * sin(E) - meanAnomaly) / (1.0 - ecc * cos(E));
          }

          float rx = aRadius * (cos(E) - ecc);
          float rz = aRadius * sqrt(1.0 - ecc * ecc) * sin(E);

          // Apply precession rotation to align orbits for stars
          if (precession != 0.0) {
            float cosP = cos(precession);
            float sinP = sin(precession);
            float rxRot = rx * cosP - rz * sinP;
            float rzRot = rx * sinP + rz * cosP;
            rx = rxRot;
            rz = rzRot;
          }

          vec3 localPos = vec3(rx, aYOffset, rz);
          localPos = rotateX(localPos, uInclination.x);
          localPos = rotateZ(localPos, uInclination.y);
          
          vec3 worldPos = localPos + uParentPos;
          vec4 mvPosition = modelViewMatrix * vec4(worldPos, 1.0);
          
          gl_PointSize = aSize * uPixelRatio * (85.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
          
          vAlpha = 0.4 + 0.6 * sin(meanAnomaly * 3.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uTexture;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          vec4 texColor = texture2D(uTexture, gl_PointCoord);
          gl_FragColor = vec4(uColor, texColor.a * uOpacity * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, [node.color, inclination, dustTexture, node.type, dustColor]);

  useFrame((state) => {
    if (!pointsRef.current || !parentNode) return;
    const time = state.clock.getElapsedTime();
    const t = orbitsPaused ? 0.0 : time;
    
    // Follow the moving parent planet/star
    const parentPos = resolveNodePosition(parentNode, nodes, t);
    
    // Distance culling: moons are hidden at 140 units, planets/stars at 380 units
    const dist = state.camera.position.distanceTo(parentPos);
    const isMoon = node.type !== 'star' && node.type !== 'planet';
    const cullDist = isMoon ? 140 : 380;
    if (dist > cullDist) {
      pointsRef.current.visible = false;
      return;
    }
    pointsRef.current.visible = true;
    
    // Update uniforms
    dustMaterial.uniforms.uTime.value = t;
    dustMaterial.uniforms.uParentPos.value.copy(parentPos);
    
    // Dimming logic
    const isDimmed = activeDomainId !== null && node.domainId !== activeDomainId;
    dustMaterial.uniforms.uOpacity.value = isDimmed ? 0.03 : 0.22;
  });

  if (!parentNode || node.orbitRadius < 0.5) return null;

  return (
    <points ref={pointsRef} material={dustMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aRadius" args={[aRadii, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[aPhases, 1]} />
        <bufferAttribute attach="attributes-aSpeed" args={[aSpeeds, 1]} />
        <bufferAttribute attach="attributes-aYOffset" args={[aYOffsets, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[aSizes, 1]} />
      </bufferGeometry>
    </points>
  );
}

// ── Elliptical Orbit Path Line (NASA Style Orbit Trails) ──
interface OrbitalPathLineProps {
  node: KNType;
}

function OrbitalPathLine({ node }: OrbitalPathLineProps) {
  const lineRef = useRef<THREE.LineLoop>(null!);
  const { nodes, activeDomainId, selectedNodeId, hoveredNodeId, orbitsPaused } = useKnowledgeStore();

  const parentNode = useMemo(() => {
    return nodes.find((n) => n.id === node.parentId);
  }, [nodes, node.parentId]);

  // Pre-calculate the geometry vertices for the elliptical path in space
  const geometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const segments = 128;
    const inc = node.orbitInclination || [0, 0];

    for (let i = 0; i <= segments; i++) {
      // Scale angle from 0 to 2*PI
      const angle = (i / segments) * Math.PI * 2;
      
      // Call getOrbitLocalPos passing angle directly as the meanAnomaly / phase, time = 0
      const localPos = getOrbitLocalPos(node.orbitRadius, 1.0, angle, node.type, 0);

      // Apply orbital inclination tilt
      localPos.applyAxisAngle(new THREE.Vector3(1, 0, 0), inc[0]);
      localPos.applyAxisAngle(new THREE.Vector3(0, 0, 1), inc[1]);
      
      points.push(localPos);
    }
    
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [node.orbitRadius, node.orbitInclination, node.type]);

  const pathColor = useMemo(() => {
    if (node.type === 'black-hole') return new THREE.Color('#ffaa11');
    return new THREE.Color(node.color);
  }, [node.color, node.type]);

  useFrame((state) => {
    if (!lineRef.current || !parentNode) return;
    const time = state.clock.getElapsedTime();
    const t = orbitsPaused ? 0.0 : time;
    
    // Follow the moving parent
    const parentPos = resolveNodePosition(parentNode, nodes, t);
    
    // Distance culling: moons are hidden at 140 units, planets/stars at 380 units
    const dist = state.camera.position.distanceTo(parentPos);
    const isMoon = node.type !== 'star' && node.type !== 'planet';
    const cullDist = isMoon ? 140 : 380;
    if (dist > cullDist) {
      lineRef.current.visible = false;
      return;
    }
    lineRef.current.visible = true;

    lineRef.current.position.copy(parentPos);
    
    // Dynamic opacity based on node status
    const isDimmed = activeDomainId !== null && node.domainId !== activeDomainId;
    const isFocused = selectedNodeId === node.id || hoveredNodeId === node.id;
    
    let targetOpacity = isDimmed ? 0.012 : 0.065;
    if (isFocused) {
      targetOpacity = 0.32;
    }
    
    const mat = lineRef.current.material as THREE.LineBasicMaterial;
    mat.opacity += (targetOpacity - mat.opacity) * 0.15;
  });

  if (!parentNode || node.orbitRadius < 0.5) return null;

  return (
    <lineLoop ref={lineRef} geometry={geometry}>
      <lineBasicMaterial
        color={pathColor}
        transparent
        opacity={0.065}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </lineLoop>
  );
}

// ── Dynamic Edge Thread Component ──
interface DynamicEdgeLineProps {
  fromId: string;
  toId: string;
  color: string;
}

function DynamicEdgeLine({ fromId, toId, color }: DynamicEdgeLineProps) {
  const { scene } = useThree();
  const { nodes, orbitsPaused, activeDomainId } = useKnowledgeStore();

  const fromNode = useMemo(() => nodes.find((n) => n.id === fromId), [nodes, fromId]);
  const toNode   = useMemo(() => nodes.find((n) => n.id === toId), [nodes, toId]);

  // Create native THREE.Line and append directly to avoid R3F wrapper overhead
  const lineObject = useMemo(() => {
    const positions = new Float32Array(6);
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: new THREE.Color(color),
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return new THREE.Line(geom, mat);
  }, [color]);

  useEffect(() => {
    scene.add(lineObject);
    return () => {
      scene.remove(lineObject);
      lineObject.geometry.dispose();
    };
  }, [scene, lineObject]);

  useFrame((state) => {
    if (!fromNode || !toNode) return;
    const time = state.clock.getElapsedTime();
    const t = orbitsPaused ? 0 : time;

    const start = resolveNodePosition(fromNode, nodes, t);
    const end   = resolveNodePosition(toNode, nodes, t);

    // Distance culling: hide edge lines if the camera is further than 420 units from both endpoints
    const distS = state.camera.position.distanceTo(start);
    const distE = state.camera.position.distanceTo(end);
    if (distS > 420 && distE > 420) {
      lineObject.visible = false;
      return;
    }
    lineObject.visible = true;

    const attr = lineObject.geometry.attributes.position as THREE.BufferAttribute;
    attr.array[0] = start.x; attr.array[1] = start.y; attr.array[2] = start.z;
    attr.array[3] = end.x;   attr.array[4] = end.y;   attr.array[5] = end.z;
    attr.needsUpdate = true;

    // Dimming logic
    const isDimmed =
      activeDomainId !== null &&
      fromNode.domainId !== activeDomainId &&
      toNode.domainId !== activeDomainId;
    (lineObject.material as THREE.LineBasicMaterial).opacity = isDimmed ? 0.02 : 0.18;
  });

  return null;
}

// ── Main Component ──
export function ConstellationLines() {
  const { nodes } = useKnowledgeStore();

  // Find all orbiting bodies needing dust lanes (planets/moons orbiting parents)
  const orbitingNodes = useMemo(() => {
    return nodes.filter((n) => n.parentId !== undefined && n.orbitRadius > 0.5);
  }, [nodes]);

  // Constellation edges (only parent-child trees to avoid clutter)
  const edges = useMemo(() => {
    const tempEdges: Array<{ from: string; to: string; color: string }> = [];
    nodes.forEach((node) => {
      if (node.parentId) {
        const parentNode = nodes.find((n) => n.id === node.parentId);
        if (parentNode) {
          tempEdges.push({ from: node.id, to: node.parentId, color: node.color });
        }
      }
    });
    return tempEdges;
  }, [nodes]);

  return (
    <group>
      {/* 1. Nebula-like Dust Lanes */}
      {orbitingNodes.map((node) => (
        <OrbitalDustLane key={`dust-${node.id}`} node={node} />
      ))}

      {/* 2. Elliptical Orbit Path Lines (NASA style continuous trails) */}
      {orbitingNodes.map((node) => (
        <OrbitalPathLine key={`path-${node.id}`} node={node} />
      ))}

      {/* 3. Constellation Lines */}
      {edges.map((edge) => (
        <DynamicEdgeLine
          key={`edge-${edge.from}-${edge.to}`}
          fromId={edge.from}
          toId={edge.to}
          color={edge.color}
        />
      ))}
    </group>
  );
}
