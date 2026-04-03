import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticlesProps {
  position: [number, number, number];
  color: string;
}

export default function Particles({ position, color }: ParticlesProps) {
  // We generate the physics data for 20 particles only ONCE when the burst is created
  const particleData = useMemo(() => {
    const data = [];
    for (let i = 0; i < 20; i++) {
      // Random direction in 3D space
      const x = (Math.random() - 0.5) * 2;
      const y = (Math.random() - 0.5) * 2;
      const z = (Math.random() - 0.5) * 2;
      
      data.push({
        direction: new THREE.Vector3(x, y, z).normalize(), // Which way it flies
        speed: Math.random() * 0.15 + 0.05,                // How fast it flies
        scale: Math.random() * 0.4 + 0.1                   // How big it is
      });
    }
    return data;
  }, []);

  // We need an array of references to update all 20 tiny cubes every frame
  const meshesRef = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(() => {
    meshesRef.current.forEach((mesh, i) => {
      if (mesh && mesh.scale.x > 0) {
        // Move the particle outward
        mesh.position.add(particleData[i].direction.clone().multiplyScalar(particleData[i].speed));
        
        // Slow down the speed over time (friction)
        particleData[i].speed *= 0.95; 
        
        // Shrink the particle until it disappears
        mesh.scale.subScalar(0.015);
        if (mesh.scale.x < 0) mesh.scale.set(0, 0, 0); // Prevent negative scale errors
      }
    });
  });

  return (
    <group position={position}>
      {particleData.map((data, index) => (
        <mesh 
          key={index} 
          ref={(el) => (meshesRef.current[index] = el)}
          scale={[data.scale, data.scale, data.scale]}
        >
          <boxGeometry args={[1, 1, 1]} />
          {/* We use 'emissive' to make the particles glow in the dark! */}
          <meshStandardMaterial 
            color={color} 
            emissive={color} 
            emissiveIntensity={2} 
            toneMapped={false} 
          />
        </mesh>
      ))}
    </group>
  );
}