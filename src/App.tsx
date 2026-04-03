// src/App.tsx
import { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import Scene from './components/3d/Scene';
import HUD from './components/ui/HUD';
import BackgroundStars from './components/3d/BackgroundStars';
import { playWinSound, playLoseSound } from './utils/audio';

export default function App() {
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  
  // NEW: Level Management
  const [currentLevel, setCurrentLevel] = useState<1 | 2>(1);
  const [timeLeft, setTimeLeft] = useState(60); 
  
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [gameKey, setGameKey] = useState(0);

  useEffect(() => {
    if (gameStatus === 'won') {
      playWinSound();
    } else if (gameStatus === 'lost') {
      playLoseSound();
    }
  }, [gameStatus])

  useEffect(() => {
    if (gameStatus !== 'playing') return; 
    
    if (timeLeft <= 0) {
      setGameStatus('lost');
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, gameStatus]);

  const handleRestart = () => {
    setScore(0);
    setMoves(0);
    // Adjust time based on level
    setTimeLeft(currentLevel === 1 ? 60 : 90); 
    setGameStatus('playing');
    setGameKey((prev) => prev + 1);
  };

  // NEW: Function to progress to the next level
  const handleNextLevel = () => {
    if (currentLevel === 1) {
      setCurrentLevel(2);
      setMoves(0);
      setTimeLeft(90); // Give more time for the larger level
      setGameStatus('playing');
      setGameKey((prev) => prev + 1);
    } else {
       // If they beat level 2, maybe they just restart level 1 for now, or you add a "You Beat The Game!" screen.
       setCurrentLevel(1);
       handleRestart();
    }
  };

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#050505', position: 'relative' }}>
      
      <HUD 
        score={score} 
        moves={moves} 
        timeLeft={timeLeft}
        gameStatus={gameStatus} 
        onRestart={handleRestart} 
        onNextLevel={handleNextLevel} // Pass the new function
        currentLevel={currentLevel}
      />

      <Canvas camera={{ position: [0, 0, currentLevel === 1 ? 16 : 22] }}> {/* Pull camera back further for level 2 */}
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 5, 5]} intensity={1} />
        
        <BackgroundStars />
        
        <Scene 
          key={gameKey} 
          setScore={setScore} 
          setMoves={setMoves} 
          setGameStatus={setGameStatus} 
          gameStatus={gameStatus} 
          level={currentLevel} // Pass the level to the Scene
        />
      </Canvas>
    </div>
  );
}