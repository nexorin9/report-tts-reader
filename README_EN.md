# Check Report Text-to-Speech Reader

Convert check report text into standardized voice broadcasts. Patients can scan a code to listen to the report. Critical abnormality alerts with privacy protection and adjustable speech rate. Solves the pain point of "patients unable to understand report text."

## Features

- **Text Preprocessing Engine**: Automatic desensitization (names, phone numbers, ID numbers)
- **Medical Term Simplification**: Converts professional terminology into plain language (50+ term mappings)
- **TTS Voice Synthesis**: Based on Edge-TTS, supports multiple voices and adjustable speech rate
- **Abnormality Alerts**: Automatically detects sensitive diagnostic terms and alerts
- **CLI Batch Tool**: Supports batch processing of reports
- **Web Scan Interface**: Patients scan a code to listen to the report

## Tech Stack

- Node.js / TypeScript
- Edge-TTS (Microsoft Speech Synthesis)
- Express.js
- Commander.js (CLI)

## Project Structure

```
report-tts-reader/
├── bin/
│   └── cli.js           # CLI entry point
├── src/
│   ├── text-preprocessor.ts  # Desensitization module
│   ├── medical-terms.ts     # Medical terminology dictionary
│   ├── text-segmenter.ts    # Text segmentation
│   ├── tts-engine.ts        # TTS engine
│   ├── audio-manager.ts      # Audio management
│   ├── config.ts            # Configuration loading
│   ├── server.ts            # Web server
│   ├── report-model.ts      # Data model
│   └── logger.ts           # Logging module
├── public/
│   ├── index.html           # Web interface
│   └── app.js              # Frontend logic
├── data/
│   └── sample-reports.json  # Sample reports
├── templates/
├── package.json
├── tsconfig.json
└── .gitignore
```

## Quick Start

### Install Dependencies

```bash
npm install
```

### CLI Usage

```bash
# Process a single report
npm start -- --report-id R001

# Batch processing
npm start -- --file data/sample-reports.json

# Select voice and speech rate
npm start -- --report-id R001 --voice zh-CN-YunxiNeural --rate 20%

# List available voices
npm start -- --list-voices
```

### Web Service

```bash
# Start development server
npm run dev

# Production build
npm run build
npm start
```

Visit http://localhost:3000, enter the report ID to listen to the voice broadcast.

## API Endpoints

| Endpoint | Method | Description |
|------|------|------|
| `/api/report/:id` | GET | Get report text (desensitized) |
| `/api/tts/generate` | POST | Generate TTS audio |
| `/api/audio/:id` | GET | Get audio stream |
| `/api/health` | GET | Health check |

## Configuration

Configure in `.env` file (see `.env.example`):

```
PORT=3000
TTS_TIMEOUT=30000
AUDIO_EXPIRE_HOURS=24
```

## License

MIT License

---

## Support the Author

If you find this project helpful, feel free to buy me a coffee! ☕

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Chain | Address |
|-------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
