import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, ChevronRight, Lock, Star, ArrowLeft, Play } from 'lucide-react';

const LEVELS = [
  { id: 1, center: 'A', outer: ['R', 'T', 'I', 'C', 'L', 'E'], target: 5 },
  { id: 2, center: 'E', outer: ['M', 'O', 'N', 'S', 'T', 'R'], target: 10 },
  { id: 3, center: 'I', outer: ['P', 'L', 'A', 'S', 'T', 'C'], target: 15 },
  { id: 4, center: 'O', outer: ['C', 'M', 'P', 'A', 'N', 'Y'], target: 20 },
  { id: 5, center: 'U', outer: ['M', 'S', 'I', 'C', 'A', 'L'], target: 25 },
  { id: 6, center: 'S', outer: ['T', 'R', 'A', 'N', 'G', 'E'], target: 30 },
  { id: 7, center: 'T', outer: ['P', 'I', 'C', 'U', 'R', 'E'], target: 35 },
  { id: 8, center: 'R', outer: ['V', 'I', 'T', 'U', 'A', 'L'], target: 40 },
  { id: 9, center: 'N', outer: ['J', 'O', 'U', 'R', 'E', 'Y'], target: 45 },
  { id: 10, center: 'L', outer: ['G', 'A', 'C', 'I', 'E', 'R'], target: 50 },
  { id: 11, center: 'C', outer: ['S', 'U', 'B', 'J', 'E', 'T'], target: 55 },
  { id: 12, center: 'D', outer: ['Y', 'N', 'A', 'M', 'I', 'C'], target: 60 },
  { id: 13, center: 'P', outer: ['C', 'O', 'M', 'L', 'E', 'X'], target: 65 },
  { id: 14, center: 'B', outer: ['Z', 'O', 'M', 'I', 'E', 'S'], target: 70 },
  { id: 15, center: 'V', outer: ['A', 'M', 'P', 'I', 'R', 'E'], target: 75 },
  { id: 16, center: 'W', outer: ['N', 'E', 'T', 'O', 'R', 'K'], target: 80 },
  { id: 17, center: 'K', outer: ['Q', 'U', 'I', 'C', 'L', 'Y'], target: 85 },
  { id: 18, center: 'F', outer: ['R', 'E', 'Q', 'U', 'N', 'T'], target: 90 },
  { id: 19, center: 'X', outer: ['E', 'A', 'C', 'T', 'L', 'Y'], target: 95 },
  { id: 20, center: 'J', outer: ['A', 'C', 'K', 'P', 'O', 'T'], target: 100 },
];

type Progress = {
  unlockedLevel: number;
  levels: Record<number, { foundWords: string[], score: number }>;
};

type Page = 'home' | 'levels' | 'game' | 'level_complete';

