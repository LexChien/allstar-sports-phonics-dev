
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameMode, GameState, LeaderboardRecord } from './types';
import { ZHUYIN_SYMBOLS, ENGLISH_ALPHABET, POSITIVE_PHRASES, SIMPLE_WORDS, ZHUYIN_VOCAB } from './constants';
import { speakSymbol } from './services/geminiService';
import Button from './components/Button';
import { BaseballGame } from './components/BaseballGame';
import { SoccerGame } from './components/SoccerGame';
import { TennisGame } from './components/TennisGame';
import { BasketballGame } from './components/BasketballGame';
import { Fireworks } from './components/Fireworks';
import { Leaderboard } from './components/Leaderboard';

// Helper to shuffle array
const shuffle = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const App: React.FC = () => {
  const [mode, setMode] = useState<GameMode>(GameMode.MENU);
  const [score, setScore] = useState(0); // Global cumulative score
  const [tennisScore, setTennisScore] = useState('0'); // Specific score for Tennis (0, 15, 30, 40)
  const [streak, setStreak] = useState(0); // Current streak
  const [maxStreak, setMaxStreak] = useState(0); // Highest streak in current session
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [currentSymbol, setCurrentSymbol] = useState<string>(''); // The logical correct answer (e.g., 'Apple', 'ㄇ')
  const [targetLabel, setTargetLabel] = useState<string>(''); // What is shown on the board (e.g., '蘋果', '🐜')
  const [currentWordForTTS, setCurrentWordForTTS] = useState<string | null>(null); // Specific text for TTS if different from symbol
  const [options, setOptions] = useState<string[]>([]);
  const [lastAnswer, setLastAnswer] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [showFireworks, setShowFireworks] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  
  // State to notify Leaderboard component to refresh data
  const [leaderboardLastUpdate, setLeaderboardLastUpdate] = useState(0);

  // Confetti ref (simulated with simple particles later if needed, keeping code clean for now)
  const containerRef = useRef<HTMLDivElement>(null);

  // Wrapper for triggering fireworks to be used in callbacks
  const triggerFireworks = useCallback(() => {
      setShowFireworks(true);
      const timer = setTimeout(() => {
        setShowFireworks(false);
      }, 4000);
  }, []);

  // Check for score milestones (Every 100 points)
  useEffect(() => {
    if (score > 0 && score % 100 === 0) {
      triggerFireworks();
    }
  }, [score, triggerFireworks]);

  // Generate a new question
  // CRITICAL FIX: Removed currentWordForTTS from dependencies to prevent infinite loop
  const generateQuestion = useCallback(() => {
    setGameState(GameState.LOADING);
    setFeedbackText(''); // Clear previous feedback text immediately
    setCurrentWordForTTS(null); // Reset TTS override state (does not trigger loop due to deps change)
    
    // We use a local variable for TTS to ensure we play the correct sound immediately
    // without waiting for the state update cycle.
    let textToSpeak = '';
    let speechMode = mode; 

    if (mode === GameMode.BASKETBALL) {
       // Basketball Logic: 6 options, Word pairs
       if (SIMPLE_WORDS.length === 0) return; // Safety check
       const targetPair = SIMPLE_WORDS[Math.floor(Math.random() * SIMPLE_WORDS.length)];
       
       // Distractors
       let distractors = SIMPLE_WORDS.filter(w => w.en !== targetPair.en);
       distractors = shuffle(distractors).slice(0, 5); // Pick 5
       
       const optionObjs = shuffle([targetPair, ...distractors]);
       
       // Set State
       setCurrentSymbol(targetPair.en);
       setTargetLabel(targetPair.img); // Use Emoji Image
       setOptions(optionObjs.map(o => o.en));
       textToSpeak = targetPair.en;
       
    } else if (mode === GameMode.SOCCER) {
       // Soccer Logic: New vocabulary mode
       // Safety check to prevent crash if vocab is empty
       if (!ZHUYIN_VOCAB || ZHUYIN_VOCAB.length === 0) {
           console.error("ZHUYIN_VOCAB is empty!");
           return;
       }

       const targetPair = ZHUYIN_VOCAB[Math.floor(Math.random() * ZHUYIN_VOCAB.length)];
       
       // Correct answer is the Zhuyin Initial (e.g., 'ㄇ')
       const correctAnswer = targetPair.zhuyin;
       
       // Distractors (Other Zhuyin symbols)
       let distractors = ZHUYIN_SYMBOLS.filter(s => s !== correctAnswer);
       distractors = shuffle(distractors).slice(0, 2);
       
       const newOptions = shuffle([correctAnswer, ...distractors]);
       
       setCurrentSymbol(correctAnswer);
       setTargetLabel(targetPair.img); // Show the Emoji (e.g., 🐜)
       setCurrentWordForTTS(targetPair.word); // Update state for Replay button
       setOptions(newOptions);
       textToSpeak = targetPair.word;
       
    } else {
       // Standard Logic (Baseball/Tennis)
       let sourceArray: string[] = [];
       
       if (mode === GameMode.TENNIS) {
           sourceArray = ENGLISH_ALPHABET;
       } else {
           // Baseball still uses basic Zhuyin
           sourceArray = ZHUYIN_SYMBOLS;
       }

       if (sourceArray.length === 0) return;

       const target = sourceArray[Math.floor(Math.random() * sourceArray.length)];
       
       // Pick 2 distractors
       let distractors = sourceArray.filter(s => s !== target);
       distractors = shuffle(distractors).slice(0, 2);
       
       const newOptions = shuffle([target, ...distractors]);
       
       setCurrentSymbol(target);
       setTargetLabel(target); // For symbols, target label is the symbol itself
       setOptions(newOptions);
       textToSpeak = target;
    }
    
    setLastAnswer(null);
    setGameState(GameState.IDLE);

    // Speak the symbol automatically for better UX for kids
    // Use the local 'textToSpeak' variable to avoid state dependency issues
    setTimeout(() => {
        if (speechMode === GameMode.BASKETBALL) {
             speakSymbol(textToSpeak); // e.g., "Read the word: Apple"
        } else if (speechMode === GameMode.SOCCER) {
             speakSymbol(textToSpeak); // e.g., "螞蟻, 螞蟻的注音是哪一個?"
        } else {
             speakSymbol(textToSpeak);
        }
    }, 500);

  }, [mode]); // Only re-create if Mode changes. Stable otherwise.

  // Initialize game when mode changes
  useEffect(() => {
    if (mode !== GameMode.MENU) {
      generateQuestion();
      setScore(0);
      setTennisScore('0');
      setStreak(0);
      setMaxStreak(0); // Reset max streak for new session
      setShowFireworks(false);
    }
  }, [mode, generateQuestion]);

  // Replay audio
  const handleReplayAudio = () => {
    if (mode === GameMode.SOCCER && currentWordForTTS) {
       speakSymbol(currentWordForTTS);
    } else if (currentSymbol) {
      speakSymbol(currentSymbol);
    }
  };

  const handleAnswer = (selected: string) => {
    if (gameState !== GameState.IDLE) return;

    setLastAnswer(selected);

    if (selected === currentSymbol) {
      // Correct
      setGameState(GameState.CORRECT);
      setScore(prev => prev + 10);
      
      const newStreak = streak + 1;
      setStreak(newStreak);
      // Update max streak immediately
      if (newStreak > maxStreak) {
        setMaxStreak(newStreak);
      }
      
      // Feedback Text Logic
      if (mode === GameMode.BASKETBALL || mode === GameMode.SOCCER) {
        setFeedbackText("Shot!"); // Soccer also uses "Shot!" or could be default praise
      } else {
        const praise = POSITIVE_PHRASES[Math.floor(Math.random() * POSITIVE_PHRASES.length)];
        setFeedbackText(praise);
      }

      // Transition to next question
      setTimeout(() => {
        generateQuestion();
      }, 2000); // Wait for animation
    } else {
      // Wrong
      setGameState(GameState.WRONG);
      setStreak(0);
      setFeedbackText("再試試看！"); // Try again
      
      // Reset state after short shake
      setTimeout(() => {
        setGameState(GameState.IDLE);
        setFeedbackText("");
      }, 1000);
    }
  };

  // Callback for Baseball when a run is explicitly scored (4th person returns)
  const handleBaseballRunScored = useCallback(() => {
    triggerFireworks();
    setFeedbackText("全壘打！"); // Override feedback to say Home Run
  }, [triggerFireworks]);

  // Callback for Tennis score update
  const handleTennisScoreUpdate = useCallback((newScoreDisplay: string) => {
    setTennisScore(newScoreDisplay);
  }, []);

  // Callback for Tennis Game Won (Score > 40)
  const handleTennisSetWon = useCallback(() => {
    triggerFireworks();
    setFeedbackText("Match point"); // As requested
    setTennisScore('0');
  }, [triggerFireworks]);

  // Leaderboard Saving Logic
  const saveToLeaderboard = (playerName: string, finalScore: number, finalMaxStreak: number) => {
    const STORAGE_KEY = 'zhuyin_baseball_leaderboard';
    const newRecord: LeaderboardRecord = {
      id: Date.now().toString(),
      name: playerName,
      score: finalScore,
      maxStreak: finalMaxStreak,
      date: Date.now()
    };

    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      let records: LeaderboardRecord[] = existing ? JSON.parse(existing) : [];
      records.push(newRecord);
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      
      // Update the timestamp to notify Leaderboard component to refresh
      setLeaderboardLastUpdate(Date.now());
      
      alert(`紀錄已儲存！\n名字: ${playerName}\n總分: ${finalScore}\n戰力指數: ${finalScore + finalMaxStreak * 5}`);
    } catch (e) {
      console.error("Save failed", e);
    }
  };

  const handleHomeClick = () => {
    // Only save for Baseball mode if score > 0
    if (mode === GameMode.BASEBALL && score > 0) {
       // Use a simple prompt for now. In a real app, a modal is better.
       // setTimeout ensures UI renders before prompt blocks
       setTimeout(() => {
         const name = window.prompt(`遊戲結束！你得了 ${score} 分！\n請輸入名字加入名人堂：`);
         if (name && name.trim()) {
           saveToLeaderboard(name.trim(), score, maxStreak);
           // Open leaderboard automatically after saving
           setShowLeaderboard(true);
         }
         // Switch to menu AFTER the prompt interaction
         setMode(GameMode.MENU);
       }, 50);
    } else {
       setMode(GameMode.MENU);
    }
  };

  return (
    <>
      {/* Global Leaderboard Overlay */}
      <Leaderboard 
          isOpen={showLeaderboard} 
          onClose={() => setShowLeaderboard(false)} 
          lastUpdate={leaderboardLastUpdate}
      />

      {/* Main Content */}
      {mode === GameMode.MENU ? (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 wood-pattern bg-amber-50">
          
          <div className="bg-white/90 backdrop-blur-sm p-6 rounded-[3rem] shadow-2xl text-center max-w-lg w-full border-8 border-orange-200 max-h-[90vh] overflow-y-auto">
            <h1 className="text-4xl md:text-5xl font-black text-orange-500 mb-2 drop-shadow-sm">
              運動大明星
            </h1>
            <p className="text-gray-500 text-lg mb-6 font-bold">選一個運動開始吧！</p>

            <div className="space-y-4">
              <div className="flex gap-2">
                <button 
                  onClick={() => setMode(GameMode.BASEBALL)}
                  className="flex-1 group relative bg-blue-500 hover:bg-blue-600 border-b-8 border-blue-700 text-white rounded-2xl p-5 transition-transform active:scale-95 active:border-b-0 active:translate-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">⚾</span>
                    <div className="text-left">
                        <span className="block text-2xl font-black">棒球全壘打</span>
                        <span className="text-sm font-bold opacity-80">注音符號 ㄅㄆㄇ</span>
                    </div>
                    <span className="text-3xl opacity-0 group-hover:opacity-100 transition-opacity">⚾</span>
                  </div>
                </button>
                
                <button
                  onClick={() => setShowLeaderboard(true)}
                  className="w-20 bg-yellow-400 hover:bg-yellow-500 border-b-8 border-yellow-600 text-yellow-900 rounded-2xl flex flex-col items-center justify-center active:scale-95 active:border-b-0 active:translate-y-2"
                  title="排行榜"
                >
                  <span className="text-2xl">🏆</span>
                  <span className="text-xs font-black">榜單</span>
                </button>
              </div>

              <button 
                onClick={() => setMode(GameMode.SOCCER)}
                className="w-full group relative bg-green-500 hover:bg-green-600 border-b-8 border-green-700 text-white rounded-2xl p-5 transition-transform active:scale-95 active:border-b-0 active:translate-y-2"
              >
                 <div className="flex items-center justify-between">
                  <span className="text-3xl">⚽</span>
                  <div className="text-left">
                      <span className="block text-2xl font-black">足球神射手</span>
                      <span className="text-sm font-bold opacity-80">注音圖卡 ㄅㄆㄇ</span>
                  </div>
                  <span className="text-3xl opacity-0 group-hover:opacity-100 transition-opacity">⚽</span>
                </div>
              </button>

              <button 
                onClick={() => setMode(GameMode.TENNIS)}
                className="w-full group relative bg-sky-500 hover:bg-sky-600 border-b-8 border-sky-700 text-white rounded-2xl p-5 transition-transform active:scale-95 active:border-b-0 active:translate-y-2"
              >
                 <div className="flex items-center justify-between">
                  <span className="text-3xl">🎾</span>
                  <div className="text-left">
                      <span className="block text-2xl font-black">網球大滿貫</span>
                      <span className="text-sm font-bold opacity-80">英文 ABC</span>
                  </div>
                  <span className="text-3xl opacity-0 group-hover:opacity-100 transition-opacity">🎾</span>
                </div>
              </button>

              <button 
                onClick={() => setMode(GameMode.BASKETBALL)}
                className="w-full group relative bg-orange-500 hover:bg-orange-600 border-b-8 border-orange-700 text-white rounded-2xl p-5 transition-transform active:scale-95 active:border-b-0 active:translate-y-2"
              >
                 <div className="flex items-center justify-between">
                  <span className="text-3xl">🏀</span>
                  <div className="text-left">
                      <span className="block text-2xl font-black">籃球三分球</span>
                      <span className="text-sm font-bold opacity-80">英文單字 Word</span>
                  </div>
                  <span className="text-3xl opacity-0 group-hover:opacity-100 transition-opacity">🏀</span>
                </div>
              </button>
            </div>

            <div className="mt-6 text-sm text-gray-400 font-bold">
              適合 1-4 歲小朋友的學習遊戲
            </div>
          </div>
        </div>
      ) : (
        <div ref={containerRef} className="h-full w-full flex flex-col relative">
          
          {/* Fireworks Overlay */}
          {showFireworks && <Fireworks />}

          {/* Top Bar */}
          <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-50 pointer-events-none">
            <div className="pointer-events-auto">
               <Button variant="secondary" onClick={handleHomeClick} className="!py-2 !px-4 text-sm">
                 🏠 回首頁
               </Button>
            </div>
            
            <div className="flex flex-col items-end pointer-events-auto">
               <div className={`bg-white/90 backdrop-blur px-4 py-2 rounded-xl shadow-lg border-2 border-gray-200 mb-2 transition-all duration-500 ${showFireworks ? 'scale-125 bg-yellow-100 border-yellow-400' : ''}`}>
                 <span className="text-gray-500 font-bold mr-2">
                    {mode === GameMode.TENNIS ? '局分' : '分數'}
                 </span>
                 <span className={`text-2xl font-black ${showFireworks ? 'text-orange-600' : 'text-blue-600'}`}>
                   {mode === GameMode.TENNIS ? tennisScore : score}
                 </span>
               </div>
               {streak > 1 && (
                 <div className="bg-yellow-400 px-3 py-1 rounded-full shadow-lg animate-bounce">
                   <span className="text-yellow-900 font-black">🔥 連對 {streak} 題!</span>
                 </div>
               )}
            </div>
          </div>

          {/* Audio Control (Floating) */}
          <div className="absolute top-20 left-4 z-40">
            <button 
              onClick={handleReplayAudio}
              className="bg-white p-3 rounded-full shadow-lg border-2 border-gray-200 active:scale-90 transition-transform hover:bg-gray-50"
              aria-label="Play Sound"
            >
               <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
               </svg>
            </button>
          </div>

          {/* Game Content Area */}
          <div className="flex-1 relative w-full h-full">
             {/* Feedback Overlay */}
             {feedbackText && (
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] pointer-events-none">
                    <div className="bg-white/90 backdrop-blur-sm px-8 py-4 rounded-3xl shadow-2xl border-4 border-yellow-400 animate-bounce">
                        <span className="text-4xl md:text-6xl font-black text-orange-500 whitespace-nowrap">
                            {feedbackText}
                        </span>
                    </div>
                </div>
             )}

             {mode === GameMode.BASEBALL && (
               <BaseballGame 
                 target={targetLabel ||