// Edit this file to add models, update limits, or change access types.
// Keep the access and bestFor values aligned with the lists below so filters keep working.
//
// Terminal commands are generated from these optional fields:
//   ollama  the model runs on your computer with Ollama
//   api     the model answers over the internet (leave out keyEnv when no key is needed)
//   cli     the provider has its own terminal app

/**
 * The three choices in the "Access types" filter.
 * "no-install" is one copy-paste line, with no account or API key.
 * "free-account" needs a free API key from a provider, pasted into the terminal.
 * "install" installs Ollama and downloads a model to run on your computer.
 */
export const freeAccessTypes = ["no-install", "free-account", "install"] as const;
/** "paid" is not a filter choice: the "Free only" switch shows or hides it. */
export type AccessType = (typeof freeAccessTypes)[number] | "paid";

export const useCases = ["chat", "coding", "long-context", "speed"] as const;
export type UseCase = (typeof useCases)[number];

export interface OllamaAccess {
  /** Name used by "ollama run". */
  model: string;
  size: string;
  /** Set when Ollama has a related open model rather than this exact one. */
  alternativeName?: string;
}

export interface ApiAccess {
  url: string;
  model: string;
  /** Defaults to the OpenAI-compatible chat format. */
  format?: "responses" | "anthropic" | "plain-url";
  keyEnv?: string;
  keyUrl?: string;
  /** Environment variable that replaces {ACCOUNT_ID} in the URL. */
  accountEnv?: string;
}

export interface CliAccess {
  name: string;
  note: string;
  commands: Record<"macos" | "linux" | "windows", { label: string; command: string }[]>;
}

export interface ModelEntry {
  id: string;
  provider: string;
  model: string;
  access: AccessType;
  limits: string;
  bestFor: UseCase[];
  notes: string;
  ollama?: OllamaAccess;
  api?: ApiAccess;
  cli?: CliAccess;
}

export const accessLabels: Record<AccessType, string> = {
  "no-install": "No setup ☁️",
  "free-account": "Free account ☁️",
  install: "Install once 💻",
  paid: "Paid",
};

export const accessDescriptions: Record<AccessType, string> = {
  "no-install":
    "Nothing but a copy-paste line: no installation, no account and no API key. Paste the command, press Enter and start asking. The model runs on the provider's servers, so you need internet and there are usage limits.",
  "free-account":
    "Create a free account with one of the listed providers, copy its API key, then paste that key into the terminal when the command asks. Nothing to install; the model runs online. Treat the key like a password and keep it private.",
  install:
    "Install Ollama once, then pull (download) a model and run it on your own computer. Local models need no API key and can work offline after the download. You can mix this with Free account: use Ollama locally and a free key for hosted models. A few entries use another terminal app instead; their instructions say so.",
  paid: "The provider charges for use, so you need credit or a payment method first.",
};

export const useCaseLabels: Record<UseCase, string> = {
  chat: "Chat",
  coding: "Coding",
  "long-context": "Long context",
  speed: "Speed",
};

export const useCaseDescriptions: Record<UseCase, string> = {
  chat: "Everyday questions, writing, translating and brainstorming. Start here if you are not sure.",
  coding: "Writing, explaining and fixing code, scripts and terminal commands.",
  "long-context": "Reading a lot at once, such as long documents, full transcripts or many code files.",
  speed: "Quick answers. Good for short questions and for scripts that ask many times.",
};

