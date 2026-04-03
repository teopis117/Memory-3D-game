// src/components/3d/BackgroundStars.tsx
import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function BackgroundStars() {
  const pointsRef = useRef<THREE.Points>(null);

  // Generate 1500 random coordinates for our stars ONCE
  const [positions] = useState(() => {
    const pos = new Float32Array(1500 * 3); // 3 coordinates (x, y, z) per star
    for (let i = 0; i < 1500 * 3; i++) {
      // Spread them out over a wide area (from -30 to +30)
      pos[i] = (Math.random() - 0.5) * 60; 
    }
    return pos;
  });

  // Slowly rotate the entire universe every frame
  useFrame((state, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.x -= delta * 0.02;
      pointsRef.current.rotation.y -= delta * 0.03;
    }
  });

  return (
    // We push the stars deep into the background (Z: -10)
    <points ref={pointsRef} position={[0, 0, -10]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      {/* Make them tiny, white, and slightly glowing */}
      <pointsMaterial size={0.1} color="#00bcd4" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}