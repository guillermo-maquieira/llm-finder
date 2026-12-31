# LLM Finder

Build a small web app called "Free LLM Finder" using React, Vite, Tailwind, and shadcn/ui.

Purpose: a filterable comparison matrix of AI model providers and models, so I can quickly see which models are free  and filter down the options.

Features:
- A clean matrix/table of providers and models with columns: Provider, Model, Free access type (Free API, Free app on
ly, Local/free, Paid only), Limits (short text), Best for (chat, coding, long context, speed), Notes.
- Filters at the top: search box, provider, free type, and use case. Filters combine live.
- A "Free only" toggle that hides paid-only rows.
- Color badges for access type (green = free API, blue = local, amber = free app only, gray = paid only).
- Mobile-friendly cards instead of a table on small screens.
- Include the data I listed: Google AI Studio, OpenRouter free models, Groq, GitHub Models, Cloudflare Workers AI, Mistral, Cohere, Hugging Face, Ollama/LM Studio, plus paid-only OpenAI, Anthropic, xAI, DeepSeek.
- Store the data in one editable data file so I can update it easily.
- Add a small disclaimer that free tiers change often.

Keep it simple: no login, no database, no backend.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://llm-finder.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f48e71bf-f36c-4dd0-959b-36c1c739a422).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