/** One line per provider, shown in the "Providers" guide. Every provider below needs one. */
export const providerDescriptions: Record<string, string> = {
  "Google AI Studio": "Google's Gemini models through a free key. Handles very long texts.",
  OpenRouter: "One key for models from many companies, including a changing set of free ones.",
  Groq: "Runs open models on its own chips, built for very fast answers. Not the same as Grok, which is made by xAI.",
  "Cloudflare Workers AI": "Open models on Cloudflare's network, with a free allowance every day.",
  Cohere: "Maker of the Command models. Its free trial key is for testing only.",
  NVIDIA: "The chip maker also hosts open models that you can try free with a key.",
  "Z.ai": "The company behind the GLM models. One of its smaller models is free.",
  "Kilo Gateway": "Sends your question to a free model it picks for you. No key or account.",
  TensorNet: "A small project linked to the FLOP cryptocurrency network that hosts a Qwen model. No key or account, and you don't need any crypto.",
  "AI Horde": "Volunteers lend their computers to run open models. No key or account, but answers can take a minute.",
  Pollinations: "The quickest way to try AI from a terminal: one very short command, no key or account.",
  OpenCode: "A coding assistant that lives in your terminal and includes some free models.",
  Mistral: "French AI company. Its terminal app and downloadable models are free; its API is paid.",
  Ollama: "The simplest way to download open models and run them on your own computer.",
  "LM Studio": "Another way to run models on your computer, with a desktop app and terminal commands.",
  Google: "Maker of Gemma, a family of open models you can download and keep.",
  Meta: "Maker of Llama, open models with versions small enough for most computers.",
  Qwen: "Alibaba's family of open models, including small ones that can code and read images.",
  OpenAI: "The company behind ChatGPT. GPT-OSS is free to run yourself; its other models here are paid.",
  DeepSeek: "Maker of models that show their reasoning. Free to run yourself; its API is paid.",
  Microsoft: "Maker of Phi, small models designed for modest computers.",
  IBM: "Maker of Granite, small open models that run on your computer.",
  "Hugging Face": "A huge library of community models. Free to download; its hosted service is paid.",
  Cerebras: "Very fast hosting on its own large chips. Paid after a short trial.",
  Anthropic: "The company behind Claude. Using it through the API is paid.",
  xAI: "The company behind Grok. Using it through the API is paid. Not the same as Groq.",
};

/**
 * Copy-and-paste examples for the three paths at the top of the page.
 * No-setup models need no key; free-account models need a key; install models use Ollama.
 */
export const noInstallStarters = [
  { modelId: "kilo-auto-free", company: "Kilo Gateway", hint: "Best first try: picks a free model for you" },
  { modelId: "tensornet-qwen", company: "Qwen", hint: "Chat and code: Qwen 3 14B, by TensorNet" },
  { modelId: "kilo-nemotron", company: "NVIDIA", hint: "Long texts: Nemotron, by Kilo" },
  { modelId: "kilo-solar", company: "Upstage", hint: "Everyday chat: Solar Mini, by Kilo" },
  { modelId: "horde-gemma", company: "AI Horde", hint: "No fixed limit: Gemma 4. Can take a minute" },
  { modelId: "pollinations-text", company: "Pollinations", hint: "One quick question: change the words at the end" },
];

/** Free-account examples: each one asks for an API key from its provider. */
export const accountStarters = [
  { modelId: "groq-gpt-oss-120b", company: "Groq", hint: "Fast answers: GPT-OSS 120B" },
  { modelId: "google-gemini-flash-lite", company: "Google AI Studio", hint: "Long documents: Gemini 3.5 Flash-Lite" },
  { modelId: "openrouter-free-router", company: "OpenRouter", hint: "One key: picks a free model for you" },
  { modelId: "nvidia-nemotron", company: "NVIDIA", hint: "Long context: Nemotron 3.5 Lightning" },
];

/** One local suggestion per use case, run with Ollama. */
export const installStarters = [
  { modelId: "google-gemma", company: "Google", hint: "Best for chat: Gemma 4" },
  { modelId: "qwen-local", company: "Qwen", hint: "Best for coding: Qwen 3.5 4B" },
  { modelId: "mistral-ministral", company: "Mistral", hint: "Best for long context: Ministral 3" },
  { modelId: "meta-llama", company: "Meta", hint: "Best for speed: Llama 3.2" },
];

export const limitsCheckedOn = "30 December 2026";

