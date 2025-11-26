
import React, { useState, useEffect } from 'react';
import { LeaderboardRecord } from '../types';
import Button from './Button';

interface LeaderboardProps {
  isOpen: boolean;
  onClose: () => void;
  lastUpdate?: number;
}

const STORAGE_KEY = 'zhuyin_baseball_leaderboard';

export const Leaderboard: React.FC<LeaderboardProps> = ({ isOpen, onClose, lastUpdate }) => {
  const [records, setRecords] = useState<LeaderboardRecord[]>([]);

  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved) as LeaderboardRecord[];
          // Sort by Power Score (Weight: 5)
          // Formula: Score + (MaxStreak * 5)
          const sorted = parsed.sort((a, b) => {
            const powerA = a.score + (a.maxStreak * 5);
            const powerB = b.score + (b.maxStreak * 5);
            return powerB - powerA;
          });
          setRecords(sorted);
        } catch (e) {
          console.error("Failed to load leaderboard", e);
        }
      } else {
        setRecords([]);
      }
    }
  }, [isOpen, lastUpdate]);

  const handleDeleteHistory = () => {
    if (confirm('確定要清除所有排行榜紀錄嗎？')) {
      localStorage.removeItem(STORAGE_KEY);
      setRecords([]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] border-8 border-yellow-400">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-6 text-center relative">
          <h2 className="text-4xl md:text-5xl font-black text-white drop-shadow-md tracking-wider">
             🏆 名人堂
          </h2>
          <p className="text-yellow-100 font-bold mt-2 opacity-90">
             戰力指數 = 總分 + (最高連勝 x 5)
          </p>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 bg-white/20 hover:bg-white/30 rounded-full p-2 text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 bg-yellow-50">
          {records.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
               <div className="text-6xl mb-4">🏏</div>
               <p className="text-xl font-bold">還沒有紀錄喔！</p>
               <p>快去玩棒球模式創造高分吧！</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-yellow-200 text-yellow-800">
                <tr>
                  <th className="py-3 px-4 text-left rounded-l-xl">排名</th>
                  <th className="py-3 px-4 text-left">名字</th>
                  <th className="py-3 px-4 text-center">總分</th>
                  <th className="py-3 px-4 text-center">最高連勝</th>
                  <th className="py-3 px-4 text-right rounded-r-xl">戰力指數</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-yellow-100">
                {records.map((rec, index) => {
                  const powerScore = rec.score + (rec.maxStreak * 5);
                  let rankIcon = <span className="text-gray-500 font-black w-8 inline-block text-center">{index + 1}</span>;
                  let rowClass = "hover:bg-yellow-100 transition-colors";
                  
                  if (index === 0) {
                      rankIcon = <span className="text-4xl">🥇</span>;
                      rowClass = "bg-yellow-50 font-bold border-2 border-yellow-300 shadow-sm transform scale-[1.02]";
                  } else if (index === 1) {
                      rankIcon = <span className="text-3xl">🥈</span>;
                  } else if (index === 2) {
                      rankIcon = <span className="text-3xl">🥉</span>;
                  }

                  return (
                    <tr key={rec.id} className={rowClass}>
                      <td className="py-3 px-4 whitespace-nowrap">{rankIcon}</td>
                      <td className="py-3 px-4 text-lg text-gray-800 truncate max-w-[120px]">{rec.name}</td>
                      <td className="py-3 px-4 text-center text-blue-600 font-bold">{rec.score}</td>
                      <td className="py-3 px-4 text-center text-red-500 font-bold">🔥 {rec.maxStreak}</td>
                      <td className="py-3 px-4 text-right">
                          <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-black shadow-sm">
                             {powerScore}
                          </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-yellow-200 flex justify-between items-center">
           <button 
             onClick={handleDeleteHistory}
             className="text-gray-400 text-xs hover:text-red-500 underline"
           >
             清除紀錄
           </button>
           <Button onClick={onClose} variant="primary" className="shadow-lg">
             關閉
           </Button>
        </div>
      </div>
    </div>
  );
};
