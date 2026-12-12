// src/components/SparklineChart.jsx
export function SparklineChart({ data, color = "#fbbf24" }) {
  if (!data || data.length < 2) return null;

  // Ambil 10 data terakhir & reverse biar kiri = lama, kanan = baru
  const points = [...data].slice(0, 10).reverse().map(d => d.wpm);
  const max = Math.max(...points, 1);
  const min = Math.min(...points);
  const range = max - min || 1;

  // Generate path SVG
  const width = 300;
  const height = 60;
  const stepX = width / (points.length - 1);
  
  const pathData = points.map((val, i) => {
    const x = i * stepX;
    const y = height - ((val - min) / range) * (height - 10) - 5; // Padding vertikal
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <div className="w-full h-18 bg-stone-950/50 rounded-lg border border-stone-800/50 p-2 mt-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        {/* Gradient fill di bawah garis */}
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Area fill */}
        <path 
          d={`${pathData} L ${width} ${height} L 0 ${height} Z`} 
          fill="url(#sparkGrad)" 
        />
        
        {/* Garis utama */}
        <path 
          d={pathData} 
          fill="none" 
          stroke={color} 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className="drop-shadow-[0_0_4px_rgba(251,191,36,0.5)]"
        />

        {/* Titik di setiap data point */}
        {points.map((val, i) => {
          const x = i * stepX;
          const y = height - ((val - min) / range) * (height - 10) - 5;
          return (
            <circle 
              key={i} 
              cx={x} cy={y} r="3" 
              fill="#1c1917" 
              stroke={color} 
              strokeWidth="2"
            />
          );
        })}
      </svg>
    </div>
  );
}