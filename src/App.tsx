import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import Scene from './components/3d/Scene';
import HUD from './components/ui/HUD';
import BackgroundStars from './components/3d/BackgroundStars';
import { playWinSound, playLoseSound } from './utils/audio';

export default function App() {
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds to win!
  
  // New state to handle multiple endings: 'playing', 'won', or 'lost'
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    if (gameStatus === 'won') {
      playWinSound();
    } else if (gameStatus === 'lost') {
      playLoseSound();
    }
  }, [gameStatus])

  // Timer Logic
  useEffect(() => {
    if (gameStatus !== 'playing') return; // Stop timer if game is over
    
    if (timeLeft <= 0) {
      setGameStatus('lost');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    // Cleanup interval on unmount
    return () => clearInterval(timer);
  }, [timeLeft, gameStatus]);

  const handleRestart = () => {
    setScore(0);
    setMoves(0);
    setTimeLeft(60);
    setGameStatus('playing');
    setGameKey((prev) => prev + 1);
  };

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#050505', position: 'relative' }}>
      
      <HUD 
        score={score} 
        moves={moves} 
        timeLeft={timeLeft}
        gameStatus={gameStatus} 
        onRestart={handleRestart} 
      />

      <Canvas camera={{ position: [0, 0, 16] }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        
        {/* Render our new 3D Starfield! */}
        <BackgroundStars />
        
        <Scene 
          key={gameKey} 
          setScore={setScore} 
          setMoves={setMoves} 
          setGameStatus={setGameStatus} 
          gameStatus={gameStatus} // <-- ¡Esta línea es crucial para que el clic funcione!
        />
      </Canvas>
    </div>
  );
}