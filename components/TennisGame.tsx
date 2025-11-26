import React, { useState, useEffect, useRef } from 'react';
import { GameState } from '../types';

interface TennisGameProps {
  target: string;
  options: string[];
  gameState: GameState;
  onAnswer: (option: string) => void;
  correctOption: string | null;
  onScoreUpdate?: (score: string) => void;
  onSetWon?: () => void;
}

export const TennisGame: React.FC<TennisGameProps> = ({ 
  target, 
  options, 
  gameState, 
  onAnswer, 
  correctOption,
  onScoreUpdate,
  onSetWon
}) => {
  // 0 = Left, 1 = Center, 2 = Right. Default to center (1)
  const [playerPosIndex, setPlayerPosIndex] = useState(1);
  const [isSwinging, setIsSwinging] = useState(false);
  
  // Tennis Score Index: 0='0', 1='15', 2='30', 3='40'
  const [scoreIndex, setScoreIndex] = useState(0);
  const SCORES = ['0', '15', '30', '40'];
  
  // Ref to ensure we only process the score once per correct answer
  const hasProcessedScoreRef = useRef(false);

  // Handle click: move player then trigger answer logic
  const handleOptionClick = (opt: string, index: number) => {
    if (gameState !== GameState.IDLE) return;
    
    setPlayerPosIndex(index);
    setIsSwinging(true);
    
    // Small delay to let the character "run" there before the ball flies
    // But for instant gratification, we play them almost simultaneously
    onAnswer(opt);
  };

  useEffect(() => {
    if (gameState === GameState.IDLE) {
      setIsSwinging(false);
      hasProcessedScoreRef.current = false; // Reset for next question
    } else if (gameState === GameState.CORRECT && !hasProcessedScoreRef.current) {
        hasProcessedScoreRef.current = true;
        
        // Process Score Logic
        // Check if current score is 40 (index 3)
        // Using setScoreIndex with callback to get latest value is safe, 
        // but we need to trigger callbacks based on that value.
        
        if (scoreIndex >= 3) {
            // Win Game (Match Point won)
            setScoreIndex(0);
            if (onSetWon) onSetWon();
            if (onScoreUpdate) onScoreUpdate('0');
        } else {
            // Point scored
            const nextIndex = scoreIndex + 1;
            setScoreIndex(nextIndex);
            if (onScoreUpdate) onScoreUpdate(SCORES[nextIndex]);
        }
    }
  }, [gameState, scoreIndex, onScoreUpdate, onSetWon]); 

  return (
    <div className="relative w-full h-full flex flex-col items-center overflow-hidden hard-court-pattern">
      
      {/* Court Perspective Lines (Opponent Side) */}
      <div className="absolute top-0 inset-x-0 h-[45%] bg-blue-800/30 z-0 flex justify-center">
         {/* Center Line - Straightened (Removed skew) */}
         <div className="h-full w-2 bg-white/30 origin-bottom"></div>
         
         {/* Side Lines / Court Border Effect (Trapezoid feel via borders) */}
         {/* To make it look like perspective, we can use a clip-path or simple borders */}
         <div className="absolute top-0 h-full w-[80%] border-x-[40px] border-blue-900/20"></div>
      </div>

      {/* The Net */}
      <div className="absolute top-[45%] w-full h-12 bg-gradient-to-b from-gray-100 to-gray-300 z-10 shadow-xl flex items-center overflow-hidden border-y-2 border-gray-400">
          <div className="w-full h-full bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,#444_4px,#444_5px),repeating-linear-gradient(-45deg,transparent,transparent_4px,#444_4px,#444_5px)] opacity-40"></div>
          <div className="absolute top-0 w-full h-2 bg-white"></div>
      </div>

      {/* Opponent / Target Board (Far side) */}
      <div className="absolute top-[15%] z-0 bg-green-800 text-white p-6 rounded-lg border-4 border-white shadow-lg scale-90">
        <p className="text-sm text-green-200 font-bold mb-1 text-center uppercase tracking-widest">Opponent</p>
        <div className="text-6xl font-black font-mono text-yellow-300 tracking-wider drop-shadow-md min-w-[100px] text-center">
          {target}
        </div>
      </div>

      {/* Player Side (Court Floor) */}
      <div className="absolute top-[45%] bottom-0 w-full z-0">
          {/* Center Line - Matches opponent side */}
          <div className="absolute left-1/2 -translate-x-1/2 h-full w-3 bg-white/40"></div>
          {/* Baseline */}
          <div className="absolute bottom-10 w-full h-4 bg-white/40"></div>
      </div>

      {/* Player Character (The Runner) */}
      {/* Position calculation: 3 columns. 
          Left (idx 0) ~= 16% 
          Center (idx 1) ~= 50%
          Right (idx 2) ~= 84% 
      */}
      <div 
        className="absolute bottom-16 z-20 transition-all duration-300 ease-out will-change-transform"
        style={{ 
          left: playerPosIndex === 0 ? '16%' : playerPosIndex === 1 ? '50%' : '84%',
          transform: 'translateX(-50%)' // Center the character on the point
        }}
      >
         <div className={`relative w-20 h-24 flex flex-col items-center ${isSwinging ? 'scale-110' : 'animate-bounce'} animation-duration-[2s]`}>
            {/* Head */}
            <div className="w-12 h-12 bg-yellow-200 rounded-full border-2 border-black z-20 relative">
                 {/* Headband */}
                 <div className="absolute top-2 w-full h-2 bg-red-500"></div>
            </div>
            {/* Body */}
            <div className="w-10 h-10 bg-white rounded-lg -mt-1 border-2 border-black z-10 flex justify-center items-center text-black font-bold text-xl">
              C
            </div>
            {/* Legs */}
            <div className="flex w-10 justify-between -mt-1">
               <div className="w-3 h-6 bg-black rounded-full"></div>
               <div className="w-3 h-6 bg-black rounded-full"></div>
            </div>
            
            {/* Racket Arm & Racket */}
            <div className={`absolute top-8 -right-6 origin-left ${isSwinging ? 'animate-racket' : ''}`}>
               {/* Arm */}
               <div className="w-8 h-3 bg-yellow-200 border border-black absolute top-2 left-0 rotate-12"></div>
               {/* Racket Handle */}
               <div className="w-8 h-2 bg-gray-800 absolute top-2 left-6 rotate-12"></div>
               {/* Racket Head */}
               <div className="w-12 h-14 border-4 border-red-600 rounded-full bg-white/50 absolute -top-4 left-10 rotate-12">
                  <div className="w-full h-full border border-gray-300 rotate-45"></div>
                  <div className="w-full h-full border border-gray-300 -rotate-45 absolute top-0"></div>
               </div>
            </div>
         </div>
      </div>

      {/* Ball Options (Hit Zones) */}
      {/* Increased bottom padding to pb-40 to move balls up ~10% */}
      <div className="relative z-30 flex-1 w-full flex flex-col justify-end items-center pb-40">
        <div className="grid grid-cols-3 gap-4 md:gap-12 w-full max-w-4xl px-4">
          {options.map((opt, idx) => {
            const isCorrect = opt === correctOption;
            const isSelectedAndCorrect = gameState === GameState.CORRECT && isCorrect;
            
            // Determine animation class based on column index
            let animationClass = '';
            if (isSelectedAndCorrect) {
                if (idx === 0) animationClass = 'animate-smash-left';
                else if (idx === 1) animationClass = 'animate-smash-center';
                else animationClass = 'animate-smash-right';
            }

            return (
              <button
                key={`${opt}-${idx}`}
                onClick={() => handleOptionClick(opt, idx)}
                disabled={gameState !== GameState.IDLE}
                className={`
                  group relative flex flex-col items-center justify-center
                  transition-all duration-200
                  ${gameState === GameState.IDLE ? 'hover:-translate-y-2 cursor-pointer' : ''}
                  ${animationClass}
                  z-50 /* Ensure ball is above character initially */
                `}
              >
                {/* Tennis Ball Graphic */}
                <div className="w-20 h-20 md:w-28 md:h-28 bg-[#ccff00] rounded-full border-2 border-green-600 shadow-[0_8px_15px_rgba(0,0,0,0.3)] flex items-center justify-center relative overflow-hidden">
                   {/* Fuzzy Texture */}
                   <div className="absolute inset-0 bg-[radial-gradient(transparent_40%,#aacc00)]"></div>
                   {/* Curves */}
                   <div className="absolute w-[110%] h-[110%] border-[6px] border-white rounded-full -top-[60%] -left-[40%] opacity-80"></div>
                   <div className="absolute w-[110%] h-[110%] border-[6px] border-white rounded-full -bottom-[60%] -right-[40%] opacity-80"></div>

                  <span className="relative z-10 text-4xl md:text-5xl font-black text-slate-800 drop-shadow-sm font-sans">
                    {opt}
                  </span>
                </div>
                
                {/* Ball Shadow */}
                <div className={`mt-1 w-14 h-3 bg-black/30 rounded-full blur-md group-hover:scale-75 transition-transform ${isSelectedAndCorrect ? 'opacity-0' : 'opacity-100'}`}></div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};