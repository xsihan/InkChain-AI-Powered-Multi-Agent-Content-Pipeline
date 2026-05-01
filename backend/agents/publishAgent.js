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

async function publishAgent(approvedContent, platform) {
  const response = await client.messages.create({
    model: 'deepseek-chat',
    max_tokens: 4096,
    system: '你是一个多平台内容运营专家，只输出 JSON，不输出任何其他文字和 Markdown 标记。',
    messages: [
      {
        role: 'user',
        content: `将以下文章内容适配到「${platform}」平台的发布格式和风格要求。
文章内容：${approvedContent}
只返回如下 JSON 结构，不要添加任何说明文字：
{
  "platform": "平台名称",
  "title": "适配后的标题（符合该平台风格）",
  "content": "适配后的正文（Markdown格式）",
  "tags": ["标签1", "标签2", "标签3", "标签4", "标签5"],
  "cover_copy": "封面或首图文案（30字以内）",
  "publish_tips": "该平台的发布注意事项和建议"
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
    data = {
      platform,
      title: '',
      content: approvedContent,
      tags: [],
      cover_copy: '',
      publish_tips: '',
    };
  }

  return { data, tokens };
}

module.exports = publishAgent;