export const providerModels: ModelEntry[] = [
  // No key and no setup: these stay first because they are the easiest to try.
  {
    id: "kilo-auto-free",
    provider: "Kilo Gateway",
    model: "Auto Free",
    access: "no-install",
    limits: "Up to 200 requests/hour, shared by Kilo's free models; it may pause you sooner",
    bestFor: ["chat", "coding", "long-context"],
    notes: "No key or sign-up. Chooses a free model; some may log what you send.",
    api: {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "kilo-auto/free",
    },
  },
  {
    id: "kilo-nemotron",
    provider: "Kilo Gateway",
    model: "Nemotron 3.5 Lightning",
    access: "no-install",
    limits: "Up to 200 requests/hour, shared by Kilo's free models; it may pause you sooner",
    bestFor: ["chat", "long-context", "speed"],
    notes: "NVIDIA model with a 1M-token context. No key or sign-up. Free Kilo models may log what you send.",
    api: {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "nvidia/nemotron-3.5-lightning:free",
    },
    ollama: {
      model: "nemotron-3.5-lightning",
      size: "19 GB or more",
    },
  },
  {
    id: "kilo-solar",
    provider: "Kilo Gateway",
    model: "Solar Mini 4.5",
    access: "no-install",
    limits: "Up to 200 requests/hour, shared by Kilo's free models; it may pause you sooner",
    bestFor: ["chat"],
    notes: "Compact model from Upstage. No key or sign-up. Free Kilo models may log what you send.",
    api: {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "upstage/solar-mini-4-5-free",
    },
  },
  {
    id: "kilo-flint",
    provider: "Kilo Gateway",
    model: "Flint 1.1",
    access: "no-install",
    limits: "Up to 200 requests/hour, shared by Kilo's free models; it may pause you sooner",
    bestFor: ["chat"],
    notes: "Model from Recursive. No key or sign-up. Free Kilo models may log what you send.",
    api: {
      url: "https://api.kilo.ai/api/gateway/chat/completions",
      model: "recursive/flint-v1.1:free",
    },
  },
  {
    id: "tensornet-qwen",
    provider: "TensorNet",
    model: "Qwen 3 14B",
    access: "no-install",
    limits: "6 requests/min",
    bestFor: ["chat", "coding"],
    notes: "No key or sign-up. Hosted by a small crypto-network project, so it may come and go.",
    api: {
      url: "https://api.tensornet.app/v1/chat/completions",
      model: "qwen/qwen3-14b",
    },
    ollama: {
      model: "qwen3:14b",
      size: "9.3 GB",
    },
  },
  {
    id: "horde-gemma",
    provider: "AI Horde",
    model: "Gemma 4 E4B",
    access: "no-install",
    limits: "No fixed limit; you wait in a queue",
    bestFor: ["chat"],
    notes: "No key or sign-up. Runs on volunteers' computers, so never send anything private.",
    api: {
      url: "https://oai.aihorde.net/v1/chat/completions",
      model: "koboldcpp/gemma-4-E4B-it",
    },
    ollama: {
      model: "gemma4",
      size: "9.6 GB",
    },
  },
  {
    id: "horde-llama",
    provider: "AI Horde",
    model: "Llama 3.2 3B",
    access: "no-install",
    limits: "No fixed limit; you wait in a queue",
    bestFor: ["chat"],
    notes: "No key or sign-up. Runs on volunteers' computers, so never send anything private.",
    api: {
      url: "https://oai.aihorde.net/v1/chat/completions",
      model: "koboldcpp/Llama-3.2-3B-Instruct",
    },
    ollama: {
      model: "llama3.2",
      size: "2.0 GB",
    },
  },
  {
    id: "pollinations-text",
    provider: "Pollinations",
    model: "Nemotron 3.5 Lightning",
    access: "no-install",
    limits: "30 replies/day, one every 45 seconds",
    bestFor: ["chat", "speed"],
    notes: "No key or sign-up. The shortest command here, best for quick questions.",
    api: {
      url: "https://text.pollinations.ai/",
      model: "nemotron-3.5-lightning",
      format: "plain-url",
    },
    ollama: {
      model: "nemotron-3.5-lightning",
      size: "19 GB or more",
    },
  },

  // Free with a key, local tools, then paid.
  {
    id: "google-gemini-hydrogen",
    provider: "Google AI Studio",
    model: "Gemini 4 Hydrogen",
    access: "free-account",
    limits: "Free tier; your exact quota is shown in AI Studio",
    bestFor: ["chat", "coding", "long-context"],
    notes: "1M-token context. Free-tier content may be used to improve Google products.",
    api: {
      url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      model: "gemini-4-hydrogen",
      keyEnv: "GEMINI_API_KEY",
      keyUrl: "https://aistudio.google.com/apikey",
    },
    ollama: {
      model: "gemma4",
      size: "9.6 GB",
      alternativeName: "Gemma 4",
    },
  },
  {
    id: "google-gemini-helium",
    provider: "Google AI Studio",
    model: "Gemini Helium",
    access: "free-account",
    limits: "Free tier; your exact quota is shown in AI Studio",
    bestFor: ["chat", "coding", "long-context"],
    notes: "Strong everyday model with adjustable thinking. Free-tier content may be used to improve Google products.",
    api: {
      url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      model: "gemini-helium",
      keyEnv: "GEMINI_API_KEY",
      keyUrl: "https://aistudio.google.com/apikey",
    },
    ollama: {
      model: "gemma4",
      size: "9.6 GB",
      alternativeName: "Gemma 4",
    },
  },
  {
    id: "google-gemini-flash-lite",
    provider: "Google AI Studio",
    model: "Gemini 3.5 Flash-Lite",
    access: "free-account",
    limits: "Free tier; your exact quota is shown in AI Studio",
    bestFor: ["chat", "long-context", "speed"],
    notes: "Google's fastest general model, suited to summaries and translation.",
    api: {
      url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      model: "gemini-3.5-flash-lite",
      keyEnv: "GEMINI_API_KEY",
      keyUrl: "https://aistudio.google.com/apikey",
    },
    ollama: {
      model: "gemma4",
      size: "9.6 GB",
      alternativeName: "Gemma 4",
    },
  },
  {
    id: "openrouter-free-router",
    provider: "OpenRouter",
    model: "Free models router",
    access: "free-account",
    limits: "20 requests/min, 50/day (1,000/day after buying $10 credit)",
    bestFor: ["chat", "coding"],
    notes: "Picks an available free model for you, so the command keeps working as the list changes.",
    api: {
      url: "https://openrouter.ai/api/v1/chat/completions",
      model: "openrouter/free",
      keyEnv: "OPENROUTER_API_KEY",
      keyUrl: "https://openrouter.ai/settings/keys",
    },
  },
  {
    id: "openrouter-gemma",
    provider: "OpenRouter",
    model: "Gemma 4 31B (free)",
    access: "free-account",
    limits: "20 requests/min, 50/day (1,000/day after buying $10 credit)",
    bestFor: ["chat", "long-context"],
    notes: "Open Google model with a 262K-token context.",
    api: {
      url: "https://openrouter.ai/api/v1/chat/completions",
      model: "google/gemma-4-31b-it:free",
      keyEnv: "OPENROUTER_API_KEY",
      keyUrl: "https://openrouter.ai/settings/keys",
    },
    ollama: {
      model: "gemma4:31b",
      size: "about 20 GB",
    },
  },
  {
    id: "openrouter-glm",
    provider: "OpenRouter",
    model: "GLM-5.3 (free)",
    access: "free-account",
    limits: "20 requests/min, 50/day (1,000/day after buying $10 credit)",
    bestFor: ["chat", "coding", "long-context"],
    notes: "1M-token context. Free listings can be withdrawn at any time.",
    api: {
      url: "https://openrouter.ai/api/v1/chat/completions",
      model: "z-ai/glm-5.3:free",
      keyEnv: "OPENROUTER_API_KEY",
      keyUrl: "https://openrouter.ai/settings/keys",
    },
  },
  {
    id: "groq-gpt-oss-120b",
    provider: "Groq",
    model: "GPT-OSS 120B",
    access: "free-account",
    limits: "10 requests/min, 100/day, 200K tokens/day",
    bestFor: ["chat", "coding", "speed"],
    notes: "Very fast hosting of an open OpenAI model. Running it yourself needs a workstation.",
    api: {
      url: "https://api.groq.com/openai/v1/chat/completions",
      model: "openai/gpt-oss-120b",
      keyEnv: "GROQ_API_KEY",
      keyUrl: "https://console.groq.com/keys",
    },
    ollama: {
      model: "gpt-oss:120b",
      size: "65 GB",
    },
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "Groq",
    model: "GPT-OSS 20B",
    access: "free-account",
    limits: "10 requests/min, 100/day, 200K tokens/day",
    bestFor: ["chat", "speed"],
    notes: "The lighter GPT-OSS model, also practical on a good laptop.",
    api: {
      url: "https://api.groq.com/openai/v1/chat/completions",
      model: "openai/gpt-oss-20b",
      keyEnv: "GROQ_API_KEY",
      keyUrl: "https://console.groq.com/keys",
    },
    ollama: {
      model: "gpt-oss:20b",
      size: "14 GB",
    },
  },
  {
    id: "groq-qwen",
    provider: "Groq",
    model: "Qwen 3.8 27B",
    access: "free-account",
    limits: "10 requests/min, 100/day, 200K tokens/day",
    bestFor: ["chat", "coding", "speed"],
    notes: "Reads images as well as text.",
    api: {
      url: "https://api.groq.com/openai/v1/chat/completions",
      model: "qwen/qwen3.8-27b",
      keyEnv: "GROQ_API_KEY",
      keyUrl: "https://console.groq.com/keys",
    },
    ollama: {
      model: "qwen3.8:27b",
      size: "18 GB",
    },
  },
  {
    id: "cloudflare-gpt-oss",
    provider: "Cloudflare Workers AI",
    model: "GPT-OSS 20B",
    access: "free-account",
    limits: "10,000 Neurons/day, shared across models",
    bestFor: ["chat", "speed"],
    notes: "Needs your account ID and an API token. Some newer models require a paid plan.",
    api: {
      url: "https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/v1/chat/completions",
      model: "@cf/openai/gpt-oss-20b",
      accountEnv: "CLOUDFLARE_ACCOUNT_ID",
      keyEnv: "CLOUDFLARE_API_TOKEN",
      keyUrl: "https://dash.cloudflare.com/profile/api-tokens",
    },
    ollama: {
      model: "gpt-oss:20b",
      size: "14 GB",
    },
  },
  {
    id: "cloudflare-llama",
    provider: "Cloudflare Workers AI",
    model: "Llama 3.3 70B Fast",
    access: "free-account",
    limits: "10,000 Neurons/day, shared across models",
    bestFor: ["chat", "coding"],
    notes: "Needs your account ID and an API token.",
    api: {
      url: "https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/v1/chat/completions",
      model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      accountEnv: "CLOUDFLARE_ACCOUNT_ID",
      keyEnv: "CLOUDFLARE_API_TOKEN",
      keyUrl: "https://dash.cloudflare.com/profile/api-tokens",
    },
    ollama: {
      model: "llama3.3",
      size: "43 GB",
    },
  },
  {
    id: "cohere-command-a-plus",
    provider: "Cohere",
    model: "Command A+",
    access: "free-account",
    limits: "20 requests/min, 1,000 calls/month",
    bestFor: ["chat"],
    notes: "Free trial key for evaluation, not for production or commercial use.",
    api: {
      url: "https://api.cohere.com/compatibility/v1/chat/completions",
      model: "command-a-plus-05-2026",
      keyEnv: "COHERE_API_KEY",
      keyUrl: "https://dashboard.cohere.com/api-keys",
    },
    ollama: {
      model: "command-r7b",
      size: "5.1 GB",
      alternativeName: "Command R7B",
    },
  },
  {
    id: "cohere-north-mini-code",
    provider: "Cohere",
    model: "North Mini Code",
    access: "free-account",
    limits: "20 requests/min, 1,000 calls/month on a trial key",
    bestFor: ["coding", "speed"],
    notes: "Small coding model from Cohere. Trial keys are for evaluation only.",
    api: {
      url: "https://api.cohere.com/compatibility/v1/chat/completions",
      model: "north-mini-code-1-0",
      keyEnv: "COHERE_API_KEY",
      keyUrl: "https://dashboard.cohere.com/api-keys",
    },
  },
  {
    id: "nvidia-nemotron",
    provider: "NVIDIA",
    model: "Nemotron 3.5 Lightning",
    access: "free-account",
    limits: "Up to 40 requests/min for most models",
    bestFor: ["chat", "long-context", "speed"],
    notes: "Free for prototyping, not production. Open model with a 1M-token context.",
    api: {
      url: "https://integrate.api.nvidia.com/v1/chat/completions",
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",
      keyEnv: "NVIDIA_API_KEY",
      keyUrl: "https://build.nvidia.com/settings/api-keys",
    },
    ollama: {
      model: "nemotron-3.5-lightning",
      size: "19 GB or more",
    },
  },
  {
    id: "nvidia-glm-flash",
    provider: "NVIDIA",
    model: "GLM-5.3-Flash",
    access: "free-account",
    limits: "Up to 40 requests/min for most models",
    bestFor: ["chat", "coding", "long-context"],
    notes: "Hosted by NVIDIA for free prototyping, not production.",
    api: {
      url: "https://integrate.api.nvidia.com/v1/chat/completions",
      model: "z-ai/glm-5.3-flash",
      keyEnv: "NVIDIA_API_KEY",
      keyUrl: "https://build.nvidia.com/settings/api-keys",
    },
  },
  {
    id: "zai-glm-flash",
    provider: "Z.ai",
    model: "GLM-4.7-Flash",
    access: "free-account",
    limits: "Free of charge; no token cap published",
    bestFor: ["chat", "coding"],
    notes: "Listed as free for both input and output. Newer GLM models are paid.",
    api: {
      url: "https://api.z.ai/api/paas/v4/chat/completions",
      model: "glm-4.7-flash",
      keyEnv: "ZAI_API_KEY",
      keyUrl: "https://z.ai/manage-apikey/apikey-list",
    },
    ollama: {
      model: "glm-4.7-flash",
      size: "19 GB",
    },
  },
  {
    id: "opencode-free",
    provider: "OpenCode",
    model: "Big Pickle & other free models",
    access: "install",
    limits: "Daily allowance; exact number not published",
    bestFor: ["coding"],
    notes: "Coding assistant for the terminal. No account needed for its free models, which may use your data to improve.",
    cli: {
      name: "OpenCode",
      note: "Runs in your terminal without an account.",
      commands: {
        macos: [
          {
            label: "Install and ask",
            command: "curl -fsSL https://opencode.ai/v2/install | bash && ~/.opencode/bin/opencode run -m opencode/big-pickle \"Write a haiku about the sea\"",
          },
          {
            label: "OpenCode already installed",
            command: "opencode run -m opencode/big-pickle \"Write a haiku about the sea\"",
          },
        ],
        linux: [
          {
            label: "Install and ask",
            command: "curl -fsSL https://opencode.ai/v2/install | bash && ~/.opencode/bin/opencode run -m opencode/big-pickle \"Write a haiku about the sea\"",
          },
          {
            label: "OpenCode already installed",
            command: "opencode run -m opencode/big-pickle \"Write a haiku about the sea\"",
          },
        ],
        windows: [
          {
            label: "Install",
            command: "winget install --id Anomaly.OpenCode --exact",
          },
          {
            label: "Ask, in a new terminal window",
            command: "opencode run -m opencode/big-pickle \"Write a haiku about the sea\"",
          },
        ],
      },
    },
  },
  {
    id: "mistral-vibe",
    provider: "Mistral",
    model: "Vibe (formerly Le Chat)",
    access: "install",
    limits: "Limited messages and coding sessions; no free API",
    bestFor: ["chat", "coding"],
    notes: "Free app with its own terminal version. A Mistral account is required.",
    cli: {
      name: "Mistral Vibe",
      note: "You sign in to a Mistral account the first time you run it.",
      commands: {
        macos: [
          {
            label: "Install",
            command: "curl -LsSf https://mistral.ai/vibe/install.sh | bash",
          },
          {
            label: "Start it once to sign in",
            command: "vibe",
          },
          {
            label: "Ask",
            command: "vibe --prompt \"Write a haiku about the sea\"",
          },
        ],
        linux: [
          {
            label: "Install",
            command: "curl -LsSf https://mistral.ai/vibe/install.sh | bash",
          },
          {
            label: "Start it once to sign in",
            command: "vibe",
          },
          {
            label: "Ask",
            command: "vibe --prompt \"Write a haiku about the sea\"",
          },
        ],
        windows: [
          {
            label: "Install uv, which Vibe needs",
            command: "powershell -ExecutionPolicy ByPass -c \"irm https://astral.sh/uv/install.ps1 | iex\"",
          },
          {
            label: "Install Vibe, in a new terminal window",
            command: "uv tool install --python 3.14 mistral-vibe",
          },
          {
            label: "Start it once to sign in",
            command: "vibe",
          },
          {
            label: "Ask",
            command: "vibe --prompt \"Write a haiku about the sea\"",
          },
        ],
      },
    },
    ollama: {
      model: "ministral-3",
      size: "6.0 GB",
      alternativeName: "Ministral 3",
    },
  },
  {
    id: "ollama-library",
    provider: "Ollama",
    model: "Open model library",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "coding", "speed"],
    notes: "Runs open models privately and offline once downloaded. Starts here with a small 2 GB model.",
    ollama: {
      model: "llama3.2",
      size: "2.0 GB",
    },
  },
  {
    id: "lm-studio",
    provider: "LM Studio",
    model: "Open model library",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "coding"],
    notes: "Desktop app that also installs as a terminal-only tool. You pick a model from its suggestions.",
    cli: {
      name: "LM Studio",
      note: "Downloads a suggested model, then opens a chat in the terminal.",
      commands: {
        macos: [
          {
            label: "Install, pick a model and chat",
            command: "curl -fsSL https://lmstudio.ai/install.sh | bash && export PATH=\"$HOME/.lmstudio/bin:$PATH\" && lms daemon up && lms get && lms chat",
          },
        ],
        linux: [
          {
            label: "Install, pick a model and chat",
            command: "curl -fsSL https://lmstudio.ai/install.sh | bash && export PATH=\"$HOME/.lmstudio/bin:$PATH\" && lms daemon up && lms get && lms chat",
          },
        ],
        windows: [
          {
            label: "Install, pick a model and chat",
            command: "irm https://lmstudio.ai/install.ps1 | iex; $env:PATH=\"$HOME\\.lmstudio\\bin;$env:PATH\"; lms daemon up; lms get; lms chat",
          },
        ],
      },
    },
  },
  {
    id: "google-gemma",
    provider: "Google",
    model: "Gemma 4",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "long-context"],
    notes: "Understands text and images. A good first choice for a recent laptop.",
    ollama: {
      model: "gemma4",
      size: "9.6 GB",
    },
  },
  {
    id: "meta-llama",
    provider: "Meta",
    model: "Llama 3.2 3B",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "speed"],
    notes: "Small enough for most computers.",
    ollama: {
      model: "llama3.2",
      size: "2.0 GB",
    },
  },
  {
    id: "qwen-local",
    provider: "Qwen",
    model: "Qwen 3.5 4B",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "coding", "long-context"],
    notes: "Compact model that reads images, with a 256K-token context.",
    ollama: {
      model: "qwen3.5:4b",
      size: "3.3 GB",
    },
  },
  {
    id: "openai-gpt-oss",
    provider: "OpenAI",
    model: "GPT-OSS 20B",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "coding"],
    notes: "OpenAI's open model, free to run on your own computer.",
    ollama: {
      model: "gpt-oss:20b",
      size: "14 GB",
    },
  },
  {
    id: "mistral-ministral",
    provider: "Mistral",
    model: "Ministral 3 8B",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "long-context"],
    notes: "Reads images, with a 256K-token context.",
    ollama: {
      model: "ministral-3:8b",
      size: "6.0 GB",
    },
  },
  {
    id: "mistral-devstral",
    provider: "Mistral",
    model: "Devstral Small 2",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["coding", "long-context"],
    notes: "Built for coding tasks across several files.",
    ollama: {
      model: "devstral-small-2",
      size: "15 GB",
    },
  },
  {
    id: "deepseek-r1",
    provider: "DeepSeek",
    model: "DeepSeek-R1 8B",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "coding"],
    notes: "Shows its reasoning before it answers.",
    ollama: {
      model: "deepseek-r1:8b",
      size: "5.2 GB",
    },
  },
  {
    id: "microsoft-phi",
    provider: "Microsoft",
    model: "Phi-4-mini",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "speed"],
    notes: "Lightweight model for modest hardware.",
    ollama: {
      model: "phi4-mini",
      size: "2.5 GB",
    },
  },
  {
    id: "ibm-granite",
    provider: "IBM",
    model: "Granite 4",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "speed"],
    notes: "Small model with a 128K-token context.",
    ollama: {
      model: "granite4",
      size: "2.1 GB",
    },
  },
  {
    id: "hugging-face-local",
    provider: "Hugging Face",
    model: "Community GGUF models",
    access: "install",
    limits: "Your hardware only; no usage caps",
    bestFor: ["chat", "coding"],
    notes: "Ollama can run GGUF models straight from Hugging Face. Swap in any repository name.",
    ollama: {
      model: "hf.co/bartowski/Llama-3.2-3B-Instruct-GGUF",
      size: "about 2 GB",
    },
  },
  {
    id: "hugging-face-hosted",
    provider: "Hugging Face",
    model: "Inference Providers",
    access: "paid",
    limits: "Free accounts must buy credits",
    bestFor: ["chat", "coding"],
    notes: "Hosted access to 200+ open models. PRO accounts include $2 of credit a month.",
    api: {
      url: "https://router.huggingface.co/v1/chat/completions",
      model: "openai/gpt-oss-20b",
      keyEnv: "HF_TOKEN",
      keyUrl: "https://huggingface.co/settings/tokens",
    },
    ollama: {
      model: "gpt-oss:20b",
      size: "14 GB",
    },
  },
  {
    id: "mistral-api",
    provider: "Mistral",
    model: "Mistral Small API",
    access: "paid",
    limits: "Prepaid credits or a paid plan",
    bestFor: ["chat", "coding"],
    notes: "Free mode no longer includes API usage.",
    api: {
      url: "https://api.mistral.ai/v1/chat/completions",
      model: "mistral-small-latest",
      keyEnv: "MISTRAL_API_KEY",
      keyUrl: "https://console.mistral.ai/api-keys",
    },
    ollama: {
      model: "mistral-small3.2",
      size: "15 GB",
      alternativeName: "Mistral Small 3.2",
    },
  },
  {
    id: "cerebras-gpt-oss",
    provider: "Cerebras",
    model: "GPT-OSS 120B",
    access: "paid",
    limits: "$5 trial for 30 days; payment method required",
    bestFor: ["chat", "coding", "speed"],
    notes: "Extremely fast. There is no permanent free tier.",
    api: {
      url: "https://api.cerebras.ai/v1/chat/completions",
      model: "gpt-oss-120b",
      keyEnv: "CEREBRAS_API_KEY",
      keyUrl: "https://cloud.cerebras.ai",
    },
    ollama: {
      model: "gpt-oss:120b",
      size: "65 GB",
    },
  },
  {
    id: "openai-gpt",
    provider: "OpenAI",
    model: "GPT-6 Luna / GPT-6.2 Sol",
    access: "paid",
    limits: "Usage-based API pricing",
    bestFor: ["chat", "coding", "long-context"],
    notes: "The API is paid; ChatGPT plans are separate. The command uses Luna, the cheapest.",
    api: {
      url: "https://api.openai.com/v1/responses",
      model: "gpt-6-luna",
      format: "responses",
      keyEnv: "OPENAI_API_KEY",
      keyUrl: "https://platform.openai.com/api-keys",
    },
    ollama: {
      model: "gpt-oss:20b",
      size: "14 GB",
      alternativeName: "GPT-OSS 20B",
    },
  },
  {
    id: "anthropic-claude",
    provider: "Anthropic",
    model: "Claude Haiku 5.5 / Sonnet 5.6",
    access: "paid",
    limits: "Usage-based API pricing",
    bestFor: ["chat", "coding", "long-context"],
    notes: "The API is paid; Claude app plans are separate. The command uses Haiku, the cheapest.",
    api: {
      url: "https://api.anthropic.com/v1/messages",
      model: "claude-haiku-5-5",
      format: "anthropic",
      keyEnv: "ANTHROPIC_API_KEY",
      keyUrl: "https://platform.claude.com/settings/keys",
    },
  },
  {
    id: "xai-grok",
    provider: "xAI",
    model: "Grok 4.7",
    access: "paid",
    limits: "Usage-based API pricing",
    bestFor: ["chat", "coding", "long-context"],
    notes: "API access is billed separately from Grok app subscriptions.",
    api: {
      url: "https://api.x.ai/v1/chat/completions",
      model: "grok-4.7",
      keyEnv: "XAI_API_KEY",
      keyUrl: "https://console.x.ai",
    },
  },
  {
    id: "deepseek-api",
    provider: "DeepSeek",
    model: "DeepSeek V4.1 Flash",
    access: "paid",
    limits: "Usage-based; balance required",
    bestFor: ["chat", "coding", "long-context"],
    notes: "Low-cost, with half-price off-peak hours. No permanent free tier.",
    api: {
      url: "https://api.deepseek.com/chat/completions",
      model: "deepseek-flash",
      keyEnv: "DEEPSEEK_API_KEY",
      keyUrl: "https://platform.deepseek.com/api_keys",
    },
    ollama: {
      model: "deepseek-r1:8b",
      size: "5.2 GB",
      alternativeName: "DeepSeek-R1 8B",
    },
  },
];

export const providers = Array.from(new Set(providerModels.map((model) => model.provider)));
