# 检查报告语音播报系统

将检查报告的文本转化为标准化语音播报，患者扫码后可听报告。关键异常词预警，支持隐私保护和语速调节。解决「患者看不懂报告文字」的痛点。

## 功能特性

- **文本预处理引擎**：自动脱敏（姓名、手机号、身份证号）
- **医疗术语简化**：将专业术语转为通俗表达（50+术语映射）
- **TTS 语音合成**：基于 Edge-TTS，支持多音色和语速调节
- **异常词预警**：自动检测敏感诊断词并提醒
- **CLI 批量工具**：支持批量处理报告
- **Web 扫码界面**：患者扫码即可听报告

## 技术栈

- Node.js / TypeScript
- Edge-TTS（微软语音合成）
- Express.js
- Commander.js（CLI）

## 项目结构

```
report-tts-reader/
├── bin/
│   └── cli.js           # CLI 入口
├── src/
│   ├── text-preprocessor.ts  # 脱敏模块
│   ├── medical-terms.ts     # 术语词典
│   ├── text-segmenter.ts    # 文本分段
│   ├── tts-engine.ts        # TTS 引擎
│   ├── audio-manager.ts      # 音频管理
│   ├── config.ts            # 配置加载
│   ├── server.ts            # Web 服务器
│   ├── report-model.ts      # 数据模型
│   └── logger.ts           # 日志模块
├── public/
│   ├── index.html           # Web 界面
│   └── app.js              # 前端逻辑
├── data/
│   └── sample-reports.json  # 示例报告
├── templates/
├── package.json
├── tsconfig.json
└── .gitignore
```

## 快速开始

### 安装依赖

```bash
npm install
```

### CLI 使用

```bash
# 处理单个报告
npm start -- --report-id R001

# 批量处理
npm start -- --file data/sample-reports.json

# 选择音色和语速
npm start -- --report-id R001 --voice zh-CN-YunxiNeural --rate 20%

# 查看可用音色
npm start -- --list-voices
```

### Web 服务

```bash
# 启动开发服务器
npm run dev

# 生产构建
npm run build
npm start
```

访问 http://localhost:3000，输入报告ID即可听取语音播报。

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/report/:id` | GET | 获取报告文本（已脱敏） |
| `/api/tts/generate` | POST | 生成 TTS 音频 |
| `/api/audio/:id` | GET | 获取音频流 |
| `/api/health` | GET | 健康检查 |

## 配置

在 `.env` 文件中配置（参考 `.env.example`）：

```
PORT=3000
TTS_TIMEOUT=30000
AUDIO_EXPIRE_HOURS=24
```

## 许可

MIT License

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |