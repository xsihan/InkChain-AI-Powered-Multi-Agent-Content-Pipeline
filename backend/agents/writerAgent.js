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

async function writerAgent(topicData, tone, suggestion) {
  const suggestionLine = suggestion
    ? `上一版本的修改意见是：${suggestion}，请针对性改进。\n`
    : '';

  const response = await client.messages.create({
    model: 'deepseek-chat',
    max_tokens: 4096,
    system: '你是一个专业的内容创作者，擅长写作有深度、有价值的文章，只输出 JSON，不输出任何其他文字和 Markdown 标记。',
    messages: [
      {
        role: 'user',
        content: `根据以下选题方案撰写一篇完整文章（800-1200字），语气为「${tone || topicData.tone || '专业严谨'}」。
${suggestionLine}选题方案：${JSON.stringify(topicData)}
只返回如下 JSON 结构，不要添加任何说明文字：
{
  "title": "文章标题",
  "content": "完整文章内容（Markdown格式，包含标题和分段）",
  "word_count": 字数（数字）,
  "summary": "100字以内的摘要"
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
    data = { title: '', content: raw, word_count: 0, summary: '' };
  }

  return { data, tokens };
}

module.exports = writerAgent;
