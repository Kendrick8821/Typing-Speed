// src/components/FinishModal.jsx
export function FinishModal({ stats, mode, onRestart }) {
  return (
    <div className="fixed inset-0 bg-stone-950/90 backdrop-blur-md flex items-center justify-center z-50 animate-in fade-in zoom-in duration-300">
      {/* Confetti Particles (CSS Only) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div 
            key={i}
            className="absolute w-2 h-2 rounded-full animate-confetti"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-10px`,
              backgroundColor: ['#fbbf24', '#a855f7', '#34d399', '#f472b6'][i % 4],
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          />
        ))}
      </div>

      <div className="bg-stone-900 border border-stone-800 p-8 rounded-2xl shadow-2xl max-w-md w-full text-center relative z-10 mx-4">
        <h2 className="text-3xl font-bold text-white mb-2">Test Selesai! 🎉</h2>
        <p className="text-stone-400 mb-6 capitalize">Mode: {mode}</p>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-stone-950 p-5 rounded-xl border border-stone-800 group hover:border-emerald-500/50 transition-colors">
            <div className="text-5xl font-bold text-emerald-400 mb-1 group-hover:scale-110 transition-transform">{stats.wpm}</div>
            <div className="text-xs text-stone-500 uppercase tracking-widest">WPM</div>
          </div>
          <div className="bg-stone-950 p-5 rounded-xl border border-stone-800 group hover:border-cyan-500/50 transition-colors">
            <div className="text-5xl font-bold text-cyan-400 mb-1 group-hover:scale-110 transition-transform">{stats.accuracy}%</div>
            <div className="text-xs text-stone-500 uppercase tracking-widest">Accuracy</div>
          </div>
        </div>

        <button 
          onClick={onRestart}
          className="w-full py-4 bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-stone-950 font-bold rounded-xl transition-all active:scale-95 shadow-lg shadow-amber-500/20 text-lg"
        >
          Coba Lagi (Tab / Enter)
        </button>
      </div>
    </div>
  );
}