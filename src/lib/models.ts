// Edit this file to add models, update limits, or change access types.
// Keep the access and bestFor values aligned with the unions below so filters keep working.

export const accessTypes = ["free-api", "free-app", "local", "paid"] as const;
export type AccessType = (typeof accessTypes)[number];

export const useCases = ["chat", "coding", "long-context", "speed"] as const;
export type UseCase = (typeof useCases)[number];

export interface ModelEntry {
  id: string;
  provider: string;
  model: string;
  access: AccessType;
  limits: string;
  bestFor: UseCase[];
  notes: string;
}

export const accessLabels: Record<AccessType, string> = {
  "free-api": "Free API",
  "free-app": "Free app only",
  local: "Local / free",
  paid: "Paid only",
};

export const useCaseLabels: Record<UseCase, string> = {
  chat: "Chat",
  coding: "Coding",
  "long-context": "Long context",
  speed: "Speed",
};

export const providerModels: ModelEntry[] = [
  {
    id: "google-gemini-flash",
    provider: "Google AI Studio",
    model: "Gemini 2.5 Flash",
    access: "free-api",
    limits: "Free-tier rate limits; varies by model",
    bestFor: ["chat", "long-context", "speed"],
    notes: "Get an API key in AI Studio. Availability and quotas vary by region.",
  },
  {
    id: "google-gemini-pro",
    provider: "Google AI Studio",
    model: "Gemini 2.5 Pro",
    access: "free-api",
    limits: "Lower free-tier request and token quotas",
    bestFor: ["chat", "coding", "long-context"],
    notes: "A stronger reasoning option for experimentation before moving to paid usage.",
  },
  {
    id: "openrouter-free",
    provider: "OpenRouter",
    model: "Free models (:free)",
    access: "free-api",
    limits: "Daily request caps; per-model rate limits",
    bestFor: ["chat", "coding"],
    notes: "Filter the model list for :free. Model routing and availability can change.",
  },
  {
    id: "groq-llama-70b",
    provider: "Groq",
    model: "Llama 3.3 70B Versatile",
    access: "free-api",
    limits: "Free-tier RPM, RPD, and token limits",
    bestFor: ["chat", "coding", "speed"],
    notes: "Low-latency inference with an OpenAI-compatible API.",
  },
  {
    id: "groq-llama-8b",
    provider: "Groq",
    model: "Llama 3.1 8B Instant",
    access: "free-api",
    limits: "Free-tier request and token limits",
    bestFor: ["chat", "speed"],
    notes: "A lightweight choice for fast responses and simple high-volume tasks.",
  },
  {
    id: "github-gpt-mini",
    provider: "GitHub Models",
    model: "GPT-4.1 mini",
    access: "free-api",
    limits: "Rate limits vary by model and GitHub plan",
    bestFor: ["chat", "coding"],
    notes: "Try models in the playground or call them with a GitHub token.",
  },
  {
    id: "cloudflare-llama",
    provider: "Cloudflare Workers AI",
    model: "Llama 3.1 8B Instruct",
    access: "free-api",
    limits: "Daily free allocation; account required",
    bestFor: ["chat", "speed"],
    notes: "Runs on Cloudflare's network and pairs well with Workers applications.",
  },
  {
    id: "mistral-small",
    provider: "Mistral",
    model: "Mistral Small",
    access: "free-api",
    limits: "Experiment-tier limits; account required",
    bestFor: ["chat", "coding", "speed"],
    notes: "La Plateforme may offer an experiment tier with separate usage conditions.",
  },
  {
    id: "mistral-le-chat",
    provider: "Mistral",
    model: "Le Chat",
    access: "free-app",
    limits: "App usage limits; no free API included",
    bestFor: ["chat", "long-context"],
    notes: "A free web app for chatting; API access is a separate product.",
  },
  {
    id: "cohere-command-r",
    provider: "Cohere",
    model: "Command R / R+",
    access: "free-api",
    limits: "Trial-key rate limits; evaluation use",
    bestFor: ["chat", "long-context"],
    notes: "Trial keys are for testing. Production usage generally requires a paid plan.",
  },
  {
    id: "hugging-face-hosted",
    provider: "Hugging Face",
    model: "Hosted open models",
    access: "free-api",
    limits: "Monthly free credits; availability varies",
    bestFor: ["chat", "coding"],
    notes: "Free credits apply to supported Inference Providers and models.",
  },
  {
    id: "ollama-lm-studio",
    provider: "Ollama / LM Studio",
    model: "Llama, Qwen, Mistral & more",
    access: "local",
    limits: "Uses your hardware; no hosted API fees",
    bestFor: ["chat", "coding", "speed"],
    notes: "Run compatible open models locally. Memory and disk needs depend on the model.",
  },
  {
    id: "openai-gpt",
    provider: "OpenAI",
    model: "GPT-4.1 / GPT-4o",
    access: "paid",
    limits: "Usage-based API pricing",
    bestFor: ["chat", "coding", "long-context"],
    notes: "The API is paid. ChatGPT app plans and limits are separate.",
  },
  {
    id: "anthropic-claude",
    provider: "Anthropic",
    model: "Claude Sonnet",
    access: "paid",
    limits: "Usage-based API pricing",
    bestFor: ["chat", "coding", "long-context"],
    notes: "The API is paid. Claude app plans and limits are separate.",
  },
  {
    id: "xai-grok",
    provider: "xAI",
    model: "Grok",
    access: "paid",
    limits: "Usage-based API pricing",
    bestFor: ["chat", "coding"],
    notes: "API access is billed separately from Grok app subscriptions.",
  },
  {
    id: "deepseek-chat-reasoner",
    provider: "DeepSeek",
    model: "DeepSeek Chat / Reasoner",
    access: "paid",
    limits: "Usage-based API pricing; balance required",
    bestFor: ["chat", "coding", "long-context"],
    notes: "Often low-cost, but the API does not have a permanent free tier.",
  },
];

export const providers = Array.from(new Set(providerModels.map((model) => model.provider)));
