import React, { useState, useRef } from 'react';

const PLATFORMS = ['微信公众号', '知乎', '掘金', 'LinkedIn', '小红书'];
const TONES = ['专业严谨', '轻松活泼', '深度技术', '故事性'];

export default function InputPanel({ onStart, isRunning, totalTokens }) {
  const [keyword, setKeyword] = useState('');
  const [platform, setPlatform] = useState('微信公众号');
  const [tone, setTone] = useState('专业严谨');
  const btnRef = useRef(null);

  const handleSubmit = () => {
    if (!keyword.trim() || isRunning) return;
    onStart({ keyword: keyword.trim(), platform, tone });
  };

  const handleBtnClick = (e) => {
    const btn = btnRef.current;
    if (!btn) return;
    const ripple = document.createElement('span');
    ripple.style.cssText = `
      position: absolute;
      width: 20px; height: 20px;
      border-radius: 50%;
      background: rgba(255,255,255,0.4);
      top: 50%; left: 50%;
      animation: btn-ripple 0.6s ease-out forwards;
      pointer-events: none;
    `;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 700);
  };

  const tokenStr = String(totalTokens).padStart(5, '0');

  return (
    <div
      className="glass-card p-5 flex flex-col gap-5 h-full"
      style={{ opacity: isRunning ? 0.65 : 1, transition: 'opacity 0.3s' }}
    >
      {/* Keyword input */}
      <div>
        <label
          className="block text-xs mb-2 tracking-widest"
          style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Orbitron' }}
        >
          KEYWORD
        </label>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="输入关键词..."
          disabled={isRunning}
          className="w-full bg-transparent border rounded px-4 py-3 text-2xl outline-none"
          style={{
            fontFamily: 'JetBrains Mono',
            borderColor: 'rgba(0,212,255,0.3)',
            color: '#e0e0e0',
            transition: 'box-shadow 0.3s',
          }}
          onFocus={(e) =>
            (e.target.style.boxShadow = '0 0 20px rgba(0,212,255,0.4)')
          }
          onBlur={(e) => (e.target.style.boxShadow = 'none')}
        />
      </div>

      {/* Platform select */}
      <div>
        <label
          className="block text-xs mb-2 tracking-widest"
          style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Orbitron' }}
        >
          PLATFORM
        </label>
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          disabled={isRunning}
          className="w-full bg-transparent border rounded px-3 py-2 text-sm outline-none cursor-pointer"
          style={{
            fontFamily: 'JetBrains Mono',
            borderColor: 'rgba(0,212,255,0.3)',
            color: '#e0e0e0',
            background: 'rgba(0,0,0,0.4)',
          }}
        >
          {PLATFORMS.map((p) => (
            <option key={p} value={p} style={{ background: '#0a0a0f' }}>
              {p}
            </option>
          ))}
        </select>
      </div>

      {/* Tone buttons */}
      <div>
        <label
          className="block text-xs mb-2 tracking-widest"
          style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Orbitron' }}
        >
          TONE
        </label>
        <div className="grid grid-cols-2 gap-2">
          {TONES.map((t) => (
            <button
              key={t}
              onClick={() => !isRunning && setTone(t)}
              disabled={isRunning}
              className="px-2 py-2 text-xs rounded border transition-all"
              style={{
                fontFamily: 'JetBrains Mono',
                borderColor: tone === t ? '#00d4ff' : 'rgba(255,255,255,0.1)',
                color: tone === t ? '#00d4ff' : 'rgba(255,255,255,0.4)',
                background: tone === t ? 'rgba(0,212,255,0.08)' : 'transparent',
                boxShadow: tone === t ? '0 0 8px rgba(0,212,255,0.2)' : 'none',
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Start button */}
      <button
        ref={btnRef}
        onClick={(e) => {
          handleBtnClick(e);
          handleSubmit();
        }}
        disabled={isRunning || !keyword.trim()}
        className="relative overflow-hidden w-full py-3 rounded font-bold text-sm tracking-widest transition-all"
        style={{
          fontFamily: 'Orbitron',
          background:
            isRunning || !keyword.trim()
              ? 'rgba(255,255,255,0.05)'
              : 'linear-gradient(135deg, #00d4ff, #0066ff)',
          color: isRunning || !keyword.trim() ? 'rgba(255,255,255,0.3)' : '#fff',
          cursor: isRunning || !keyword.trim() ? 'not-allowed' : 'pointer',
        }}
      >
        {isRunning ? '⚙ 运行中...' : '▶ 开始生产'}
      </button>

      {/* Token counter */}
      <div
        className="glass-card p-3 text-center"
        style={{ borderColor: 'rgba(0,212,255,0.1)', marginTop: 'auto' }}
      >
        <p className="text-xs tracking-widest mb-1" style={{ color: 'rgba(255,255,255,0.3)', fontFamily: 'Orbitron' }}>
          TOKENS CONSUMED
        </p>
        <div className="flex justify-center gap-0">
          {tokenStr.split('').map((digit, i) => (
            <span
              key={`${i}-${digit}`}
              className="token-flip text-xl font-bold"
              style={{
                fontFamily: 'JetBrains Mono',
                color: '#00d4ff',
                width: '18px',
                textAlign: 'center',
                display: 'inline-block',
              }}
            >
              {digit}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
