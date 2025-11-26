import React, { useState, useEffect } from 'react';
import { GameState } from '../types';

interface SoccerGameProps {
  target: string;
  options: string[];
  gameState: GameState;
  onAnswer: (option: string) => void;
  correctOption: string | null;
}

export const SoccerGame: React.FC<SoccerGameProps> = ({ target, options, gameState, onAnswer, correctOption }) => {
  // 0 = Left, 1 = Center, 2 = Right. Default to center (1)
  const [playerPosIndex, setPlayerPosIndex] = useState(1);
  const [isKicking, setIsKicking] = useState(false);

  const handleOptionClick = (opt: string, index: number) => {
    if (gameState !== GameState.IDLE) return;
    
    setPlayerPosIndex(index);
    setIsKicking(true);
    
    // Trigger answer almost immediately for responsiveness, 
    // animations will handle the visual timing
    onAnswer(opt);
  };

  useEffect(() => {
    if (gameState === GameState.IDLE) {
      setIsKicking(false);
    }
  }, [gameState]);

  return (
    <div className="relative w-full h-full flex flex-col items-center overflow-hidden grass-pattern">
      
      {/* Goal Post Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[95%] h-[40%] z-0">
         {/* Net Pattern */}
         <div className="w-full h-full border-x-8 border-t-8 border-white bg-[linear-gradient(45deg,#ccc_1px,transparent_1px),linear-gradient(-45deg,#ccc_1px,transparent_1px)] bg-[length:20px_20px] opacity-60 shadow-inner"></div>
      </div>

      {/* Scoreboard / Question Board (Hanging from Goal) */}
      <div className="relative z-20 mt-12 bg-white text-gray-800 p-4 rounded-xl border-4 border-green-600 shadow-xl max-w-md w-[80%] text-center transform rotate-1">
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-4 h-12 bg-gray-300 -z-10"></div>
        <p className="text-lg text-green-700 font-bold mb-1">瞄準射門！</p>
        <div className="text-7xl font-black text-gray-900">
          {target}
        </div>
      </div>

      {/* Goalie Area (Visual only) */}
      <div className="absolute top-[35%] left-1/2 -translate-x-1/2 z-10 pointer-events-none">
         <div className="w-32 h-32 bg-yellow-400 rounded-full flex items-center justify-center shadow-xl border-4 border-black relative">
             <div className="w-20 h-8 bg-black rounded-full absolute top-10 opacity-10"></div> {/* Glasses/Eyes */}
             <div className="text-4xl font-bold animate-bounce">🥅</div> 
         </div>
      </div>

      {/* Player Character (Striker) */}
      {/* Position calculation: 3 columns (approx 16%, 50%, 84%) */}
      <div 
        className="absolute bottom-16 z-20 transition-all duration-300 ease-out will-change-transform"
        style={{ 
          left: playerPosIndex === 0 ? '16%' : playerPosIndex === 1 ? '50%' : '84%',
          transform: 'translateX(-50%)' // Center the character
        }}
      >
         <div className={`relative w-20 h-24 flex flex-col items-center ${isKicking ? '' : 'animate-bounce'} animation-duration-[2s]`}>
            {/* Head */}
            <div className="w-12 h-12 bg-amber-200 rounded-full border-2 border-black z-20"></div>
            {/* Body (Jersey) */}
            <div className="w-12 h-12 bg-red-600 rounded-lg -mt-2 border-2 border-black z-10 flex justify-center items-center text-white font-bold text-xl">
                11
            </div>
            {/* Legs */}
            <div className="flex w-10 justify-between -mt-1 relative">
               {/* Left Leg (Standing) */}
               <div className="w-3 h-8 bg-white border border-gray-300 rounded-full"></div>
               {/* Right Leg (Kicking) */}
               <div className={`w-3 h-8 bg-white border border-gray-300 rounded-full origin-top ${isKicking ? 'animate-kick' : ''}`}>
                   <div className="absolute bottom-0 w-4 h-2 bg-black rounded-sm"></div> {/* Shoe */}
               </div>
            </div>
         </div>
      </div>

      {/* Striker Area (Options) */}
      {/* Increased padding bottom to pb-40 to move balls up ~10% */}
      <div className="relative z-30 flex-1 w-full flex flex-col justify-end items-center pb-40">
        <div className="grid grid-cols-3 gap-2 md:gap-8 w-full max-w-4xl px-4">
          {options.map((opt, idx) => {
            const isCorrect = opt === correctOption;
            const isSelectedAndCorrect = gameState === GameState.CORRECT && isCorrect;
            
            // Determine trajectory animation
            let animationClass = '';
            if (isSelectedAndCorrect) {
                if (idx === 0) animationClass = 'animate-goal-left';
                else if (idx === 1) animationClass = 'animate-goal-center';
                else animationClass = 'animate-goal-right';
            }

            return (
              <button
                key={`${opt}-${idx}`}
                onClick={() => handleOptionClick(opt, idx)}
                disabled={gameState !== GameState.IDLE}
                className={`
                  group relative flex flex-col items-center justify-center
                  transition-all duration-300
                  ${gameState === GameState.IDLE ? 'hover:-translate-y-2 hover:rotate-12 cursor-pointer' : ''}
                  ${animationClass}
                  z-50 /* Ensure ball is above character visually */
                `}
              >
                {/* Soccer Ball Graphic */}
                <div className="w-24 h-24 md:w-32 md:h-32 bg-white rounded-full border-4 border-gray-800 shadow-[0_15px_25px_rgba(0,0,0,0.4)] flex items-center justify-center relative overflow-hidden bg-[radial-gradient(circle_at_30%_30%,#ffffff,#e5e7eb)]">
                  {/* Hexagons (Moved to edges to avoid text overlap) */}
                  <div className="absolute w-16 h-16 bg-black -top-8 -left-4 rotate-45 opacity-10"></div>
                  <div className="absolute w-16 h-16 bg-black -bottom-8 -right-4 rotate-12 opacity-10"></div>
                  <div className="absolute w-10 h-10 bg-black -top-2 -right-4 rotate-12 opacity-10"></div>
                  <div className="absolute w-12 h-12 bg-black -bottom-2 -left-6 rotate-12 opacity-10"></div>
                  
                  <span className="relative z-10 text-4xl md:text-6xl font-black text-gray-900 drop-shadow-sm">
                    {opt}
                  </span>
                </div>
                
                {/* Shadow (hides when flying) */}
                <div className={`mt-1 w-20 h-5 bg-black/30 rounded-full blur-md group-hover:scale-90 transition-transform ${isSelectedAndCorrect ? 'opacity-0' : 'opacity-100'}`}></div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};