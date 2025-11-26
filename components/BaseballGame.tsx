
import React, { useState, useEffect } from 'react';
import { GameState } from '../types';

interface BaseballGameProps {
  target: string;
  options: string[];
  gameState: GameState;
  onAnswer: (option: string) => void;
  correctOption: string | null;
  onScore?: () => void; // Callback to trigger fireworks/score in App
}

export const BaseballGame: React.FC<BaseballGameProps> = ({ target, options, gameState, onAnswer, correctOption, onScore }) => {
  // [1st Base, 2nd Base, 3rd Base] - true if occupied
  const [runners, setRunners] = useState<boolean[]>([false, false, false]);
  const [isSwinging, setIsSwinging] = useState(false);

  useEffect(() => {
    if (gameState === GameState.CORRECT) {
      // Delay swing to synchronize with the ball "Pitching" animation.
      // The ball takes ~40% of 2s (0.8s) to reach the plate.
      // The swing takes 0.5s total, impact is around 60% (0.3s).
      // So we start swinging at 0.8s - 0.3s = 0.5s after click.
      const timer = setTimeout(() => {
          setIsSwinging(true);
      }, 600);
      
      // Advance runners logic
      setRunners(prev => {
        const [r1, r2, r3] = prev;
        
        // If there was a runner on 3rd, they score!
        if (r3) {
            if (onScore) onScore();
        }

        // Everyone moves up one base. Batter goes to 1st.
        // New 1st = true (Batter)
        // New 2nd = old 1st
        // New 3rd = old 2nd
        return [true, r1, r2];
      });
      
      return () => clearTimeout(timer);

    } else if (gameState === GameState.IDLE) {
      setIsSwinging(false);
    } else if (gameState === GameState.WRONG) {
      // Optional: Reset runners on wrong answer? 
      // For 4yo kids, let's be nice and keep them.
    }
  }, [gameState, onScore]);

  return (
    <div className="relative w-full h-full flex flex-col items-center overflow-hidden">
      {/* Field Background */}
      <div className="absolute inset-0 bg-green-600 overflow-hidden z-0">
        {/* Grass Stripes */}
        <div className="w-full h-full opacity-20 bg-[repeating-linear-gradient(0deg,transparent,transparent_50px,#000_50px,#000_100px)]"></div>
        
        {/* Dirt Infield - Adjusted Diamond Shape - Moved DOWN further to clear top area */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-[28%] w-[140vw] h-[140vw] bg-amber-700 rounded-[40px] rotate-45 border-4 border-white/20 shadow-inner"></div>
        
        {/* Bases - Lowered significantly to separate from top Options area */}
        {/* 2nd Base - Top of diamond (Moved down from 55% to 48%) */}
        <div className="absolute bottom-[48%] left-1/2 -translate-x-1/2 w-16 h-16 bg-white rotate-45 shadow-lg border-2 border-gray-200 z-10 flex items-center justify-center">
            {runners[1] && <RunnerIcon />}
        </div>
        
        {/* 3rd Base - Left (Moved down from 35% to 28%) */}
        <div className="absolute bottom-[28%] left-[10%] md:left-[25%] w-16 h-16 bg-white rotate-45 shadow-lg border-2 border-gray-200 z-10 flex items-center justify-center">
            {runners[2] && <RunnerIcon />}
        </div>
        
        {/* 1st Base - Right (Moved down from 35% to 28%) */}
        <div className="absolute bottom-[28%] right-[10%] md:right-[25%] w-16 h-16 bg-white rotate-45 shadow-lg border-2 border-gray-200 z-10 flex items-center justify-center">
            {runners[0] && <RunnerIcon />}
        </div>

        {/* Home Plate Area (Moved down from 20% to 14%) */}
        <div className="absolute bottom-[14%] left-1/2 -translate-x-1/2 w-20 h-20 bg-white clip-path-home-plate z-10 opacity-50"></div>
      </div>

      {/* Scoreboard / Question Board - Moved UP (mt-1) */}
      <div className="relative z-30 mt-1 bg-slate-800 text-white p-4 md:p-6 rounded-3xl border-4 border-slate-600 shadow-2xl max-w-md w-[90%] text-center">
        <p className="text-xl text-slate-400 mb-1 md:mb-2 font-bold">打擊者請注意</p>
        <div className="text-5xl md:text-6xl font-black text-yellow-400 drop-shadow-md">
          {target}
        </div>
      </div>

      {/* Pitcher Area (Options) - Moved UP (pt-2) and justify-start */}
      <div className="relative z-20 flex-1 w-full flex flex-col justify-start items-center pt-2">
        <div className="grid grid-cols-3 gap-4 md:gap-12 w-full max-w-4xl px-4">
          {options.map((opt, idx) => {
            const isCorrect = opt === correctOption;
            const isSelectedAndCorrect = gameState === GameState.CORRECT && isCorrect;
            
            // Determine Horizontal Offset for Pitching animation
            // The batter is at center. Left balls need to move right (+), Right balls move left (-).
            const col = idx % 3;
            let tx = '0px';
            if (col === 0) tx = '25vw';  // Left Col
            if (col === 2) tx = '-25vw'; // Right Col
            
            const style = isSelectedAndCorrect 
               ? { '--tx': tx } as React.CSSProperties 
               : {};

            return (
              <button
                key={`${opt}-${idx}`}
                onClick={() => onAnswer(opt)}
                disabled={gameState !== GameState.IDLE}
                style={style}
                className={`
                  group relative flex flex-col items-center justify-center
                  transition-all duration-300
                  ${gameState === GameState.IDLE ? 'hover:-translate-y-2 hover:scale-105' : ''}
                  ${isSelectedAndCorrect ? 'animate-homerun z-50' : ''}
                `}
              >
                {/* Baseball Graphic */}
                <div className="w-24 h-24 md:w-28 md:h-28 bg-white rounded-full border-4 border-gray-300 shadow-[0_10px_20px_rgba(0,0,0,0.3)] flex items-center justify-center relative overflow-hidden">
                  {/* Stitches */}
                  <div className="absolute inset-0 border-2 border-dashed border-red-500 rounded-full scale-150 opacity-30"></div>
                  <div className="absolute inset-0 border-2 border-dashed border-red-500 rounded-full scale-125 opacity-30 rotate-90"></div>
                  
                  <span className="relative z-10 text-4xl md:text-6xl font-black text-slate-800 drop-shadow-sm">
                    {opt}
                  </span>
                </div>
                
                {/* Bat shadow/stand */}
                <div className={`mt-2 w-16 h-4 bg-black/20 rounded-full blur-md group-hover:scale-75 transition-transform ${isSelectedAndCorrect ? 'opacity-0' : 'opacity-100'}`}></div>
              </button>
            );
          })}
        </div>
      </div>

      {/* The Batter (Player Character) - Moved down slightly to match Home Plate */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-30 translate-y-14">
         <div className="relative w-32 h-40 flex flex-col items-center">
             {/* Helmet */}
             <div className="w-16 h-14 bg-blue-800 rounded-t-2xl rounded-b-lg border-2 border-white z-20 relative">
                 <div className="absolute top-4 right-2 w-4 h-4 bg-white/30 rounded-full"></div> {/* Shine */}
                 <div className="absolute bottom-0 left-0 w-6 h-2 bg-gray-900"></div> {/* Visor */}
             </div>
             
             {/* Head/Face */}
             <div className="w-14 h-14 bg-amber-200 rounded-full -mt-4 z-10 border-2 border-black"></div>
             
             {/* Body (Jersey) */}
             <div className="w-20 h-24 bg-gray-100 rounded-xl -mt-2 border-2 border-gray-300 z-10 flex flex-col items-center pt-2">
                 <div className="text-blue-800 font-black text-3xl">11</div>
                 <div className="w-full border-t border-gray-300 mt-8"></div> {/* Belt line */}
                 <div className="w-4 h-6 bg-gray-800 mt-0"></div> {/* Belt buckle */}
             </div>
             
             {/* Arms & Bat */}
             <div className={`absolute top-12 -right-4 origin-bottom-left ${isSwinging ? 'animate-swing' : ''} z-30`}>
                 {/* Arms */}
                 <div className="absolute top-6 left-0 w-12 h-4 bg-amber-200 border border-black rounded-full rotate-45"></div>
                 <div className="absolute top-6 left-2 w-12 h-4 bg-amber-200 border border-black rounded-full rotate-12"></div>
                 
                 {/* Bat */}
                 <div className="w-4 h-32 bg-yellow-700 rounded-full border border-black origin-bottom transform -rotate-12 -translate-y-16 translate-x-8 shadow-lg">
                    <div className="absolute bottom-4 w-full h-2 bg-black/30"></div> {/* Grip */}
                 </div>
             </div>
         </div>
      </div>
    </div>
  );
};

// Small component for the runner on base
const RunnerIcon = () => (
  <div className="w-10 h-12 -rotate-45 flex flex-col items-center animate-bounce">
      <div className="w-6 h-6 bg-blue-800 rounded-full border border-white"></div>
      <div className="w-8 h-6 bg-gray-100 rounded border border-gray-400 flex justify-center items-center -mt-1">
          <span className="text-[10px] font-bold text-blue-800">11</span>
      </div>
  </div>
);
