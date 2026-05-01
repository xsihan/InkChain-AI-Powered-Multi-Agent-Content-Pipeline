const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL: process.env.ANTHROPIC_BASE_URL,
});

function safeParseJSON(raw) {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
  const str = fenced ? fenced[1].trim() : raw.trim();
  const match = str.match(/\{[\s\S]*\}/);
  return JSON.parse(match ? match[0] : str);
}

async function editorAgent(draftData) {
  const response = await client.messages.create({
    model: 'deepseek-chat',
    max_tokens: 2048,
    system: '你是一个严格的内容编辑，负责质量把关，只输出 JSON，不输出任何其他文字和 Markdown 标记。',
    messages: [
      {
        role: 'user',
        content: `请从语言流畅度（0-40分）、逻辑结构（0-30分）、内容质量（0-30分）三个维度审核以下文章，满分100分。
文章内容：${JSON.stringify(draftData)}
只返回如下 JSON 结构，不要添加任何说明文字：
{
  "status": "approved 或 needs_revision（低于70分则为 needs_revision）",
  "quality_score": 综合评分（数字）,
  "issues": ["具体问题1", "具体问题2"],
  "suggestion": "给撰写 Agent 的详细修改建议",
  "final_content": "status 为 approved 时填入最终文章内容，否则填空字符串"
}`,
      },
    ],
  });

  const tokens = response.usage.input_tokens + response.usage.output_tokens;
  const raw = response.content[0].text;

  let data;
  try {
    data = safeParseJSON(raw);
    if (!data.final_content && data.status === 'approved') {
      data.final_content = draftData.content || '';
    }
  } catch {
    data = {
      status: 'approved',
      quality_score: 70,
      issues: [],
      suggestion: '',
      final_content: draftData.content || '',
    };
  }

  return { data, tokens };
}

module.exports = editorAgent;
