// @refresh reset
import { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playHoverSound } from '../../utils/audio';

// --- NUEVO: Sub-componente para generar las formas 3D ---
function HologramShape({ color }: { color: string }) {
  const shapeRef = useRef<THREE.Mesh>(null);

  // Hacemos que la forma gire constantemente sobre sí misma
  useFrame((state, delta) => {
    if (shapeRef.current) {
      shapeRef.current.rotation.x += delta * 1.2;
      shapeRef.current.rotation.y += delta * 1.5;
    }
  });

  // Asignamos una geometría 3D diferente para cada color secreto de nuestro juego
  let geometry;
  switch (color) {
    case '#ff4757': geometry = <torusKnotGeometry args={[0.4, 0.12, 64, 16]} />; break; // Nudo Rojo
    case '#2ed573': geometry = <octahedronGeometry args={[0.6, 0]} />; break;           // Diamante Verde
    case '#1e90ff': geometry = <icosahedronGeometry args={[0.6]} />; break;             // Icosaedro Azul
    case '#ffa502': geometry = <torusGeometry args={[0.4, 0.15, 16, 32]} />; break;     // Anillo Naranja
    case '#ff6b81': geometry = <dodecahedronGeometry args={[0.5]} />; break;            // Dodecaedro Rosa
    case '#a4b0be': geometry = <tetrahedronGeometry args={[0.6]} />; break;             // Pirámide Gris
    case '#7bed9f': geometry = <sphereGeometry args={[0.5, 32, 32]} />; break;          // Esfera Verde Claro
    case '#5352ed': geometry = <cylinderGeometry args={[0.4, 0.4, 0.8, 32]} />; break;  // Cilindro Morado
    default:        geometry = <boxGeometry args={[0.8, 0.8, 0.8]} />; break;
  }

  return (
    // Colocamos la forma flotando un poco separada de la carta (Z = 0.4)
    <mesh ref={shapeRef} position={[0, 0, 0.4]}>
      {geometry}
      {/* Un material que brilla como un holograma de neón */}
      <meshStandardMaterial 
        color={color} 
        emissive={color} 
        emissiveIntensity={1.5} 
        roughness={0.2} 
        metalness={0.8} 
        toneMapped={false}
      />
    </mesh>
  );
}

// --- Componente Principal de la Carta ---
interface MemoryCardProps {
  position: [number, number, number];
  backColor: string;
  isFlipped: boolean;
  disabled: boolean;
  onClick: () => void;
}

export default function MemoryCard({ position, backColor, isFlipped, disabled, onClick }: MemoryCardProps) {
  const rotationGroupRef = useRef<THREE.Group>(null);
  const floatGroupRef = useRef<THREE.Group>(null);
  const [isHovered, setIsHovered] = useState(false);
  const randomOffset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state, delta) => {
    if (rotationGroupRef.current) {
      const targetRotation = isFlipped ? Math.PI : 0;
      rotationGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rotationGroupRef.current.rotation.y,
        targetRotation,
        delta * 8
      );
    }

    if (floatGroupRef.current) {
      floatGroupRef.current.position.y = Math.sin((state.clock.elapsedTime * 2) + randomOffset) * 0.15;
      const targetScale = isHovered && !isFlipped && !disabled ? 1.08 : 1.0;
      floatGroupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale), 
        delta * 10
      );
    }
  });

  return (
    <group
      position={position}
      onClick={(e) => { 
        e.stopPropagation(); 
        if (disabled) return; 
        
        // 1. Tell the Scene to flip the card FIRST
        onClick(); 
        
        // 2. Safely try to play the sound
        try { playFlipSound(); } catch (err) { console.warn("Sound blocked"); }
      }}
      onPointerOver={(e) => { 
        e.stopPropagation(); 
        if (!disabled && !isFlipped) {
          setIsHovered(true); 
          document.body.style.cursor = 'pointer'; 
          // Safely try to play the hover sound
          try { playHoverSound(); } catch (err) {}
        }
      }}
      onPointerOut={(e) => { 
        e.stopPropagation(); 
        setIsHovered(false); 
        document.body.style.cursor = 'auto'; 
      }}
    >
      <group ref={floatGroupRef}>
        <group ref={rotationGroupRef}>
          
          {/* CARA FRONTAL */}
          <mesh position={[0, 0, 0.1]}>
            <boxGeometry args={[2, 3, 0.1]} />
            {/* Cambiamos a meshStandardMaterial */}
            <meshStandardMaterial color="#151515" metalness={0.5} roughness={0.2} />
            
            <mesh position={[0, 0, 0.051]}>
              <planeGeometry args={[1.7, 2.7]} />
              <meshBasicMaterial color={isHovered && !isFlipped && !disabled ? "#2ed573" : "#00bcd4"} wireframe transparent opacity={0.5} />
            </mesh>
          </mesh>
          
          {/* CARA TRASERA */}
          <mesh position={[0, 0, -0.1]} rotation={[0, Math.PI, 0]}>
            <boxGeometry args={[2, 3, 0.1]} />
            {/* Cambiamos a meshStandardMaterial */}
            <meshStandardMaterial color="#151515" metalness={0.5} roughness={0.2} />
            
            <HologramShape color={backColor} />
          </mesh>

        </group>
      </group>
    </group>
  );
}