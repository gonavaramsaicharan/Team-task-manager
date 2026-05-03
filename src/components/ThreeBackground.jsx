import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ─── Flowing Silk Mesh ──────────────────────────────────────────────
 *  A large planar grid whose vertices are animated with overlapping
 *  sine waves — looks like aurora silk or rippling dark water.
 * ─────────────────────────────────────────────────────────────────── */
function SilkMesh() {
  const meshRef = useRef(null);
  const SEGMENTS = 80;
  const SIZE = 14;

  // Build geometry once
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS);
    return geo;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.4;
    const pos = meshRef.current.geometry.attributes.position;
    const count = pos.count;

    for (let i = 0; i < count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);

      // Layered sine waves — organic, silk-like
      const z =
        Math.sin(x * 0.5 + t * 0.9) * 0.22 +
        Math.sin(y * 0.4 + t * 0.7) * 0.28 +
        Math.sin((x + y) * 0.3 + t * 1.1) * 0.14 +
        Math.sin((x - y) * 0.25 + t * 0.6) * 0.10;

      pos.setZ(i, z);
    }
    pos.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      rotation={[-Math.PI / 2.8, 0, 0.2]}
      position={[0, -1.8, 0]}
    >
      <meshBasicMaterial
        color="#c9a84c"
        wireframe
        transparent
        opacity={0.10}
      />
    </mesh>
  );
}

/* ─── Floating Diamond (octahedron) ─────────────────────────────────
 *  Elegant, minimal — drifts slowly + rotates on two axes.
 * ─────────────────────────────────────────────────────────────────── */
function FloatingDiamond({
  position = [0, 0, 0],
  size = 0.55,
  speedX = 0.012,
  speedY = 0.018,
  floatAmp = 0.18,
  floatFreq = 0.38,
  floatOffset = 0,
  color = '#c9a84c',
  opacity = 0.18,
}) {
  const ref = useRef(null);
  const baseY = position[1];

  useFrame(({ clock }) => {
    ref.current.rotation.x += speedX;
    ref.current.rotation.y += speedY;
    ref.current.position.y =
      baseY + Math.sin(clock.elapsedTime * floatFreq + floatOffset) * floatAmp;
  });

  return (
    <mesh ref={ref} position={position}>
      <octahedronGeometry args={[size, 0]} />
      <meshBasicMaterial color={color} wireframe transparent opacity={opacity} />
    </mesh>
  );
}

/* ─── Thin constellation ring ────────────────────────────────────────
 *  A single large torus — ultra-thin, very slow rotation, very faint.
 * ─────────────────────────────────────────────────────────────────── */
function ConstellationRing({
  radius = 4,
  tilt = [0.5, 0.2, 0],
  speed = 0.015,
}) {
  const ref = useRef(null);
  useFrame(() => {
    ref.current.rotation.z += speed * 0.5;
    ref.current.rotation.x += speed * 0.3;
  });
  return (
    <mesh ref={ref} rotation={tilt}>
      <torusGeometry args={[radius, 0.008, 6, 140]} />
      <meshBasicMaterial color="#c9a84c" transparent opacity={0.18} />
    </mesh>
  );
}

/* ─── Sparse gold dust ───────────────────────────────────────────────
 *  Very sparse and small — just enough to add depth without noise.
 * ─────────────────────────────────────────────────────────────────── */
function GoldDust() {
  const ref = useRef(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(400 * 3);
    for (let i = 0; i < 400 * 3; i++) arr[i] = (Math.random() - 0.5) * 20;
    return arr;
  }, []);

  useFrame((_, delta) => {
    ref.current.rotation.y += delta * 0.006;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#e8c96d" size={0.018} sizeAttenuation transparent opacity={0.28} depthWrite={false} />
    </points>
  );
}

/* ─── Full scene ─────────────────────────────────────────────────────*/
function Scene() {
  return (
    <>
      {/* The centrepiece: silk mesh wave */}
      <SilkMesh />

      {/* Constellation halos — one front, one tilted away */}
      <ConstellationRing radius={4.2} tilt={[0.6, 0.1, 0.1]} speed={0.012} />
      <ConstellationRing radius={2.8} tilt={[-0.4, 0.8, 0.3]} speed={-0.009} />

      {/* Floating diamonds */}
      <FloatingDiamond position={[-3.2, 1.2, -1]} size={0.50} speedX={0.010} speedY={0.016} floatOffset={0}   color="#c9a84c" opacity={0.20} />
      <FloatingDiamond position={[ 3.0,-0.8, -2]} size={0.34} speedX={0.014} speedY={0.010} floatOffset={1.8} color="#8b5cf6" opacity={0.18} />
      <FloatingDiamond position={[ 0.5, 2.0, -1.5]} size={0.22} speedX={0.018} speedY={0.022} floatOffset={3.2} color="#c9a84c" opacity={0.14} />
      <FloatingDiamond position={[-1.5,-1.8, -2.5]} size={0.42} speedX={0.008} speedY={0.012} floatOffset={0.9} color="#60a5fa" opacity={0.12} />

      {/* Dust */}
      <GoldDust />
    </>
  );
}

/* ─── Export ─────────────────────────────────────────────────────────*/
export default function ThreeBackground() {
  return (
    <div className="fixed inset-0 z-[-1]" style={{ background: '#07070f' }}>

      {/* Aurora gradient overlays — warm gold top, cool amethyst bottom */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 70% 50% at 20% 10%, rgba(201,168,76,0.06) 0%, transparent 65%)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 60% 45% at 80% 85%, rgba(139,92,246,0.07) 0%, transparent 65%)',
      }} />
      {/* Subtle centre vignette to frame the content */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 80% 70% at 50% 50%, transparent 40%, rgba(7,7,15,0.55) 100%)',
      }} />
      {/* Very subtle horizontal shimmer band */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: '35%', height: '30%', pointerEvents: 'none',
        background: 'linear-gradient(to bottom, transparent 0%, rgba(201,168,76,0.025) 50%, transparent 100%)',
      }} />

      <Canvas camera={{ position: [0, 2.5, 7], fov: 50 }}>
        <Scene />
      </Canvas>
    </div>
  );
}


