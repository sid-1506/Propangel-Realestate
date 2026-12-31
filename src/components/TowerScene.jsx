import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const PALETTES = {
  day: {
    slab: '#f7f4ee',
    glass: '#2a2c2f',
    window: '#f3d3a2',
    windowIntensity: 0.55,
    litShare: 0.28,
    ambient: 0.75,
    key: '#fff4e2',
    rim: '#d9c4a3',
  },
  night: {
    slab: '#2c2a27',
    glass: '#0f1012',
    window: '#ffc27a',
    windowIntensity: 2.4,
    litShare: 0.5,
    ambient: 0.25,
    key: '#ffd9a8',
    rim: '#7c8ba6',
  },
};

// small deterministic random so the lit windows are the same on every load
const rand = (seed) => {
  const x = Math.sin(seed * 9301.17 + 49297.3) * 233280.5;
  return x - Math.floor(x);
};

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

function shadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grd.addColorStop(0, 'rgba(20,19,17,0.35)');
  grd.addColorStop(1, 'rgba(20,19,17,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function Tower({ floors, palette, progress, pointer, speed, distance, fly, onBuilt }) {
  const group = useRef();
  const floorRefs = useRef([]);
  const intro = useRef(0);
  const built = useRef(false);
  const windows = useRef({});
  const flight = useRef(null);
  const look = useRef(new THREE.Vector3());
  const { camera } = useThree();
  const FLOOR_H = 0.42;
  const height = floors * FLOOR_H;

  const geo = useMemo(
    () => ({
      slab: new THREE.BoxGeometry(2.5, 0.07, 2.5),
      glass: new THREE.BoxGeometry(2.15, FLOOR_H - 0.07, 2.15),
      fin: new THREE.BoxGeometry(0.05, FLOOR_H - 0.07, 0.05),
      window: new THREE.BoxGeometry(0.62, FLOOR_H - 0.16, 0.02),
      crown: new THREE.BoxGeometry(1.6, 0.6, 1.6),
    }),
    []
  );

  const mat = useMemo(
    () => ({
      slab: new THREE.MeshStandardMaterial({ color: palette.slab, roughness: 0.85, metalness: 0.05 }),
      glass: new THREE.MeshStandardMaterial({ color: palette.glass, roughness: 0.12, metalness: 0.85 }),
      fin: new THREE.MeshStandardMaterial({ color: palette.slab, roughness: 0.6 }),
      window: new THREE.MeshStandardMaterial({
        color: palette.window,
        emissive: palette.window,
        emissiveIntensity: palette.windowIntensity,
        roughness: 0.4,
      }),
    }),
    [palette]
  );

  const shadowMap = useMemo(() => shadowTexture(), []);

  // which window panes are lit, per floor and per face
  const lit = useMemo(
    () =>
      Array.from({ length: floors }, (_, i) =>
        [0, 1, 2, 3].map((f) => [0, 1, 2].map((w) => rand(i * 31 + f * 7 + w) < palette.litShare))
      ),
    [floors, palette]
  );

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mat).forEach((m) => m.dispose());
      shadowMap.dispose();
    },
    [geo, mat, shadowMap]
  );

  /** pick the lit window on a middle floor that faces the camera most squarely */
  const pickWindow = () => {
    const toCam = new THREE.Vector3();
    const n = new THREE.Vector3();
    const q = new THREE.Quaternion();
    let best = null;
    Object.entries(windows.current).forEach(([key, mesh]) => {
      if (!mesh) return;
      const floor = +key.split('-')[0];
      if (floor < floors * 0.45 || floor > floors * 0.72) return;
      const pos = mesh.getWorldPosition(new THREE.Vector3());
      n.set(0, 0, 1).applyQuaternion(mesh.getWorldQuaternion(q));
      const score = n.dot(toCam.copy(camera.position).sub(pos).normalize());
      if (!best || score > best.score) best = { score, pos, normal: n.clone() };
    });
    return best;
  };

  useFrame((state, dt) => {
    intro.current = Math.min(1, intro.current + Math.min(dt, 0.05) * speed);
    if (intro.current >= 1 && !built.current) {
      built.current = true;
      onBuilt?.();
    }
    const p = progress.current;
    const t = state.clock.elapsedTime;

    // fly-through: the camera dives into one lit window until its glow fills the screen
    if (fly && fly.current > 0) {
      if (!flight.current) {
        const target = pickWindow();
        if (target) flight.current = { ...target, from: camera.position.clone(), fromLook: look.current.clone() };
      }
      if (flight.current) {
        const k = easeInOutCubic(Math.min(1, fly.current));
        const f = flight.current;
        const end = f.pos.clone().addScaledVector(f.normal, 0.12);
        camera.position.lerpVectors(f.from, end, k);
        camera.lookAt(new THREE.Vector3().lerpVectors(f.fromLook, f.pos, Math.min(1, k * 1.6)));
        return;
      }
    }

    floorRefs.current.forEach((f, i) => {
      if (!f) return;
      const start = (i / floors) * 0.72;
      const k = easeOutCubic(clamp01((intro.current - start) / 0.28));
      f.position.y = i * FLOOR_H + (1 - k) * 2.4;
      f.scale.setScalar(0.001 + k * 0.999);
      // gentle twist that opens up as you scroll
      f.rotation.y = i * (0.028 + p * 0.02);
    });

    if (group.current) {
      group.current.rotation.y = -0.6 + t * 0.06 + p * 1.4;
    }

    // camera: slow drift + pointer parallax + rises as you scroll
    const camY = height * (0.42 + p * 0.38) + pointer.current.y * 0.6;
    const camZ = distance - p * 7;
    const camX = pointer.current.x * 1.4;
    camera.position.x += (camX - camera.position.x) * 0.05;
    camera.position.y += (camY - camera.position.y) * 0.05;
    camera.position.z += (camZ - camera.position.z) * 0.05;
    look.current.set(0, height * (0.46 + p * 0.2), 0);
    camera.lookAt(look.current);
  });

  const faces = [0, 1, 2, 3];
  return (
    <group ref={group}>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial map={shadowMap} transparent depthWrite={false} />
      </mesh>
      {Array.from({ length: floors }, (_, i) => (
        <group key={i} ref={(el) => (floorRefs.current[i] = el)}>
          <mesh geometry={geo.slab} material={mat.slab} position-y={0.035} />
          <mesh geometry={geo.glass} material={mat.glass} position-y={FLOOR_H / 2 + 0.035} />
          {faces.map((f) => (
            <group key={f} rotation-y={(f * Math.PI) / 2}>
              {[-0.72, 0, 0.72].map((x, w) =>
                lit[i][f][w] ? (
                  <mesh
                    key={w}
                    ref={(el) => (windows.current[`${i}-${f}-${w}`] = el)}
                    geometry={geo.window}
                    material={mat.window}
                    position={[x, FLOOR_H / 2 + 0.035, 1.08]}
                  />
                ) : null
              )}
              <mesh geometry={geo.fin} material={mat.fin} position={[1.2, FLOOR_H / 2 + 0.035, 1.2]} />
            </group>
          ))}
          {i === floors - 1 && <mesh geometry={geo.crown} material={mat.glass} position-y={FLOOR_H + 0.3} />}
        </group>
      ))}
    </group>
  );
}

