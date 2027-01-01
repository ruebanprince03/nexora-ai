# NEXORA AI

A minimal, free-to-use all-in-one AI workspace.

## AI Chat: runs on your device

The first chat module uses [WebLLM](https://github.com/mlc-ai/web-llm) and the Qwen2.5 0.5B Instruct model. Inference runs locally in the browser through WebGPU. The app does not require a hosted AI API key or Vercel AI Gateway.

### Requirements and first run
- A modern browser with WebGPU support.
- The first chat request downloads the model (approximately 1 GB of model assets; actual transfer can vary) and may take several minutes.
- Model files are cached by the browser when supported. After the initial download, inference can run without a network connection, subject to browser cache availability.
- Performance depends on the device's GPU, memory, browser, and power settings. The 0.5B model is intentionally small and is less capable than larger hosted models.
- The model is loaded only when the user first sends a message. If WebGPU is unavailable, the chat displays a compatibility error.

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deployment
Deploy on Vercel or another Next.js hosting provider. No AI provider environment variables are required for the local chat module.

## Technology
- Next.js 15, React 19, TypeScript, Tailwind CSS
- WebLLM + WebGPU
- Qwen2.5-0.5B-Instruct (MLC format)

More tools will be added in phases.
