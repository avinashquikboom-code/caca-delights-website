'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, ContactShadows } from '@react-three/drei';

function CookieMesh() {
  const groupRef = useRef();

  const chips = useMemo(() => {
    const coords = [];
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.4;
      const radius = i < 6 ? 0.45 : i < 11 ? 0.95 : 1.32;
      coords.push({
        pos: [
          Math.cos(angle) * radius,
          0.18 + (i % 2) * 0.04,
          Math.sin(angle) * radius,
        ],
        scale: 0.12 + (i % 3) * 0.035,
        rot: [i * 0.5, i * 0.9, i * 0.2],
      });
    }
    return coords;
  }, []);

  const saltFlakes = useMemo(() => {
    return [
      [-0.5, 0.24, 0.2],
      [0.35, 0.25, -0.4],
      [0.7, 0.22, 0.55],
      [-0.85, 0.21, -0.45],
      [0.1, 0.24, 0.85],
    ];
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.35;
    groupRef.current.rotation.x = 0.45 + Math.sin(state.clock.elapsedTime * 0.6) * 0.08;
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef} scale={1.15}>
        {/* Golden baked cookie dough body */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.65, 1.72, 0.42, 48]} />
          <meshStandardMaterial color="#B97B42" roughness={0.82} metalness={0.05} />
        </mesh>
        {/* Slight toasted golden rim */}
        <mesh position={[0, 0.02, 0]}>
          <torusGeometry args={[1.56, 0.14, 16, 48]} />
          <meshStandardMaterial color="#9E6230" roughness={0.88} metalness={0.02} />
        </mesh>
        {/* 70% Dark Belgian chocolate chunks */}
        {chips.map((c, idx) => (
          <mesh key={idx} position={c.pos} rotation={c.rot} castShadow>
            <dodecahedronGeometry args={[c.scale, 0]} />
            <meshStandardMaterial color="#2D1508" roughness={0.32} metalness={0.18} />
          </mesh>
        ))}
        {/* Flaky Maldon sea salt / gold dust highlights */}
        {saltFlakes.map((pos, idx) => (
          <mesh key={`s-${idx}`} position={pos} rotation={[0.2, idx, 0.3]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshStandardMaterial color="#F8EBDD" roughness={0.25} metalness={0.4} />
          </mesh>
        ))}
        {/* Orbiting golden ring accent */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.18, 0.02, 12, 96]} />
          <meshStandardMaterial color="#D9A441" roughness={0.2} metalness={0.9} />
        </mesh>
      </group>
    </Float>
  );
}

export default function Cookie3DScene() {
  return (
    <div className="h-[340px] sm:h-[420px] lg:h-[480px] w-full" aria-label="Interactive 3D artisanal cookie">
      <Canvas camera={{ position: [0, 2.2, 5.2], fov: 38 }} shadows dpr={[1, 2]}>
        <ambientLight intensity={0.55} color="#F8EBDD" />
        <directionalLight position={[4, 6, 4]} intensity={1.8} color="#FFE8C2" castShadow />
        <pointLight position={[-4, 2, -2]} intensity={1.1} color="#D9A441" />
        <CookieMesh />
        <ContactShadows position={[0, -1.35, 0]} opacity={0.45} scale={8} blur={2.4} far={4} color="#1A0A03" />
        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}