const Hexagon = ({ letter, isCenter, onClick }: { letter: string, isCenter?: boolean, onClick: (l: string) => void }) => (
  <div 
    onClick={() => onClick(letter)} 
    className={`flex items-center justify-center w-[86px] h-[100px] cursor-pointer transition-transform active:scale-95 select-none shadow-sm ${isCenter ? 'bg-[#f7da21] text-black' : 'bg-white text-black hover:bg-gray-50 border border-gray-200'}`}
    style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}
  >
    <span className="text-[28px] font-bold">{letter}</span>
  </div>
);

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [dictionary, setDictionary] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  
  const [progress, setProgress] = useState<Progress>({ unlockedLevel: 1, levels: {} });
  const [currentLevel, setCurrentLevel] = useState(1);
  
  const [input, setInput] = useState('');
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  
  const [outerLetters, setOuterLetters] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  // Load dictionary
  useEffect(() => {
    fetch('https://raw.githubusercontent.com/dwyl/english-words/master/words_alpha.txt')
      .then(res => res.text())
      .then(text => {
        const words = text.split('\n').map(w => w.trim().toLowerCase()).filter(w => w.length >= 4);
        setDictionary(new Set(words));
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load dictionary', err);
        setLoading(false);
      });
  }, []);

  // Load progress from local storage
  useEffect(() => {
    const saved = localStorage.getItem('wordPuzzleProgress');
    if (saved) {
      try {
        const parsed: Progress = JSON.parse(saved);
        setProgress(parsed);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Load level data when level changes
  useEffect(() => {
    const levelData = progress.levels[currentLevel];
    if (levelData) {
      setFoundWords(levelData.foundWords);
      setScore(levelData.score);
    } else {
      setFoundWords([]);
      setScore(0);
    }
    setInput('');
    setOuterLetters(LEVELS[currentLevel - 1].outer);
  }, [currentLevel, progress.levels]);

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 2000);
  };

  const handleEnter = useCallback(() => {
    if (input.length < 4) {
      showMessage('Too short');
      return;
    }
    if (!input.includes(LEVELS[currentLevel - 1].center)) {
      showMessage('Missing center letter');
      return;
    }
    if (foundWords.includes(input)) {
      showMessage('Already found');
      return;
    }
    if (!dictionary.has(input.toLowerCase())) {
      showMessage('Not in word list');
      return;
    }
    
    // Valid word!
    const isPangram = new Set(input).size === 7;
    const points = input.length === 4 ? 1 : input.length + (isPangram ? 7 : 0);
    
    const newFoundWords = [...foundWords, input].sort();
    const newScore = score + points;
    
    setFoundWords(newFoundWords);
    setScore(newScore);
    setInput('');
    showMessage(isPangram ? 'Pangram! +14' : `Awesome! +${points}`);
    
    const targetScore = LEVELS[currentLevel - 1].target;
    
    setProgress(prev => {
      const isLevelComplete = newScore >= targetScore;
      const newUnlocked = (isLevelComplete && currentLevel === prev.unlockedLevel && currentLevel < 20) 
        ? currentLevel + 1 
        : prev.unlockedLevel;
        
      const updated = {
        unlockedLevel: newUnlocked,
        levels: {
          ...prev.levels,
          [currentLevel]: { foundWords: newFoundWords, score: newScore }
        }
      };
      localStorage.setItem('wordPuzzleProgress', JSON.stringify(updated));
      
      // If we just crossed the threshold, show level complete screen
      if (isLevelComplete && score < targetScore) {
        setTimeout(() => setPage('level_complete'), 1500);
      }
      
      return updated;
    });
  }, [input, currentLevel, foundWords, dictionary, score]);

  useEffect(() => {
    if (page !== 'game') return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      
      if (e.key === 'Backspace') {
        setInput(prev => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        handleEnter();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        const char = e.key.toUpperCase();
        const level = LEVELS[currentLevel - 1];
        if ([level.center, ...level.outer].includes(char)) {
          setInput(prev => prev + char);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleEnter, currentLevel, page]);

  const handleShuffle = () => {
    setOuterLetters(prev => {
      const shuffled = [...prev];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white">
        <div className="w-12 h-12 border-4 border-slate-700 border-t-yellow-400 rounded-full animate-spin mb-4" />
        <p className="text-slate-300 font-medium">Loading dictionary...</p>
      </div>
    );
  }

  if (page === 'home') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-50 animate-blob"></div>
        <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-50 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-yellow-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-50 animate-blob animation-delay-4000"></div>
        
        <div className="z-10 flex flex-col items-center">
          <div className="mb-8 relative">
            <Hexagon letter="W" isCenter onClick={() => {}} />
          </div>
          <h1 className="text-6xl md:text-7xl font-black mb-12 text-center text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-orange-400 to-yellow-400 tracking-tight">
            HexaWord Quest
          </h1>
          <button 
            onClick={() => setPage('levels')} 
            className="group relative px-10 py-5 bg-yellow-400 text-slate-900 font-bold rounded-full text-2xl hover:bg-yellow-300 transition-all hover:scale-105 shadow-[0_0_40px_rgba(250,204,21,0.4)] flex items-center"
          >
            {progress.unlockedLevel > 1 ? 'Continue Journey' : 'Start Game'}
            <Play className="ml-3 group-hover:translate-x-1 transition-transform" fill="currentColor" />
          </button>
        </div>
      </div>
    );
  }

  if (page === 'levels') {
    return (
      <div className="min-h-screen bg-slate-900 text-white p-6 md:p-12">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center mb-12">
            <button 
              onClick={() => setPage('home')} 
              className="p-3 bg-slate-800 rounded-full hover:bg-slate-700 mr-6 transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <h2 className="text-4xl font-bold tracking-tight">Select Level</h2>
          </div>
          
          <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-4 md:gap-6">
            {LEVELS.map(l => {
              const isUnlocked = l.id <= progress.unlockedLevel;
              const isCompleted = (progress.levels[l.id]?.score || 0) >= l.target;
              const isCurrent = l.id === progress.unlockedLevel;
              
              return (
                <button 
                  key={l.id}
                  onClick={() => { 
                    if (isUnlocked) { 
                      setCurrentLevel(l.id); 
                      setPage('game'); 
                    } 
                  }}
                  className={`relative aspect-square rounded-2xl flex flex-col items-center justify-center text-3xl font-black transition-all shadow-lg
                    ${!isUnlocked ? 'bg-slate-800 text-slate-600 cursor-not-allowed shadow-none' : ''}
                    ${isUnlocked && !isCompleted ? 'bg-yellow-400 text-slate-900 hover:bg-yellow-300 hover:-translate-y-1' : ''}
                    ${isCompleted ? 'bg-green-500 text-white hover:bg-green-400 hover:-translate-y-1' : ''}
                    ${isCurrent ? 'ring-4 ring-white ring-offset-4 ring-offset-slate-900 animate-pulse' : ''}
                  `}
                >
                  {isUnlocked ? l.id : <Lock size={32} />}
                  
                  {isCompleted && (
                    <div className="absolute bottom-3 flex space-x-1">
                      <Star size={14} fill="currentColor" className="text-yellow-200" />
                      <Star size={14} fill="currentColor" className="text-yellow-200" />
                      <Star size={14} fill="currentColor" className="text-yellow-200" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    );
  }

  if (page === 'level_complete') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white relative overflow-hidden">
        {/* Confetti-like background particles could go here */}
        <div className="z-10 flex flex-col items-center text-center px-4">
          <div className="flex space-x-2 md:space-x-6 mb-8">
            <Star size={72} className="text-yellow-400 animate-bounce" fill="currentColor" style={{ animationDelay: '0ms' }} />
            <Star size={96} className="text-yellow-400 animate-bounce" fill="currentColor" style={{ animationDelay: '150ms', transform: 'translateY(-20px)' }} />
            <Star size={72} className="text-yellow-400 animate-bounce" fill="currentColor" style={{ animationDelay: '300ms' }} />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500 tracking-tight uppercase">
            Level Up!
          </h1>
          
          <p className="text-2xl text-slate-300 mb-2">Level {currentLevel} Completed</p>
          <p className="text-xl text-slate-400 mb-12">You scored <span className="text-yellow-400 font-bold">{score}</span> points</p>
          
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
            <button 
              onClick={() => setPage('levels')} 
              className="px-8 py-4 bg-slate-800 text-white font-bold rounded-full text-xl hover:bg-slate-700 transition-colors border border-slate-700"
            >
              Back to Levels
            </button>
            {currentLevel < 20 && (
              <button 
                onClick={() => { 
                  setCurrentLevel(currentLevel + 1); 
                  setPage('game'); 
                }} 
                className="px-8 py-4 bg-yellow-400 text-slate-900 font-bold rounded-full text-xl hover:bg-yellow-300 transition-colors shadow-[0_0_20px_rgba(250,204,21,0.3)] flex items-center justify-center"
              >
                Next Level <ChevronRight className="ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Game Page
  const level = LEVELS[currentLevel - 1];
  const targetScore = level.target;
  const progressPercent = Math.min(100, (score / targetScore) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {message && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-6 py-3 rounded-full shadow-xl font-medium z-50 animate-in fade-in slide-in-from-top-4">
          {message}
        </div>
      )}

      <header className="bg-white border-b py-4 px-6 flex items-center justify-between shadow-sm sticky top-0 z-40">
        <button 
          onClick={() => setPage('levels')} 
          className="flex items-center text-slate-500 hover:text-slate-900 font-medium transition-colors"
        >
          <ArrowLeft className="mr-2" size={20} /> Levels
        </button>
        <div className="font-bold text-xl tracking-tight">Level {currentLevel}</div>
        <div className="w-24"></div> {/* Spacer for centering */}
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Left: Game Area */}
        <div className="flex flex-col items-center justify-center">
          
          <div className="w-full max-w-sm mb-10">
            <div className="flex justify-between items-end mb-2">
              <span className="font-bold text-slate-700">Score: {score}</span>
              <span className="text-sm font-medium text-slate-500">Target: {targetScore}</span>
            </div>
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-yellow-400 transition-all duration-500 rounded-full" 
                style={{ width: `${progressPercent}%` }} 
              />
            </div>
            {score >= targetScore && (
              <p className="text-center text-green-600 font-bold text-sm mt-2 animate-pulse">Level Target Reached!</p>
            )}
          </div>

          <div className="h-12 flex items-center justify-center text-[32px] font-bold tracking-[0.2em] mb-8 uppercase">
            {input.split('').map((char, i) => (
              <span key={i} className={char === level.center ? 'text-yellow-500' : 'text-slate-900'}>
                {char}
              </span>
            ))}
            <span className="animate-pulse text-yellow-500 ml-1">|</span>
          </div>

          <div className="flex flex-col items-center justify-center space-y-[-25px]">
            <div className="flex space-x-2">
              <Hexagon letter={outerLetters[0]} onClick={(l) => setInput(prev => prev + l)} />
              <Hexagon letter={outerLetters[1]} onClick={(l) => setInput(prev => prev + l)} />
            </div>
            <div className="flex space-x-2">
              <Hexagon letter={outerLetters[2]} onClick={(l) => setInput(prev => prev + l)} />
              <Hexagon letter={level.center} isCenter onClick={(l) => setInput(prev => prev + l)} />
              <Hexagon letter={outerLetters[3]} onClick={(l) => setInput(prev => prev + l)} />
            </div>
            <div className="flex space-x-2">
              <Hexagon letter={outerLetters[4]} onClick={(l) => setInput(prev => prev + l)} />
              <Hexagon letter={outerLetters[5]} onClick={(l) => setInput(prev => prev + l)} />
            </div>
          </div>

          <div className="flex items-center space-x-4 mt-12">
            <button onClick={() => setInput(prev => prev.slice(0, -1))} className="px-6 py-3 rounded-full border border-slate-300 hover:bg-slate-100 font-medium text-slate-700 bg-white min-w-[100px] transition-colors shadow-sm">Delete</button>
            <button onClick={handleShuffle} className="p-4 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 bg-white transition-colors shadow-sm">
              <RefreshCw size={20} />
            </button>
            <button onClick={handleEnter} className="px-6 py-3 rounded-full border border-slate-300 hover:bg-slate-100 font-medium text-slate-700 bg-white min-w-[100px] transition-colors shadow-sm">Enter</button>
          </div>
        </div>

        {/* Right: Stats & Words */}
        <div className="flex flex-col">
          <div className="border border-slate-200 rounded-2xl p-6 bg-white shadow-sm h-[500px] flex flex-col">
            <div className="mb-4 pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Found Words ({foundWords.length})</h2>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {foundWords.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 italic">
                  No words found yet
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {foundWords.map(word => (
                    <div key={word} className="text-slate-700 pb-1 capitalize text-[15px] font-medium">
                      {word.toLowerCase()}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
