
import React, { useState, useEffect } from 'react';
import { GameState } from '../types';

interface BasketballGameProps {
  targetLabel: string; // The text (emoji) shown on the hoop
  options: string[]; // The text on balls (English)
  gameState: GameState;
  onAnswer: (option: string) => void;
  correctOption: string | null;
}

export const BasketballGame: React.FC<BasketballGameProps> = ({ 
  targetLabel, 
  options, 
  gameState, 
  onAnswer, 
  correctOption 
}) => {
  // 0 = Left, 1 = Center, 2 = Right
  const [playerCol, setPlayerCol] = useState(1);
  const [isJumping, setIsJumping] = useState(false);
  
  const handleOptionClick = (opt: string, idx: number) => {
    if (gameState !== GameState.IDLE) return;
    
    // Determine column based on index (0,1,2) for Row 1, (3,4,5) for Row 2
    const col = idx % 3;
    setPlayerCol(col);
    setIsJumping(true);
    
    // Slight delay to allow character to move/jump visually
    onAnswer(opt);
  };

  useEffect(() => {
    if (gameState === GameState.IDLE) {
      setIsJumping(false);
    }
  }, [gameState]);

  return (
    <div className="relative w-full h-full flex flex-col items-center overflow-hidden wood-pattern bg-orange-100">
      
      {/* Court Markings (CSS Shapes) */}
      <div className="absolute inset-0 flex justify-center overflow-hidden pointer-events-none">
         {/* 3-Point Arc */}
         <div className="absolute top-[20%] w-[150vw] md:w-[80vw] h-[80vw] md:h-[60vw] rounded-full border-4 border-white/50"></div>
         
         {/* Key (Paint) */}
         <div className="absolute top-0 w-[160px] md:w-[220px] h-[45%] bg-orange-600/20 border-x-4 border-b-4 border-white/50"></div>
         
         {/* Free Throw Circle (Half) */}
         <div className="absolute top-[45%] w-[160px] md:w-[220px] h-[100px] rounded-b-full border-b-4 border-r-4 border-l-4 border-white/50 -translate-y-1/2"></div>
      </div>

      {/* Basketball Hoop */}
      <div className="relative z-0 mt-4 w-48 md:w-64 flex flex-col items-center">
         {/* Pole/Structure */}
         <div className="w-4 h-12 bg-gray-700 -mb-2"></div>
         
         {/* Backboard */}
         <div className="relative w-full bg-white border-4 border-gray-400 rounded-lg shadow-xl flex items-center justify-center aspect-[4/3] z-10">
            <div className="absolute w-[40%] h-[35%] border-4 border-red-600 bottom-4"></div>
            
            {/* Target Text (Emoji/Image) - Large size for visibility */}
            <div className="relative z-10 text-7xl md:text-8xl font-black text-gray-900 drop-shadow-md leading-none">
                {targetLabel}
            </div>
         </div>
         
         {/* Rim & Net */}
         <div className="relative flex justify-center -mt-2 w-full">
            {/* Back Rim (Behind the ball) */}
            <div className="absolute top-0 w-24 h-2 bg-orange-800 rounded-full z-10"></div>
            
            {/* The Net */}
            <div className="absolute top-1 w-20 h-16 border-x-2 border-b-2 border-white/60 rounded-b-xl bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,white_4px,white_5px),repeating-linear-gradient(-45deg,transparent,transparent_4px,white_4px,white_5px)] z-20"></div>

            {/* Front Rim */}
            <div className="w-24 h-2 bg-orange-600 rounded-full z-40 absolute top-0"></div>
         </div>
      </div>

      {/* Player Character */}
      {/* Moved DOWN to bottom-2 to ensure separation from balls */}
      <div 
        className="absolute bottom-2 z-20 transition-all duration-300 ease-out will-change-transform"
        style={{ 
            left: playerCol === 0 ? '20%' : playerCol === 1 ? '50%' : '80%',
            transform: 'translateX(-50%)'
        }}
      >
        <div className={`relative w-20 h-32 flex flex-col items-center ${isJumping ? 'animate-jump' : ''}`}>
             {/* Head */}
             <div className="w-12 h-12 bg-amber-300 rounded-full border-2 border-black z-20"></div>
             
             {/* Jersey */}
             <div className="w-14 h-16 bg-purple-700 rounded-t-xl rounded-b-md border-2 border-black z-10 -mt-2 flex flex-col items-center pt-2 text-yellow-400 font-black text-xl shadow-lg">
                11
             </div>

             {/* Shorts */}
             <div className="w-14 h-10 bg-yellow-400 rounded-b-xl border-2 border-black -mt-1 z-10"></div>

             {/* Legs */}
             <div className="flex w-12 justify-between -mt-1 relative z-0">
                 <div className="w-4 h-10 bg-amber-300 border-x border-black"></div>
                 <div className="w-4 h-10 bg-amber-300 border-x border-black"></div>
             </div>

             {/* Shoes */}
             <div className="flex w-16 justify-between -mt-1 absolute bottom-0">
                 <div className="w-7 h-5 bg-white border-2 border-black rounded-sm"></div>
                 <div className="w-7 h-5 bg-white border-2 border-black rounded-sm"></div>
             </div>

             {/* Arms (Raised for shot) */}
             <div className="absolute top-10 w-full flex justify-between z-30">
                 <div className={`w-3 h-12 bg-amber-300 border border-black rounded-full origin-bottom transform ${isJumping ? '-rotate-12 -translate-y-6' : 'rotate-12'} transition-all`}></div>
                 <div className={`w-3 h-12 bg-amber-300 border border-black rounded-full origin-bottom transform ${isJumping ? 'rotate-12 -translate-y-6' : '-rotate-12'} transition-all`}></div>
             </div>
        </div>
      </div>

      {/* Basketballs Area - 6 Positions */}
      {/* Push balls up using justify-end and large bottom padding to clear player */}
      <div className="relative flex-1 w-full flex flex-col justify-end items-center pb-44">
         <div className="grid grid-cols-3 gap-x-4 gap-y-8 w-full max-w-3xl px-6">
            {options.map((opt, idx) => {
               const isCorrect = opt === correctOption;
               const isSelectedAndCorrect = gameState === GameState.CORRECT && isCorrect;
               
               // Calculate trajectory based on column and row for responsiveness
               const col = idx % 3;
               const row = Math.floor(idx / 3); // 0 = Top Row, 1 = Bottom Row
               
               // Horizontal Translation (vw used for responsive width)
               let tx = '0px';
               if (col === 0) tx = '25vw';  // Left -> Center
               if (col === 2) tx = '-25vw'; // Right -> Center
               
               // Vertical Translation (vh used for responsive height)
               // Row 1 (bottom row) needs to travel further up than Row 0 (top row)
               let ty = '-60vh'; 
               if (row === 1) ty = '-75vh';

               const style = isSelectedAndCorrect 
                  ? { '--tx': tx, '--ty': ty } as React.CSSProperties 
                  : {};

               return (
                 <button
                    key={`${opt}-${idx}`}
                    onClick={() => handleOptionClick(opt, idx)}
                    disabled={gameState !== GameState.IDLE}
                    style={style}
                    className={`
                      relative flex flex-col items-center justify-center group
                      ${gameState === GameState.IDLE ? 'hover:-translate-y-2 transition-transform' : ''}
                      ${isSelectedAndCorrect ? 'animate-shoot z-[60]' : 'z-30'}
                    `}
                 >
                    {/* Basketball Graphic */}
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-orange-500 rounded-full border-2 border-orange-700 shadow-[0_6px_10px_rgba(0,0,0,0.3)] flex items-center justify-center relative overflow-hidden">
                        {/* Lines */}
                        <div className="absolute inset-0 border border-black/30 rounded-full"></div>
                        <div className="absolute w-[110%] h-full border-2 border-black/30 rounded-full top-0 left-0 rotate-90 scale-x-50"></div>
                        <div className="absolute w-full h-[110%] border-2 border-black/30 rounded-full top-0 left-0 scale-y-50"></div>
                        
                        {/* Text (English) */}
                        <span className="relative z-10 text-lg md:text-xl font-bold text-black drop-shadow-sm break-all px-1 leading-tight">
                           {opt}
                        </span>
                    </div>
                 </button>
               )
            })}
         </div>
      </div>
      
      {/* Floor Reflection Hint */}
      <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-orange-900/10 to-transparent pointer-events-none"></div>

    </div>
  );
};
