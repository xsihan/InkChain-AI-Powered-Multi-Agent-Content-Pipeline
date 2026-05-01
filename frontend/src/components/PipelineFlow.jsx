import React, { useState, useEffect, useRef } from 'react';
import AgentCard from './AgentCard';

const STAGES = ['topic', 'writer', 'editor', 'publisher'];

export default function PipelineFlow({ agents, startTimes }) {
  const [activeDot, setActiveDot] = useState(null);
  const prevAgents = useRef({});

  useEffect(() => {
    STAGES.forEach((stage, i) => {
      const prev = prevAgents.current[stage];
      const curr = agents[stage];
      if (prev !== 'done' && curr === 'done' && i < STAGES.length - 1) {
        setActiveDot(i);
        setTimeout(() => setActiveDot(null), 500);
      }
    });
    prevAgents.current = { ...agents };
  }, [agents]);

  const getElapsed = (stage) => {
    if (agents[stage] !== 'running' || !startTimes[stage]) return null;
    return Date.now() - startTimes[stage];
  };

  return (
    <div className="flex flex-col gap-0">
      {STAGES.map((stage, i) => (
        <div key={stage}>
          <AgentCard
            stage={stage}
            status={agents[stage] || 'idle'}
            tokenUsed={0}
            elapsedMs={getElapsed(stage)}
          />
          {i < STAGES.length - 1 && (
            <div
              className="relative flex flex-col items-center"
              style={{ height: '36px', marginLeft: '50%' }}
            >
              {/* Dashed line */}
              <div
                style={{
                  width: '1px',
                  height: '100%',
                  background:
                    'repeating-linear-gradient(to bottom, rgba(0,212,255,0.3) 0px, rgba(0,212,255,0.3) 4px, transparent 4px, transparent 8px)',
                }}
              />
              {/* Arrow */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  width: 0,
                  height: 0,
                  borderLeft: '4px solid transparent',
                  borderRight: '4px solid transparent',
                  borderTop: '6px solid rgba(0,212,255,0.4)',
                }}
              />
              {/* Sliding dot */}
              {activeDot === i && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#00d4ff',
                    boxShadow: '0 0 8px #00d4ff',
                    animation: 'slideDown 0.4s ease-in forwards',
                    marginLeft: '-3px',
                  }}
                />
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
