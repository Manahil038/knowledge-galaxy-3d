import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useKnowledgeStore } from '../../store/useKnowledgeStore';
import { resolveNodePosition } from '../../data/knowledgeGraph';
import { audioService } from '../../services/audioService';

// ─── Easing ───────────────────────────────────────────────────────────────────
// easeInOutQuad: smooth acceleration and deceleration, no jarring start/stop
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// ─── View distance per type (comfortable framing) ─────────────────────────────
function viewDist(type?: string): number {
  switch (type) {
    case 'black-hole': return 20;
    case 'star':       return 8;
    case 'planet':     return 3.8;
    case 'moon':       return 2.0;
    default:           return 60;
  }
}

// ─── Transition duration (seconds) ───────────────────────────────────────────
function transitionSecs(fromType: string | null, toType: string | null): number {
  if (!toType)                                              return 1.6;
  if (fromType === 'black-hole' && toType === 'black-hole') return 2.0;
  if (toType === 'black-hole')                              return 1.7;
  if (fromType === 'black-hole')                            return 1.5;
  if (toType === 'star')                                    return 1.2;
  return 1.0;
}

// ─── Angle-preserving destination ─────────────────────────────────────────────
// Camera arrives at `viewDist` from the node, approaching from its current direction.
// This prevents the "reset" feeling — you move naturally from where you are.
function destForNode(camPos: THREE.Vector3, nodePos: THREE.Vector3, type: string): THREE.Vector3 {
  const d    = viewDist(type);
  const diff = new THREE.Vector3().subVectors(camPos, nodePos);
  if (diff.lengthSq() < 0.0001) {
    diff.set(0.35, 0.28, 1.0); // safe default if camera is AT the node
  }
  diff.normalize();
  const dest = new THREE.Vector3().copy(nodePos).addScaledVector(diff, d);
  // Floor: camera never lands below the node or at its exact same height
  dest.y = Math.max(dest.y, nodePos.y + d * 0.12);
  return dest;
}

