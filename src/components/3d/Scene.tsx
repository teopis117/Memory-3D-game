// src/components/3d/Scene.tsx
import { useMemo, useState } from 'react';
import MemoryCard from './MemoryCard';
import Particles from './Particles';
import { playMatchSound, playErrorSound } from '../../utils/audio';

// Level 1: 16 cards (8 pairs)
const level1Colors = [
  '#ff4757', '#ff4757', '#2ed573', '#2ed573', '#1e90ff', '#1e90ff', '#ffa502', '#ffa502',
  '#ff6b81', '#ff6b81', '#a4b0be', '#a4b0be', '#7bed9f', '#7bed9f', '#5352ed', '#5352ed'
];

// Level 2: 24 cards (12 pairs) - Added 4 new colors
const level2Colors = [
  ...level1Colors,
  '#ffeb3b', '#ffeb3b', // Yellow
  '#00bcd4', '#00bcd4', // Cyan
  '#9c27b0', '#9c27b0', // Purple
  '#e91e63', '#e91e63'  // Deep Pink
];

const shuffleArray = (array: string[]) => [...array].sort(() => Math.random() - 0.5);

const spacingX = 2.5;
const spacingY = 3.5;

export default function Scene({ setScore, setMoves, setGameStatus, gameStatus = 'playing', level = 1 }: any) {
  // Determine which colors to use based on the level
  const activeColors = level === 1 ? level1Colors : level2Colors;
  const numColumns = level === 1 ? 4 : 6; // Level 1 is 4x4, Level 2 is 6x4

  const shuffledColors = useMemo(() => shuffleArray(activeColors), [activeColors]);
  
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [matchedCards, setMatchedCards] = useState<number[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; position: [number, number, number]; color: string }[]>([]);

  const getCardPosition = (index: number): [number, number, number] => {
    const column = index % numColumns; 
    const row = Math.floor(index / numColumns); 
    
    // Adjust centering based on number of columns
    const xOffset = (numColumns - 1) * spacingX / 2;
    const yOffset = ( (activeColors.length / numColumns) - 1 ) * spacingY / 2;

    const x = (column * spacingX) - xOffset;
    const y = (row * -spacingY) + yOffset;
    return [x, y, 0];
  };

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
        playMatchSound(); 
        
        const burstId = Date.now();
        const newBursts = [
          { id: burstId, position: getCardPosition(firstIndex), color: matchColor },
          { id: burstId + 1, position: getCardPosition(secondIndex), color: matchColor }
        ];
        
        setBursts((prev) => [...prev, ...newBursts]);

        setTimeout(() => {
          setBursts((prev) => prev.filter(b => b.id !== burstId && b.id !== burstId + 1));
        }, 1500);

        setMatchedCards((prev) => {
          const newMatched = [...prev, firstIndex, secondIndex];
          // Check against the active length!
         if (newMatched.length === activeColors.length) setTimeout(() => setGameStatus('won'), 500); 
          return newMatched;
        });

        setScore((prev: number) => prev + 100);
        setSelectedCards([]);
        setIsLocked(false);
      } else {
        playErrorSound(); 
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
      {shuffledColors.map((color, index) => {
        const isFlipped = selectedCards.includes(index) || matchedCards.includes(index);
        const isDisabled = isLocked || matchedCards.includes(index) || gameStatus !== 'playing';

        return (
          <MemoryCard 
            key={index} 
            position={getCardPosition(index)} 
            backColor={color}
            isFlipped={isFlipped} 
            disabled={isDisabled} 
            onClick={() => handleCardClick(index)}
          />
        );
      })}

      {bursts.map((burst) => (
        <Particles 
          key={burst.id} 
          position={[burst.position[0], burst.position[1], 0.5]} 
          color={burst.color} 
        />
      ))}
    </>
  );
}