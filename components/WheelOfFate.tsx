
import React, { useMemo } from 'react';

interface WheelOfFateProps {
  rotation: number;
  participants: string[];
  isSpinning: boolean;
}

const WheelOfFate: React.FC<WheelOfFateProps> = ({ rotation, participants, isSpinning }) => {
  const segments = useMemo(() => {
    const count = 10;
    const angle = 360 / count;
    return Array.from({ length: count }).map((_, i) => ({
      startAngle: i * angle,
      endAngle: (i + 1) * angle,
      color: i % 2 === 0 ? '#1e293b' : '#334155',
      name: participants[i] || `靈魂 ${i + 1}`
    }));
  }, [participants]);

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return [
      "M", x, y,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "L", x, y
    ].join(" ");
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  return (
    <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto">
      {/* Pointer */}
      <div className="absolute top-[-20px] left-1/2 -translate-x-1/2 z-20 text-yellow-500 text-4xl drop-shadow-lg">
        <i className="fa-solid fa-caret-down"></i>
      </div>

      {/* Main Wheel */}
      <svg
        viewBox="0 0 400 400"
        className={`w-full h-full drop-shadow-2xl transition-transform duration-[5000ms] cubic-bezier(0.15, 0, 0.15, 1)`}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <defs>
          <radialGradient id="grad1" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" style={{ stopColor: '#ffd700', stopOpacity: 0.2 }} />
            <stop offset="100%" style={{ stopColor: '#000000', stopOpacity: 0 }} />
          </radialGradient>
        </defs>

        <circle cx="200" cy="200" r="195" fill="url(#grad1)" />
        
        {segments.map((seg, i) => (
          <g key={i}>
            <path
              d={describeArc(200, 200, 180, seg.startAngle, seg.endAngle)}
              fill={seg.color}
              stroke="#d4af37"
              strokeWidth="2"
            />
            <text
              x="200"
              y="60"
              transform={`rotate(${seg.startAngle + (360/20)}, 200, 200)`}
              fill="#e2e8f0"
              fontSize="14"
              fontWeight="bold"
              textAnchor="middle"
              className="font-cinzel select-none"
            >
              {seg.name.length > 8 ? seg.name.substring(0, 6) + '...' : seg.name}
            </text>
          </g>
        ))}

        {/* Center hub */}
        <circle cx="200" cy="200" r="40" fill="#1a1a2e" stroke="#d4af37" strokeWidth="4" />
        <circle cx="200" cy="200" r="30" fill="#d4af37" opacity="0.8" />
        <text x="200" y="210" textAnchor="middle" className="font-cinzel fill-indigo-900 font-bold text-xs select-none">FATE</text>
      </svg>
      
      {/* Outer decorative ring */}
      <div className="absolute inset-0 border-[10px] border-yellow-600/20 rounded-full pointer-events-none"></div>
      <div className="absolute inset-[-10px] border-[2px] border-yellow-500/10 rounded-full pointer-events-none"></div>
    </div>
  );
};

export default WheelOfFate;
