import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import ScoreGauge from './ScoreGauge';

const TABS = [
  { key: 'topic', label: '选题', stage: 'topic' },
  { key: 'writer', label: '草稿', stage: 'writer' },
  { key: 'editor', label: '审核', stage: 'editor' },
  { key: 'publisher', label: '发布稿', stage: 'publisher' },
];

export default function ContentPreview({ outputs, agentStatus }) {
  const [activeTab, setActiveTab] = useState('topic');
  const [displayedContent, setDisplayedContent] = useState('');
  const [copyDone, setCopyDone] = useState(false);
  const streamRef = useRef(null);
  const prevContentRef = useRef('');

  const publisherData = outputs.publisher;
  const editorData = outputs.editor;
  const writerData = outputs.writer;
  const topicData = outputs.topic;

  const getFinalContent = () => {
    if (publisherData?.content) return publisherData.content;
    if (editorData?.final_content) return editorData.final_content;
    if (writerData?.content) return writerData.content;
    return '';
  };

  // Stream content typing effect
  useEffect(() => {
    const content = getFinalContent();
    if (!content || content === prevContentRef.current) return;
    prevContentRef.current = content;

    if (streamRef.current) clearInterval(streamRef.current);
    setDisplayedContent('');
    let i = 0;
    streamRef.current = setInterval(() => {
      i += 2;
      setDisplayedContent(content.slice(0, i));
      if (i >= content.length) {
        clearInterval(streamRef.current);
        setDisplayedContent(content);
      }
    }, 20);
    return () => clearInterval(streamRef.current);
  }, [outputs.publisher?.content, outputs.editor?.final_content, outputs.writer?.content]);

  const isTabEnabled = (stage) => {
    const status = agentStatus[stage];
    return status === 'done' || status === 'revision';
  };

  const handleDownload = () => {
    const content = getFinalContent();
    if (!content) return;
    const topic = topicData?.topic || 'content';
    const ts = Date.now();
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${topic}-${ts}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = async () => {
    const content = getFinalContent();
    if (!content) return;
    await navigator.clipboard.writeText(content);
    setCopyDone(true);
    setTimeout(() => setCopyDone(false), 2000);
  };

  const isDone = agentStatus.publisher === 'done';

  return (
    <div className="glass-card flex flex-col h-full" style={{ minHeight: 0 }}>
      {/* Tab bar */}
      <div className="flex border-b" style={{ borderColor: 'rgba(0,212,255,0.1)' }}>
        {TABS.map((tab) => {
          const enabled = isTabEnabled(tab.stage);
          return (
            <button
              key={tab.key}
              onClick={() => enabled && setActiveTab(tab.key)}
              className="flex-1 py-3 text-xs tracking-widest transition-all"
              style={{
                fontFamily: 'Orbitron',
                color: !enabled
                  ? 'rgba(255,255,255,0.15)'
                  : activeTab === tab.key
                  ? '#00d4ff'
                  : 'rgba(255,255,255,0.4)',
                borderBottom: activeTab === tab.key ? '2px solid #00d4ff' : '2px solid transparent',
                cursor: enabled ? 'pointer' : 'not-allowed',
                background: 'transparent',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-y-auto p-5" style={{ minHeight: 0 }}>
        {/* Topic tab */}
        {activeTab === 'topic' && topicData && (
          <div className="flex flex-col gap-4">
            <div>
              <p className="text-xs tracking-widest mb-1" style={{ color: '#00d4ff', fontFamily: 'Orbitron' }}>TOPIC</p>
              <p className="text-base font-bold" style={{ color: '#e0e0e0' }}>{topicData.topic}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest mb-1" style={{ color: '#00d4ff', fontFamily: 'Orbitron' }}>ANGLE</p>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>{topicData.angle}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest mb-1" style={{ color: '#00d4ff', fontFamily: 'Orbitron' }}>TARGET AUDIENCE</p>
              <p className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>{topicData.target_audience}</p>
            </div>
            {topicData.keywords?.length > 0 && (
              <div>
                <p className="text-xs tracking-widest mb-2" style={{ color: '#00d4ff', fontFamily: 'Orbitron' }}>KEYWORDS</p>
                <div className="flex flex-wrap gap-2">
                  {topicData.keywords.map((kw, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 text-xs rounded"
                      style={{
                        background: 'rgba(0,212,255,0.1)',
                        border: '1px solid rgba(0,212,255,0.3)',
                        color: '#00d4ff',
                        fontFamily: 'JetBrains Mono',
                      }}
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {topicData.outline?.length > 0 && (
              <div>
                <p className="text-xs tracking-widest mb-2" style={{ color: '#00d4ff', fontFamily: 'Orbitron' }}>OUTLINE</p>
                <ol className="flex flex-col gap-1">
                  {topicData.outline.map((item, i) => (
                    <li key={i} className="flex gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                      <span style={{ color: '#00d4ff', minWidth: '20px' }}>{i + 1}.</span>
                      {item}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {/* Writer tab */}
        {activeTab === 'writer' && writerData && (
          <div className="flex flex-col gap-3">
            <p className="font-bold text-base" style={{ color: '#e0e0e0' }}>{writerData.title}</p>
            <div className="flex gap-4 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
              <span>{writerData.word_count} 字</span>
            </div>
            {writerData.summary && (
              <div
                className="p-3 rounded text-sm"
                style={{
                  background: 'rgba(0,212,255,0.05)',
                  border: '1px solid rgba(0,212,255,0.15)',
                  color: 'rgba(255,255,255,0.6)',
                  fontFamily: 'JetBrains Mono',
                  lineHeight: '1.6',
                }}
              >
                {writerData.summary}
              </div>
            )}
            <div
              className="text-sm leading-relaxed whitespace-pre-wrap"
              style={{ color: 'rgba(255,255,255,0.7)', fontFamily: 'JetBrains Mono' }}
            >
              {writerData.content}
            </div>
          </div>
        )}

        {/* Editor tab */}
        {activeTab === 'editor' && editorData && (
          <div className="flex flex-col gap-5">
            <ScoreGauge score={editorData.quality_score || 0} />
            {editorData.issues?.length > 0 && (
              <div>
                <p className="text-xs tracking-widest mb-2" style={{ color: '#ff6b35', fontFamily: 'Orbitron' }}>ISSUES</p>
                <ul className="flex flex-col gap-1">
                  {editorData.issues.map((issue, i) => (
                    <li key={i} className="flex gap-2 text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>
                      <span style={{ color: '#ff6b35' }}>▸</span>
                      {issue}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {editorData.suggestion && (
              <div>
                <p className="text-xs tracking-widest mb-2" style={{ color: '#00d4ff', fontFamily: 'Orbitron' }}>SUGGESTION</p>
                <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.6)', fontFamily: 'JetBrains Mono' }}>
                  {editorData.suggestion}
                </p>
              </div>
            )}
            <div
              className="px-3 py-2 rounded text-xs text-center"
              style={{
                background: editorData.status === 'approved' ? 'rgba(57,255,20,0.08)' : 'rgba(255,107,53,0.08)',
                border: `1px solid ${editorData.status === 'approved' ? 'rgba(57,255,20,0.3)' : 'rgba(255,107,53,0.3)'}`,
                color: editorData.status === 'approved' ? '#39ff14' : '#ff6b35',
                fontFamily: 'Orbitron',
              }}
            >
              {editorData.status === 'approved' ? '✓ APPROVED' : '↺ NEEDS REVISION'}
            </div>
          </div>
        )}

        {/* Publisher tab */}
        {activeTab === 'publisher' && publisherData && (
          <div className="flex flex-col gap-4">
            <div
              className="px-3 py-1 text-xs rounded self-start"
              style={{
                background: 'rgba(0,212,255,0.1)',
                border: '1px solid rgba(0,212,255,0.3)',
                color: '#00d4ff',
                fontFamily: 'Orbitron',
              }}
            >
              {publisherData.platform}
            </div>
            <p className="font-bold text-base" style={{ color: '#e0e0e0' }}>{publisherData.title}</p>

            {publisherData.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {publisherData.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-1 text-xs rounded"
                    style={{
                      background: 'rgba(57,255,20,0.08)',
                      border: '1px solid rgba(57,255,20,0.2)',
                      color: '#39ff14',
                      fontFamily: 'JetBrains Mono',
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {publisherData.cover_copy && (
              <div
                className="p-3 rounded text-sm"
                style={{
                  background: 'rgba(255,107,53,0.06)',
                  border: '1px solid rgba(255,107,53,0.2)',
                  color: '#ff6b35',
                  fontFamily: 'JetBrains Mono',
                }}
              >
                封面文案：{publisherData.cover_copy}
              </div>
            )}

            <div
              className="prose prose-invert max-w-none text-sm leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.75)', fontFamily: 'JetBrains Mono' }}
            >
              <ReactMarkdown>{displayedContent || publisherData.content}</ReactMarkdown>
            </div>

            {publisherData.publish_tips && (
              <div
                className="p-3 rounded text-xs leading-relaxed"
                style={{
                  background: 'rgba(0,212,255,0.04)',
                  border: '1px solid rgba(0,212,255,0.15)',
                  color: 'rgba(255,255,255,0.5)',
                  fontFamily: 'JetBrains Mono',
                }}
              >
                <span style={{ color: '#00d4ff' }}>TIP: </span>{publisherData.publish_tips}
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!outputs[activeTab] && (
          <div className="flex items-center justify-center h-full" style={{ minHeight: '200px' }}>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.2)', fontFamily: 'Orbitron' }}>
              WAITING FOR AGENT...
            </p>
          </div>
        )}
      </div>

      {/* Export buttons */}
      <div
        className="flex gap-3 p-4 border-t"
        style={{ borderColor: 'rgba(0,212,255,0.1)' }}
      >
        <button
          onClick={handleDownload}
          disabled={!isDone}
          className="flex-1 py-2 text-xs rounded border transition-all"
          style={{
            fontFamily: 'JetBrains Mono',
            borderColor: isDone ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.1)',
            color: isDone ? '#00d4ff' : 'rgba(255,255,255,0.2)',
            cursor: isDone ? 'pointer' : 'not-allowed',
            background: 'transparent',
          }}
        >
          ↓ 下载 .md
        </button>
        <button
          onClick={handleCopy}
          disabled={!isDone}
          className="flex-1 py-2 text-xs rounded border transition-all"
          style={{
            fontFamily: 'JetBrains Mono',
            borderColor: isDone ? (copyDone ? 'rgba(57,255,20,0.4)' : 'rgba(0,212,255,0.4)') : 'rgba(255,255,255,0.1)',
            color: isDone ? (copyDone ? '#39ff14' : '#00d4ff') : 'rgba(255,255,255,0.2)',
            cursor: isDone ? 'pointer' : 'not-allowed',
            background: 'transparent',
          }}
        >
          {copyDone ? '✓ 已复制' : '⎘ 复制内容'}
        </button>
      </div>
    </div>
  );
}