/**
 * progress: a ref whose .current (0..1) is driven by ScrollTrigger.
 * variant: 'day' for cream sections, 'night' for dark sections.
 */
export default function TowerScene({ progress, variant = 'day', className = '', speed = 0.42, distance = 27, fly, onReady, onBuilt }) {
  const wrap = useRef();
  const pointer = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(true);
  const [floors] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 768 ? 20 : 28));
  // Phones have 2-3x pixel density: rendering every one of those pixels (plus MSAA) is what makes the
  // GPU fall behind while the page scrolls. 1.5x on a small screen looks the same and costs far less.
  const [small] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 899px), (pointer: coarse)').matches);
  const palette = PALETTES[variant];

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { threshold: 0 });
    if (wrap.current) io.observe(wrap.current);
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div ref={wrap} className={`tower-canvas ${className}`} aria-hidden="true">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={small ? [1, 1.5] : [1, 1.75]}
        camera={{ fov: 30, position: [0, 6, distance], near: 0.02, far: 200 }}
        gl={{ antialias: !small, alpha: true, powerPreference: 'high-performance' }}
        onCreated={() => onReady?.()}
      >
        <ambientLight intensity={palette.ambient} />
        <hemisphereLight args={['#ffffff', '#b9ab95', variant === 'day' ? 0.6 : 0.15]} />
        <directionalLight position={[8, 16, 10]} intensity={variant === 'day' ? 2.2 : 0.9} color={palette.key} />
        <directionalLight position={[-10, 6, -8]} intensity={variant === 'day' ? 0.8 : 1.4} color={palette.rim} />
        <Tower floors={floors} palette={palette} progress={progress} pointer={pointer} speed={speed} distance={distance} fly={fly} onBuilt={onBuilt} />
      </Canvas>
    </div>
  );
}
