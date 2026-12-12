// src/components/TypingArea.jsx
export function TypingArea({ text, userInput, isActive, isFinished, mode, onClick }) {
  const renderChar = (char, index) => {
    let cls = "text-stone-500";
    if (index < userInput.length) {
      cls = userInput[index] === char 
        ? (mode === 'code' ? "text-emerald-400 font-bold" : "text-emerald-400") 
        : "text-red-400 bg-red-900/30 rounded-sm";
    } else if (index === userInput.length && isActive) {
      cls = "text-white border-b-2 border-amber-400 animate-pulse";
    }
    
    // Simple syntax highlight untuk mode code (keyword detection)
    if (mode === 'code' && index >= userInput.length) {
      const keywords = ['const', 'function', 'return', 'if', 'export', 'default'];
      const wordStart = text.lastIndexOf(' ', index - 1) + 1;
      const currentWord = text.substring(wordStart, index + 1);
      if (keywords.includes(currentWord.trim())) cls = "text-purple-400 italic";
    }

    return <span key={index} className={cls}>{char}</span>;
  };

  return (
    <div 
      className={`bg-stone-900/60 border border-stone-800 p-6 rounded-xl w-full max-w-3xl text-2xl leading-relaxed mb-6 font-mono shadow-xl backdrop-blur-sm select-none cursor-text transition-all duration-300 ${isFinished ? 'opacity-40 blur-[2px]' : ''}`}
      onClick={onClick}
    >
      {text.split("").map(renderChar)}
    </div>
  );
}