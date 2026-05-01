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

async function topicAgent(keyword, platform) {
  const response = await client.messages.create({
    model: 'deepseek-chat',
    max_tokens: 1024,
    system: '你是一个专业的内容选题策划师，只输出 JSON，不输出任何其他文字和 Markdown 标记。',
    messages: [
      {
        role: 'user',
        content: `根据关键词「${keyword}」，目标平台「${platform}」，生成一个选题方案。
只返回如下 JSON 结构，不要添加任何说明文字：
{
  "topic": "文章标题",
  "angle": "写作角度",
  "target_audience": "目标读者",
  "keywords": ["关键词1", "关键词2", "关键词3"],
  "tone": "文章语气",
  "outline": ["章节1", "章节2", "章节3", "章节4"]
}`,
      },
    ],
  });

  const tokens = response.usage.input_tokens + response.usage.output_tokens;
  const raw = response.content[0].text;

  let data;
  try {
    data = safeParseJSON(raw);
  } catch {
    data = { topic: keyword, angle: '', target_audience: '', keywords: [], tone: '', outline: [] };
  }

  return { data, tokens };
}

module.exports = topicAgent;
