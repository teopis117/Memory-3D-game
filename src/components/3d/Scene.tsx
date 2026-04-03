// @refresh reset
import { useMemo, useState } from 'react';
import MemoryCard from './MemoryCard';
import Particles from './Particles'; // Import our new effect!
import { playMatchSound, playErrorSound } from '../../utils/audio';
const colorPairs = [
  '#ff4757', '#ff4757', '#2ed573', '#2ed573', '#1e90ff', '#1e90ff', '#ffa502', '#ffa502',
  '#ff6b81', '#ff6b81', '#a4b0be', '#a4b0be', '#7bed9f', '#7bed9f', '#5352ed', '#5352ed'
];

const shuffleArray = (array: string[]) => [...array].sort(() => Math.random() - 0.5);

// Constants for our grid
const spacingX = 2.5;
const spacingY = 3.5;

// Helper function to calculate a card's exact 3D position based on its index
const getCardPosition = (index: number): [number, number, number] => {
  const column = index % 4; 
  const row = Math.floor(index / 4); 
  const x = (column * spacingX) - (spacingX * 1.5);
  const y = (row * -spacingY) + (spacingY * 1.5);
  return [x, y, 0];
};

export default function Scene({ setScore, setMoves, setGameStatus, gameStatus = 'playing' }: any) {
  const shuffledColors = useMemo(() => shuffleArray(colorPairs), []);
  
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchedCards, setMatchedCards] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  
  // NEW STATE: Keep track of active particle bursts
  const [bursts, setBursts] = useState<{ id: number; position: [number, number, number]; color: string }[]>([]);

  const handleCardClick = (index: number) => {
    if (gameStatus !== 'playing') return; 
    
    if (isLocked || matchedCards.includes(index) || selectedCards.includes(index)) return;
    const newSelected = [...selectedCards, index];
    setSelectedCards(newSelected);

    if (newSelected.length === 2) {
      setIsLocked(true);
      setMoves((prev: number) => prev + 1); 

      const [firstIndex, secondIndex] = newSelected;
      const matchColor = shuffledColors[firstIndex];

      if (matchColor === shuffledColors[secondIndex]) {
        // --- MATCH FOUND! ---
        playMatchSound(); // 2. Add match sound here!  // --- MATCH FOUND! ---
        
        // 1. Create two particle bursts at the positions of the two cards
        const burstId = Date.now();
        const newBursts = [
          { id: burstId, position: getCardPosition(firstIndex), color: matchColor },
          { id: burstId + 1, position: getCardPosition(secondIndex), color: matchColor }
        ];
        
        setBursts((prev) => [...prev, ...newBursts]);

        // 2. Remove the bursts from the state after 1.5 seconds so our game doesn't slow down
        setTimeout(() => {
          setBursts((prev) => prev.filter(b => b.id !== burstId && b.id !== burstId + 1));
        }, 1500);

        // 3. Normal game logic
        setMatchedCards((prev) => {
          const newMatched = [...prev, firstIndex, secondIndex];
         if (newMatched.length === colorPairs.length) setTimeout(() => setGameStatus('won'), 500); 
          return newMatched;
        });

        setScore((prev: number) => prev + 100);
        setSelectedCards([]);
        setIsLocked(false);
      } else {
        // --- NO MATCH ---
        playErrorSound(); // 3. Add error sound here!
        setScore((prev: number) => Math.max(0, prev - 10));
        setTimeout(() => {
          setSelectedCards([]);
          setIsLocked(false);
        }, 1000);
      }
    }
  };

  return (
    <>
      {/* 1. Render the Grid of Cards */}
      {shuffledColors.map((color, index) => {
        const isFlipped = selectedCards.includes(index) || matchedCards.includes(index);
        
        // NUEVO: La carta se desactiva si el tablero está bloqueado, 
        // si ya fue adivinada, o si el juego ya terminó.
        const isDisabled = isLocked || matchedCards.includes(index) || gameStatus !== 'playing';

        return (
          <MemoryCard 
            key={index} 
            position={getCardPosition(index)} 
            backColor={color}
            isFlipped={isFlipped} 
            disabled={isDisabled} // <-- Pasamos la propiedad aquí
            onClick={() => handleCardClick(index)}
          />
        );
      })}
    </>
  );
}