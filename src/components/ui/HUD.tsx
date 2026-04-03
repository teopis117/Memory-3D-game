// Update the Props interface
interface HUDProps {
  score: number;
  moves: number;
  timeLeft: number;
  gameStatus: 'playing' | 'won' | 'lost';
  currentLevel: number;
  onRestart: () => void;
  onNextLevel: () => void;
}

export default function HUD({ score, moves, timeLeft, gameStatus, currentLevel, onRestart, onNextLevel }: HUDProps) {
  // Calculate percentage for the timer bar width
 const timePercent = (timeLeft / (currentLevel === 1 ? 60 : 90)) * 100; // Adjust max time for percent
  const isTimeLow = timeLeft <= 15;
  const barColor = isTimeLow ? '#ff4757' : '#2ed573';

  return (
    <>
      {/* We inject a tiny bit of CSS for our pulsing animation */}
      <style>
        {`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 0.8; }
            50% { transform: scale(1.05); opacity: 1; }
            100% { transform: scale(1); opacity: 0.8; }
          }
        `}
      </style>

      {/* Top Left Stats Panel */}
      <div style={{ 
        position: 'absolute', top: 20, left: 20, zIndex: 10, color: 'white', 
        fontFamily: 'monospace', background: 'rgba(20, 20, 25, 0.6)', 
        padding: '20px', borderRadius: '12px', backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        minWidth: '200px'
      }}>
        <h2 style={{ margin: '0 0 5px 0', fontSize: '22px', color: '#00bcd4', letterSpacing: '2px' }}>
          NEXUS MEMORY
        </h2>
        <p style={{ margin: '0 0 15px 0', fontSize: '14px', color: '#aaa' }}>LEVEL {currentLevel}</p>
       {/* Timer Bar Container */}
        <div style={{ width: '100%', height: '8px', background: '#333', borderRadius: '4px', overflow: 'hidden', marginBottom: '15px' }}>
          {/* The actual shrinking bar */}
          <div style={{ 
            width: `${timePercent}%`, 
            height: '100%', 
            background: barColor, 
            transition: 'width 1s linear, background-color 0.5s ease' 
          }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px' }}>
          <span style={{ color: isTimeLow ? barColor : 'white', fontWeight: isTimeLow ? 'bold' : 'normal', animation: isTimeLow ? 'pulse 1s infinite' : 'none' }}>
            TIME: {timeLeft}s
          </span>
          <span>SCORE: <span style={{ color: '#00bcd4' }}>{score}</span></span>
        </div>
      </div>

      {/* Game Over Screen (Handles both Won and Lost) */}
      {gameStatus !== 'playing' && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(5px)',
          zIndex: 20, display: 'flex', flexDirection: 'column', 
          justifyContent: 'center', alignItems: 'center', color: 'white', fontFamily: 'monospace'
        }}>
          <h1 style={{ 
            fontSize: '64px', margin: '0 0 10px 0', textShadow: '0 0 20px currentColor',
            color: gameStatus === 'won' ? '#2ed573' : '#ff4757' 
          }}>
            {gameStatus === 'won' ? 'SYSTEM RESTORED' : 'SYSTEM FAILURE'}
          </h1>
          
          <p style={{ fontSize: '24px', marginBottom: '40px', color: '#aaa' }}>
            {gameStatus === 'won' 
              ? <>Level {currentLevel} Cleared! Score: <span style={{ color: '#00bcd4' }}>{score}</span></>
              : "Out of time! The connection was lost."
            }
          </p>

          <div style={{ display: 'flex', gap: '20px' }}>
            {/* If they won level 1, show Next Level button */}
            {gameStatus === 'won' && currentLevel === 1 && (
              <button 
                onClick={onNextLevel}
                style={{
                  padding: '15px 50px', fontSize: '20px', fontWeight: 'bold', cursor: 'pointer',
                  backgroundColor: '#00bcd4', color: '#000', 
                  border: '2px solid #00bcd4', borderRadius: '4px', textTransform: 'uppercase', 
                  letterSpacing: '3px', transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#00bcd4'; }}
                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#00bcd4'; e.currentTarget.style.color = '#000'; }}
              >
                Proceed to Level 2
              </button>
            )}
            
            {/* Always show a retry/restart button */}
            <button 
              onClick={onRestart}
              style={{
                padding: '15px 50px', fontSize: '20px', fontWeight: 'bold', cursor: 'pointer',
                backgroundColor: 'transparent', color: '#00bcd4', 
                border: '2px solid #00bcd4', borderRadius: '4px', textTransform: 'uppercase', 
                letterSpacing: '3px', transition: 'all 0.3s ease'
              }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#00bcd4'; e.currentTarget.style.color = '#000'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#00bcd4'; }}
            >
              {gameStatus === 'won' && currentLevel === 2 ? 'Play Again' : 'Retry Level'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}