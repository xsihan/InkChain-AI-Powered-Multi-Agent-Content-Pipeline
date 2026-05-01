import React, { useState, useEffect, useRef } from 'react';

const AGENT_INFO = {
  topic: { name: 'TOPIC AGENT', desc: '选题策划 · 角度分析' },
  writer: { name: 'WRITER AGENT', desc: '内容创作 · 全文撰写' },
  editor: { name: 'EDITOR AGENT', desc: '质量校对 · 打分审核' },
  publisher: { name: 'PUBLISH AGENT', desc: '平台适配 · 发布优化' },
};

export default function AgentCard({ stage, status, tokenUsed, elapsedMs }) {
  const info = AGENT_INFO[stage];
  const [showRipple, setShowRipple] = useState(false);
  const prevStatus = useRef(null);

  useEffect(() => {
    if (prevStatus.current !== 'done' && status === 'done') {
      setShowRipple(true);
      setTimeout(() => setShowRipple(false), 700);
    }
    prevStatus.current = status;
  }, [status]);

  const borderColor =
    status === 'done'
      ? '#39ff14'
      : status === 'running'
      ? '#00d4ff'
      : status === 'revision'
      ? '#ff6b35'
      : 'rgba(255,255,255,0.1)';

  const glowColor =
    status === 'done'
      ? '0 0 12px rgba(57,255,20,0.3)'
      : status === 'running'
      ? '0 0 12px rgba(0,212,255,0.3)'
      : status === 'revision'
      ? '0 0 12px rgba(255,107,53,0.3)'
      : 'none';

  return (
    <div
      className={`relative overflow-hidden glass-card p-4 ${status === 'revision' ? 'pulse-border' : ''}`}
      style={{
        borderColor,
        boxShadow: glowColor,
        transition: 'border-color 0.3s, box-shadow 0.3s',
      }}
    >
      {/* Scan line when running */}
      {status === 'running' && <div className="scan-line" />}

      {/* Green ripple on done */}
      {showRipple && <div className="ripple-effect" style={{ borderColor: '#39ff14' }} />}

      <div className="flex items-center justify-between">
        <div>
          <p
            className="text-sm font-bold tracking-widest"
            style={{
              fontFamily: 'Orbitron',
              color:
                status === 'done'
                  ? '#39ff14'
                  : status === 'running'
                  ? '#00d4ff'
                  : status === 'revision'
                  ? '#ff6b35'
                  : 'rgba(255,255,255,0.4)',
            }}
          >
            {info.name}
          </p>
          <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono' }}>
            {info.desc}
          </p>
        </div>

        <div className="text-right">
          {status === 'idle' && (
            <span className="text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>IDLE</span>
          )}
          {status === 'running' && (
            <div>
              <p className="text-xs" style={{ color: '#00d4ff' }}>Processing...</p>
              {elapsedMs != null && (
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {(elapsedMs / 1000).toFixed(1)}s
                </p>
              )}
            </div>
          )}
          {status === 'done' && (
            <div>
              <p className="text-xs" style={{ color: '#39ff14' }}>✓ DONE</p>
              {tokenUsed > 0 && (
                <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {tokenUsed} tokens
                </p>
              )}
            </div>
          )}
          {status === 'revision' && (
            <div>
              <p className="text-xs" style={{ color: '#ff6b35' }}>↺ REVISION</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
