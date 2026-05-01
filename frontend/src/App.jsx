import React, { useState, useEffect, useRef } from 'react';
import InputPanel from './components/InputPanel';
import PipelineFlow from './components/PipelineFlow';
import ContentPreview from './components/ContentPreview';

const INITIAL_AGENTS = {
  topic: 'idle',
  writer: 'idle',
  editor: 'idle',
  publisher: 'idle',
};

async function runPipeline(params, onEvent) {
  const response = await fetch('/api/run-pipeline', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split('\n\n');
    buffer = parts.pop();

    for (const part of parts) {
      const eventLine = part.match(/^event: (.+)$/m);
      const dataLine = part.match(/^data: (.+)$/m);
      if (eventLine && dataLine) {
        const eventName = eventLine[1].trim();
        const data = JSON.parse(dataLine[1].trim());
        onEvent(eventName, data);
      }
    }
  }
}

// Typewriter effect for header
function useTypewriter(text, speed = 80) {
  const [displayed, setDisplayed] = useState('');
  useEffect(() => {
    let i = 0;
    setDisplayed('');
    const timer = setInterval(() => {
      i++;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);
  return displayed;
}

export default function App() {
  const [isRunning, setIsRunning] = useState(false);
  const [pipelineStatus, setPipelineStatus] = useState('idle'); // idle | running | done | error
  const [agentStatus, setAgentStatus] = useState(INITIAL_AGENTS);
  const [agentTokens, setAgentTokens] = useState({ topic: 0, writer: 0, editor: 0, publisher: 0 });
  const [outputs, setOutputs] = useState({});
  const [totalTokens, setTotalTokens] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);
  const [startTimes, setStartTimes] = useState({});

  const headerTitle = useTypewriter('CONTENT PIPELINE', 80);
  const [cursorVisible, setCursorVisible] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setCursorVisible((v) => !v), 500);
    return () => clearInterval(t);
  }, []);

  const handleStart = async (params) => {
    setIsRunning(true);
    setPipelineStatus('running');
    setAgentStatus(INITIAL_AGENTS);
    setAgentTokens({ topic: 0, writer: 0, editor: 0, publisher: 0 });
    setOutputs({});
    setTotalTokens(0);
    setErrorMsg(null);
    setStartTimes({});

    try {
      await runPipeline(params, (eventName, data) => {
        if (eventName === 'agent_update') {
          const { stage, status, output, token_used } = data;
          setAgentStatus((prev) => ({ ...prev, [stage]: status }));

          if (status === 'running') {
            setStartTimes((prev) => ({ ...prev, [stage]: Date.now() }));
          }

          if (token_used) {
            setAgentTokens((prev) => ({ ...prev, [stage]: (prev[stage] || 0) + token_used }));
            setTotalTokens((prev) => prev + token_used);
          }

          if (output && status !== 'running') {
            setOutputs((prev) => ({ ...prev, [stage]: output }));
          }
        } else if (eventName === 'pipeline_complete') {
          setPipelineStatus('done');
          setIsRunning(false);
          if (data.total_tokens) setTotalTokens(data.total_tokens);
        } else if (eventName === 'pipeline_error') {
          setErrorMsg(data.message);
          setPipelineStatus('error');
          setIsRunning(false);
        }
      });
    } catch (err) {
      setErrorMsg('连接已断开，请重新开始');
      setPipelineStatus('error');
      setIsRunning(false);
    }
  };

  const statusDot = () => {
    if (pipelineStatus === 'idle') return { color: 'rgba(255,255,255,0.2)', label: 'READY', cls: '' };
    if (pipelineStatus === 'running') return { color: '#00d4ff', label: 'RUNNING', cls: 'dot-running' };
    if (pipelineStatus === 'done') return { color: '#39ff14', label: 'DONE', cls: '' };
    return { color: '#ff2d55', label: 'ERROR', cls: '' };
  };

  const dot = statusDot();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: '#0a0a0f' }}
    >
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{
          borderColor: 'rgba(0,212,255,0.15)',
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div className="flex items-center gap-3">
          <span style={{ color: '#00d4ff', fontFamily: 'Orbitron', fontWeight: 900, fontSize: '14px' }}>◈</span>
          <h1
            style={{
              fontFamily: 'Orbitron',
              fontWeight: 700,
              fontSize: '18px',
              color: '#00d4ff',
              letterSpacing: '4px',
              textShadow: '0 0 20px rgba(0,212,255,0.4)',
            }}
          >
            {headerTitle}
            <span style={{ opacity: cursorVisible ? 1 : 0, color: '#00d4ff' }}>|</span>
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={dot.cls}
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: dot.color,
              boxShadow: `0 0 6px ${dot.color}`,
            }}
          />
          <span
            className="text-xs tracking-widest"
            style={{ fontFamily: 'Orbitron', color: dot.color }}
          >
            {dot.label}
          </span>
        </div>
      </header>

      {/* Error banner */}
      {errorMsg && (
        <div
          className="mx-6 mt-4 px-4 py-3 rounded text-sm"
          style={{
            background: 'rgba(255,45,85,0.1)',
            border: '1px solid rgba(255,45,85,0.4)',
            color: '#ff2d55',
            fontFamily: 'JetBrains Mono',
          }}
        >
          ✗ {errorMsg}
        </div>
      )}

      {/* Main 3-column layout */}
      <main className="flex-1 grid p-6 gap-5" style={{ gridTemplateColumns: '25% 35% 40%', minHeight: 0 }}>
        {/* Left: InputPanel */}
        <InputPanel onStart={handleStart} isRunning={isRunning} totalTokens={totalTokens} />

        {/* Center: PipelineFlow */}
        <div className="glass-card p-5 flex flex-col">
          <h2
            className="text-xs tracking-widest mb-5"
            style={{ fontFamily: 'Orbitron', color: 'rgba(255,255,255,0.3)' }}
          >
            PIPELINE FLOW
          </h2>
          <PipelineFlow agents={agentStatus} startTimes={startTimes} />
        </div>

        {/* Right: ContentPreview */}
        <ContentPreview outputs={outputs} agentStatus={agentStatus} />
      </main>
    </div>
  );
}
