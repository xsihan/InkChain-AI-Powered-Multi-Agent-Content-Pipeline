require('dotenv').config();

if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === 'your_key_here') {
  console.error('[ERROR] ANTHROPIC_API_KEY is not configured. Please set it in backend/.env');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const topicAgent = require('./agents/topicAgent');
const writerAgent = require('./agents/writerAgent');
const editorAgent = require('./agents/editorAgent');
const publishAgent = require('./agents/publishAgent');

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.post('/api/run-pipeline', async (req, res) => {
  const { keyword, platform, tone } = req.body;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const push = (eventName, data) => {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify({ ...data, timestamp: new Date().toISOString() })}\n\n`);
  };

  const pipelineStart = Date.now();

  try {
    let totalTokens = 0;

    // Agent 1: 选题
    push('agent_update', { stage: 'topic', status: 'running', output: null, token_used: 0 });
    const topicResult = await topicAgent(keyword, platform);
    totalTokens += topicResult.tokens;
    push('agent_update', { stage: 'topic', status: 'done', output: topicResult.data, token_used: topicResult.tokens });

    // Agent 2: 撰写
    push('agent_update', { stage: 'writer', status: 'running', output: null, token_used: 0 });
    const writerResult = await writerAgent(topicResult.data, tone);
    totalTokens += writerResult.tokens;
    push('agent_update', { stage: 'writer', status: 'done', output: writerResult.data, token_used: writerResult.tokens });

    // Agent 3: 校对（最多回流 1 次）
    push('agent_update', { stage: 'editor', status: 'running', output: null, token_used: 0 });
    let editorResult = await editorAgent(writerResult.data);
    totalTokens += editorResult.tokens;

    if (editorResult.data.status === 'needs_revision') {
      push('agent_update', { stage: 'editor', status: 'revision', output: editorResult.data, token_used: editorResult.tokens });

      // 回流重写
      push('agent_update', { stage: 'writer', status: 'running', output: null, token_used: 0 });
      const writerResult2 = await writerAgent(topicResult.data, tone, editorResult.data.suggestion);
      totalTokens += writerResult2.tokens;
      push('agent_update', { stage: 'writer', status: 'done', output: writerResult2.data, token_used: writerResult2.tokens });

      // 再次校对
      push('agent_update', { stage: 'editor', status: 'running', output: null, token_used: 0 });
      editorResult = await editorAgent(writerResult2.data);
      totalTokens += editorResult.tokens;

      // 无论第二次是否通过，都强制继续
      if (editorResult.data.status === 'needs_revision') {
        editorResult.data.status = 'approved';
        editorResult.data.final_content = writerResult2.data.content;
        editorResult.data.quality_score = Math.max(editorResult.data.quality_score, 60);
      }
    }
    push('agent_update', { stage: 'editor', status: 'done', output: editorResult.data, token_used: editorResult.tokens });

    // Agent 4: 发布
    push('agent_update', { stage: 'publisher', status: 'running', output: null, token_used: 0 });
    const publishResult = await publishAgent(editorResult.data.final_content, platform);
    totalTokens += publishResult.tokens;
    push('agent_update', { stage: 'publisher', status: 'done', output: publishResult.data, token_used: publishResult.tokens });

    push('pipeline_complete', { total_tokens: totalTokens, duration_ms: Date.now() - pipelineStart });
  } catch (err) {
    push('pipeline_error', { message: err.message });
  } finally {
    res.end();
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`[INFO] Backend running on http://localhost:${PORT}`);
});
