import React, { useEffect, useRef } from 'react';

export default function ScoreGauge({ score }) {
  const circleRef = useRef(null);
  const radius = 60;
  const circumference = Math.PI * radius; // half circle
  const cx = 80;
  const cy = 80;

  const color =
    score >= 85 ? '#39ff14' : score >= 70 ? '#ff6b35' : '#ff2d55';

  const dashOffset = circumference - (score / 100) * circumference;

  useEffect(() => {
    if (!circleRef.current) return;
    circleRef.current.style.transition = 'none';
    circleRef.current.style.strokeDashoffset = String(circumference);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        circleRef.current.style.transition = 'stroke-dashoffset 1.2s ease-out';
        circleRef.current.style.strokeDashoffset = String(dashOffset);
      });
    });
  }, [score, dashOffset, circumference]);

  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="90" viewBox="0 0 160 90">
        {/* Background arc */}
        <path
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Score arc */}
        <path
          ref={circleRef}
          d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}
        />
        {/* Score text */}
        <text
          x={cx}
          y={cy - 8}
          textAnchor="middle"
          fill={color}
          fontSize="28"
          fontFamily="JetBrains Mono"
          fontWeight="600"
        >
          {score}
        </text>
        <text
          x={cx}
          y={cy + 10}
          textAnchor="middle"
          fill="rgba(255,255,255,0.4)"
          fontSize="11"
          fontFamily="JetBrains Mono"
        >
          / 100
        </text>
      </svg>
      <p className="text-xs mt-1" style={{ color, fontFamily: 'JetBrains Mono' }}>
        {score >= 85 ? 'EXCELLENT' : score >= 70 ? 'ACCEPTABLE' : 'LOW PASS'}
      </p>
    </div>
  );
}