// ─────────────────────────────────────────────────────────────────────────────
export function CameraController() {
  const controlsRef = useRef<any>(null);
  const { camera, gl }  = useThree();
  const { selectedNodeId } = useKnowledgeStore();

  const isFirstMount = useRef(true);

  // ── Fly-to state — all refs, zero React re-renders ───────────────────────
  const flyProgress = useRef(1);
  const flyDuration = useRef(1.6);
  const flyElapsed  = useRef(0);
  const startCamPos = useRef(new THREE.Vector3());
  const startLookAt = useRef(new THREE.Vector3());
  const destCamPos  = useRef(new THREE.Vector3());
  const destLookAt  = useRef(new THREE.Vector3());
  const prevNodeId  = useRef<string | null>(null);

  // ── Zen mode state ────────────────────────────────────────────────────────
  // Zen uses a pure spherical orbit: fixed elevation, slowly advancing azimuth.
  // This guarantees the selected object is ALWAYS centered, at a beautiful angle.
  const zenAngle    = useRef(0);     // current azimuthal angle (radians)
  const zenRadius   = useRef(0);     // current orbit radius (eases toward viewDist)
  const zenInited   = useRef(false);
  const zenBlend    = useRef(0);     // 0→1 blend-in progress on zen entry

  // ── Pre-allocated scratch vectors — ZERO allocations inside useFrame ──────
  const _live   = useRef(new THREE.Vector3());
  const _lerped = useRef(new THREE.Vector3());
  const _prevTg = useRef(new THREE.Vector3());
  const _drift  = useRef(new THREE.Vector3());
  const _zenCam = useRef(new THREE.Vector3());
  const _zenTmp = useRef(new THREE.Vector3()); // for blend-in start position

  // ── Helper: initiate a fly-to ─────────────────────────────────────────────
  const triggerFly = (camDest: THREE.Vector3, lookAt: THREE.Vector3, secs: number) => {
    startCamPos.current.copy(camera.position);
    startLookAt.current.copy(controlsRef.current?.target ?? new THREE.Vector3());
    destCamPos.current.copy(camDest);
    destLookAt.current.copy(lookAt);
    flyDuration.current = secs;
    flyProgress.current = 0;
    flyElapsed.current  = 0;
    useKnowledgeStore.getState().setIsFlying(true);
  };

  // ── Intercept Shift key pointer events to prevent OrbitControls' default Shift-panning ──
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    const interceptShift = (e: PointerEvent) => {
      // Overriding the read-only shiftKey property on mouse events allows us to map Shift key
      // to slow, subtle orbital rotation instead of forcing OrbitControls into a PAN state.
      if (e.shiftKey) {
        Object.defineProperty(e, 'shiftKey', {
          get: () => false,
          configurable: true,
        });
      }
    };

    dom.addEventListener('pointerdown', interceptShift, { capture: true });
    dom.addEventListener('pointermove', interceptShift, { capture: true });
    dom.addEventListener('pointerup',   interceptShift, { capture: true });

    return () => {
      dom.removeEventListener('pointerdown', interceptShift, true);
      dom.removeEventListener('pointermove', interceptShift, true);
      dom.removeEventListener('pointerup',   interceptShift, true);
    };
  }, [gl.domElement]);

  // ── Exit Zen Mode on any mouse click or touch interaction ──
  useEffect(() => {
    const dom = gl.domElement;
    if (!dom) return;

    const handlePointerDown = () => {
      const store = useKnowledgeStore.getState();
      if (store.cinemaMode) {
        store.setCinemaMode(false);
      }
    };

    dom.addEventListener('pointerdown', handlePointerDown);
    return () => {
      dom.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [gl.domElement]);

  // ── Keyboard controls ─────────────────────────────────────────────────────
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const ctrl  = controlsRef.current;
      const store = useKnowledgeStore.getState();
      if (!ctrl || e.repeat) return;

      // Shift → precision slow rotation mode
      if (e.key === 'Shift') {
        ctrl.rotateSpeed = 0.08;
        ctrl.zoomSpeed   = 0.25;
        ctrl.panSpeed    = 0.5;
      }
      // Ctrl → pan mode
      if (e.key === 'Control' || e.key === 'Meta') {
        ctrl.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
        ctrl.panSpeed = 1.5;
      }

      // R → return home
      if (e.key === 'r' || e.key === 'R') {
        store.setCinemaMode(false);
        if (store.selectedNodeId) {
          store.selectNode(null);
        } else {
          // Already at galaxy — pull back to the "hero" overview angle
          triggerFly(
            new THREE.Vector3(0, 88, 148),
            new THREE.Vector3(0, -15, -20),
            1.8
          );
        }
      }

      // F → re-focus on selected node (recenter from wherever camera drifted)
      if (e.key === 'f' || e.key === 'F') {
        store.setCinemaMode(false);
        const { selectedNodeId: sid, nodes, orbitsPaused } = store;
        const node = nodes.find(n => n.id === sid);
        if (node) {
          const t  = orbitsPaused ? 0 : performance.now() * 0.001;
          const np = resolveNodePosition(node, nodes, t);
          triggerFly(destForNode(camera.position, np, node.type), np, 1.1);
        } else {
          // No selection → hero galaxy overview
          triggerFly(new THREE.Vector3(0, 88, 148), new THREE.Vector3(0, -15, -20), 1.8);
        }
      }

      // Z → toggle Zen mode
      if (e.key === 'z' || e.key === 'Z') {
        const next = !store.cinemaMode;
        store.setCinemaMode(next);
        if (next) {
          zenInited.current = false;
          zenBlend.current  = 0;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const ctrl = controlsRef.current;
      if (!ctrl) return;
      if (e.key === 'Shift') {
        ctrl.rotateSpeed = 0.55;
        ctrl.zoomSpeed   = 0.9;
        ctrl.panSpeed    = 0.5;
      }
      if (e.key === 'Control' || e.key === 'Meta') {
        ctrl.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
        ctrl.panSpeed = 0.5;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup',   onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup',   onKeyUp);
    };
  }, []);

  // ── Selection change → trigger fly ───────────────────────────────────────
  useEffect(() => {
    const { nodes, orbitsPaused, setCinemaMode } = useKnowledgeStore.getState();
    const sel = nodes.find(n => n.id === selectedNodeId) ?? null;

    setCinemaMode(false); // always exit zen on any selection change
    zenInited.current = false;
    zenBlend.current  = 0;

    // Skip the fly-to animation on initial load to keep it perfectly smooth and static
    if (isFirstMount.current) {
      isFirstMount.current = false;
      camera.position.set(0, 88, 148);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, -15, -20);
        controlsRef.current.update();
      }
      prevNodeId.current = selectedNodeId ?? null;
      useKnowledgeStore.getState().setIsFlying(false);
      return;
    }

    startCamPos.current.copy(camera.position);
    startLookAt.current.copy(controlsRef.current?.target ?? new THREE.Vector3());

    if (sel) {
      audioService.playSwoosh();
      const t  = orbitsPaused ? 0 : performance.now() * 0.001;
      const np = resolveNodePosition(sel, nodes, t);
      destLookAt.current.copy(np);
      destCamPos.current.copy(destForNode(camera.position, np, sel.type));
    } else {
      // Return to the fixed hero overview — same as initial camera and R key.
      destCamPos.current.set(0, 88, 148);
      destLookAt.current.set(0, -15, -20);
    }

    const prev          = prevNodeId.current ? nodes.find(n => n.id === prevNodeId.current) : null;
    flyDuration.current = transitionSecs(prev?.type ?? null, sel?.type ?? null);
    prevNodeId.current  = selectedNodeId ?? null;
    flyProgress.current = 0;
    flyElapsed.current  = 0;
    useKnowledgeStore.getState().setIsFlying(true);
  }, [selectedNodeId]);

  // ─── FRAME LOOP ───────────────────────────────────────────────────────────
  useFrame((state, delta) => {
    const clock = state.clock.getElapsedTime();
    const { nodes, selectedNodeId: curId, orbitsPaused, cinemaMode } = useKnowledgeStore.getState();
    const sel  = nodes.find(n => n.id === curId) ?? null;
    const ctrl = controlsRef.current;

    // Live world position of selected node (scratch ref, no allocation)
    const live = _live.current;
    if (sel) live.copy(resolveNodePosition(sel, nodes, orbitsPaused ? 0 : clock));
    else live.set(0, -5, 0);

    // ── A. IN-FLIGHT TRANSITION ─────────────────────────────────────────────
    if (flyProgress.current < 1) {
      flyElapsed.current  = Math.min(flyElapsed.current + delta, flyDuration.current);
      flyProgress.current = flyElapsed.current / flyDuration.current;
      const t = easeInOut(flyProgress.current);

      // Smooth camera path — direct lerp, easeInOutQuad.
      camera.position.lerpVectors(startCamPos.current, destCamPos.current, t);

      // Look-at: lerp from start toward destination
      _lerped.current.lerpVectors(destLookAt.current, live, t * 0.55);
      if (ctrl) ctrl.target.lerpVectors(startLookAt.current, _lerped.current, t);

      if (flyProgress.current >= 1) {
        camera.position.copy(destCamPos.current);
        if (ctrl) {
          ctrl.target.copy(live);
          ctrl.update(); // Synchronize OrbitControls immediately so there is no snap/jiggle
        }
        flyProgress.current = 1;
        useKnowledgeStore.getState().setIsFlying(false);
      }

    // ── B. ZEN MODE ─────────────────────────────────────────────────────────
    } else if (cinemaMode) {
      // Disable OrbitControls completely during Zen mode to prevent any lag, jitter, or fighting!
      if (ctrl && ctrl.enabled) {
        ctrl.enabled = false;
      }

      if (!zenInited.current) {
        zenAngle.current  = Math.atan2(
          camera.position.z - live.z,
          camera.position.x - live.x
        );
        zenRadius.current = camera.position.distanceTo(live);
        _zenTmp.current.copy(camera.position);
        zenBlend.current  = 0;
        zenInited.current = true;
      }

      // Ideal orbit radius
      const idealR = sel ? viewDist(sel.type) * 0.82 : 42;

      // Zen orbit speeds
      const angSpeed = sel ? (
        sel.type === 'black-hole' ? 0.20 :
        sel.type === 'star'       ? 0.26 :
        sel.type === 'planet'     ? 0.36 :
                                    0.52
      ) : 0.06;

      zenAngle.current += delta * angSpeed;
      zenRadius.current += (idealR - zenRadius.current) * Math.min(delta * 2.5, 0.08);

      const elevFrac = 0.15 + Math.sin(clock * 0.11) * 0.07;
      const elev = zenRadius.current * elevFrac;

      _zenCam.current.set(
        live.x + Math.cos(zenAngle.current) * zenRadius.current,
        live.y + elev,
        live.z + Math.sin(zenAngle.current) * zenRadius.current
      );

      zenBlend.current = Math.min(zenBlend.current + delta * 1.25, 1);
      const blendT = easeInOut(zenBlend.current);
      if (blendT < 0.999) {
        camera.position.lerpVectors(_zenTmp.current, _zenCam.current, blendT);
      } else {
        camera.position.copy(_zenCam.current);
      }

      camera.lookAt(live.x, live.y, live.z);

    // ── C. POST-FLIGHT FREE CONTROL ─────────────────────────────────────────
    } else {
      // Re-enable OrbitControls if transitioning out of Zen Mode
      if (ctrl && !ctrl.enabled) {
        ctrl.enabled = true;
        ctrl.update(); // Sync immediately so it takes over smoothly
      }

      zenInited.current = false;

      if (sel && sel.orbitSpeed !== 0 && ctrl) {
        _prevTg.current.copy(ctrl.target);
        ctrl.target.lerp(live, Math.min(delta * 2.2, 0.07));
        _drift.current.subVectors(ctrl.target, _prevTg.current);
        camera.position.add(_drift.current);
      } else if (!sel && ctrl) {
        ctrl.target.lerp(live, Math.min(delta * 1.5, 0.05));
      }
    }
  }, 1);

  // ── User grabs → instantly hand back control, exit zen/fly ──────────────
  const handleControlsStart = () => {
    const { setCinemaMode, setIsFlying, cinemaMode: cm } = useKnowledgeStore.getState();
    if (cm) setCinemaMode(false);
    if (flyProgress.current < 1) {
      flyProgress.current = 1;
      flyElapsed.current  = flyDuration.current;
      setIsFlying(false);
      if (controlsRef.current) {
        controlsRef.current.update();
      }
    }
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.55}
      zoomSpeed={0.9}
      panSpeed={0.5}
      minDistance={0.8}
      maxDistance={900}
      maxPolarAngle={Math.PI * 0.92}
      minPolarAngle={Math.PI * 0.08}
      onStart={handleControlsStart}
    />
  );
}
