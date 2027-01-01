# NEXORA AI

**One space. Infinite possibilities.**

A free-first all-in-one AI platform concept.

## Stack
- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Lucide icons
- Vercel AI SDK + AI Gateway

## Run locally
```bash
npm install
npm run dev
```

## Live AI Chat setup
The chat API uses Vercel AI Gateway. On Vercel, the AI SDK can authenticate with the deployment's OIDC identity. For local development, create an AI Gateway API key and set `AI_GATEWAY_API_KEY` in `.env.local`.

Optional model override:
```env
NEXORA_AI_MODEL=nvidia/nemotron-3.5-lightning
```

The default model is currently promoted as free, but model availability, free-tier eligibility and rate limits can change. Verify your team's model access in AI Gateway. Never commit API keys or secrets.

## Modules
- Live AI Chat with conversation context
- Searchable tool directory
- Coming soon: Image Studio, Document Assistant, Voice Studio, Study Companion and AI Workspace

## Roadmap
1. Expand model choices and usage controls.
2. Add image generation and document workflows.
3. Add voice and learning tools.
4. Add user accounts, rate limits, saved chats and privacy controls.
