# CONTENT PIPELINE — 多 Agent 内容生产流水线

## 启动方式

```bash
# 1. 进入项目
cd content-pipeline

# 2. 安装后端依赖
cd backend && npm install

# 3. 配置 API Key
cp .env.example .env
# 编辑 .env，填入 ANTHROPIC_API_KEY=sk-ant-xxxxx

# 4. 启动后端（默认 3001 端口）
node server.js

# 5. 新开终端，安装前端依赖
cd ../frontend && npm install

# 6. 启动前端开发服务器（默认 5173 端口）
npm run dev

# 7. 打开浏览器
open http://localhost:5173
```

## 虚拟环境（conda）

```bash
# 激活环境
conda activate content-pipeline

# 在环境内运行后端
conda run -n content-pipeline node backend/server.js

# 在环境内运行前端
conda run -n content-pipeline npm --prefix frontend run dev
```

## 项目结构

```
content-pipeline/
├── backend/
│   ├── server.js
│   ├── agents/
│   │   ├── topicAgent.js
│   │   ├── writerAgent.js
│   │   ├── editorAgent.js
│   │   └── publishAgent.js
│   ├── .env
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── InputPanel.jsx
│   │   │   ├── PipelineFlow.jsx
│   │   │   ├── AgentCard.jsx
│   │   │   ├── ContentPreview.jsx
│   │   │   └── ScoreGauge.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```
