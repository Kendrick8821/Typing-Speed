// src/App.jsx
import { useState, useEffect } from 'react';
import { useTypingTest } from './hooks/useTypingTest';
import { useSound } from './hooks/useSound';
import { TypingArea } from './components/TypingArea';
import { SparklineChart } from './components/SparklineChart';
import { FinishModal } from './components/FinishModal';

function App() {
  const [mode, setMode] = useState('words');
  
  // Destructure continueTest dari hook
  const { 
    text, userInput, timeLeft, isActive, isFinished, history,
    generateText, handleInputChange, stats, continueTest 
  } = useTypingTest(mode);
  
  const { playClick, playError } = useSound();

  // Custom Input Handler untuk Auto-Continue Logic
  const onInput = (e) => {
    const val = e.target.value;
    
    // 1. Start timer on first keystroke
    if (!isActive && !isFinished && val.length > 0) {
      handleInputChange(e);
      return;
    }

    // 2. AUTO-CONTINUE: Kalau user habis ngetik teks saat ini
    if (val.length === text.length && !isFinished) {
      // Set state terakhir dulu biar highlighting complete
      handleInputChange(e); 
      
      // Delay 150ms biar mata user register "selesai", baru swap teks
      setTimeout(() => {
        continueTest(); 
      }, 150);
      return;
    }

    // 3. Normal flow
    handleInputChange(e);
  };

  // Sound Effect Logic
  useEffect(() => {
    if (!isActive || isFinished || userInput.length === 0) return;
    
    const lastCharIndex = userInput.length - 1;
    if (lastCharIndex < text.length) {
      if (userInput[lastCharIndex] === text[lastCharIndex]) {
        playClick();
      } else {
        playError();
      }
    }
  }, [userInput, text, isActive, isFinished, playClick, playError]);

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col items-center justify-center p-6 font-sans relative overflow-y-auto">
      
      {/* Header + Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mb-8 w-full max-w-3xl justify-between">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight bg-linear-to-r from-amber-300 to-orange-400 text-transparent bg-clip-text text-center sm:text-left">
          Typing Speed MVP
        </h1>
        
        <div className="flex bg-stone-900 rounded-lg border border-stone-800 p-1 shrink-0">
          {['words', 'code'].map(m => (
            <button 
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-all capitalize
                ${mode === m 
                  ? (m === 'code' ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20') 
                  : 'text-stone-400 hover:text-white hover:bg-stone-800'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Board */}
      <div className="flex gap-3 sm:gap-4 mb-8 text-xl font-mono w-full max-w-3xl justify-center">
        {[
          { label: 'Time', val: `${timeLeft}s`, color: 'text-amber-400' },
          { label: 'WPM', val: stats.wpm, color: 'text-emerald-400' },
          { label: 'Acc', val: `${stats.accuracy}%`, color: 'text-cyan-400' }
        ].map(s => (
          <div key={s.label} className="bg-stone-900 px-4 sm:px-5 py-2 sm:py-3 rounded-lg border border-stone-800 min-w-20 sm:min-w-25 text-center flex-1">
            <span className="text-stone-500 block text-[10px] sm:text-xs uppercase tracking-wider">{s.label}</span>
            <span className={`${s.color} font-bold text-lg sm:text-xl`}>{s.val}</span>
          </div>
        ))}
      </div>

      {/* Typing Area */}
      <TypingArea 
        text={text} userInput={userInput} isActive={isActive} 
        isFinished={isFinished} mode={mode}
        onClick={() => document.getElementById('typing-input')?.focus()} 
      />

      {/* Input & Controls */}
      <div className="w-full max-w-3xl flex gap-4 mt-6 mb-8">
        <input
          id="typing-input" type="text" value={userInput} onChange={onInput}
          placeholder={isFinished ? "Tab / Enter to Restart" : "Start typing..."}
          autoFocus={!isFinished} disabled={isFinished}
          className="flex-1 p-4 bg-stone-900 border-2 border-stone-800 rounded-xl text-white text-lg placeholder-stone-600 focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button 
          onClick={generateText} 
          className="px-5 sm:px-6 py-4 bg-stone-800 hover:bg-stone-700 active:scale-95 border border-stone-700 rounded-xl font-bold text-stone-300 transition-all flex items-center justify-center"
          aria-label="Restart Test"
        >
          ↻
        </button>
      </div>

      {/* History + Sparkline Chart */}
      {history.length > 0 && (
        <div className="w-full max-w-3xl bg-stone-900/40 border border-stone-800 rounded-xl p-5 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-end mb-3">
            <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider">Performance Trend</h3>
            <span className="text-xs text-stone-500">Last {Math.min(history.length, 10)} tests</span>
          </div>
          
          <SparklineChart data={history} color={mode === 'code' ? '#a855f7' : '#fbbf24'} />
          
          <div className="mt-4 space-y-1.5 max-h-28 overflow-y-auto custom-scrollbar pr-1">
            {history.slice(0, 5).map((h, i) => (
              <div key={i} className="flex justify-between items-center text-xs font-mono bg-stone-950/60 p-2.5 rounded-lg border border-stone-800/50 hover:border-stone-700 transition-colors">
                <div className="flex items-center gap-2">
                  <span className="text-stone-500">{h.date}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${h.mode === 'code' ? 'bg-purple-500/20 text-purple-300' : 'bg-amber-500/20 text-amber-300'}`}>
                    {h.mode}
                  </span>
                </div>
                <span className="text-emerald-400 font-semibold">{h.wpm} WPM</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Finish Modal with Confetti */}
      {isFinished && (
        <FinishModal 
          stats={stats} 
          mode={mode} 
          onRestart={generateText} 
        />
      )}
    </div>
  );
}

export default App;