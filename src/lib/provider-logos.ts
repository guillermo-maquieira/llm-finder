import aihorde from "@/assets/logos/aihorde.png";
import anthropic from "@/assets/logos/anthropic.svg";
import cerebras from "@/assets/logos/cerebras.svg";
import cloudflare from "@/assets/logos/cloudflare.svg";
import cohere from "@/assets/logos/cohere.svg";
import deepseek from "@/assets/logos/deepseek.svg";
import google from "@/assets/logos/google.svg";
import groq from "@/assets/logos/groq.svg";
import huggingface from "@/assets/logos/huggingface.svg";
import ibm from "@/assets/logos/ibm.svg";
import kilo from "@/assets/logos/kilo.svg";
import lmstudio from "@/assets/logos/lmstudio.svg";
import meta from "@/assets/logos/meta.svg";
import microsoft from "@/assets/logos/microsoft.svg";
import mistral from "@/assets/logos/mistral.svg";
import nvidia from "@/assets/logos/nvidia.svg";
import ollama from "@/assets/logos/ollama.svg";
import openai from "@/assets/logos/openai.svg";
import opencode from "@/assets/logos/opencode.svg";
import openrouter from "@/assets/logos/openrouter.svg";
import pollinations from "@/assets/logos/pollinations.svg";
import qwen from "@/assets/logos/qwen.svg";
import tensornet from "@/assets/logos/tensornet.svg";
import upstage from "@/assets/logos/upstage.svg";
import xai from "@/assets/logos/xai.svg";
import zai from "@/assets/logos/zai.svg";

/** Keys match the provider names in models.ts. A provider without a logo shows its initial. */
export const providerLogos: Record<string, string> = {
  "AI Horde": aihorde,
  Anthropic: anthropic,
  Cerebras: cerebras,
  "Cloudflare Workers AI": cloudflare,
  Cohere: cohere,
  DeepSeek: deepseek,
  Google: google,
  "Google AI Studio": google,
  Groq: groq,
  "Hugging Face": huggingface,
  IBM: ibm,
  "Kilo Gateway": kilo,
  "LM Studio": lmstudio,
  Meta: meta,
  Microsoft: microsoft,
  Mistral: mistral,
  NVIDIA: nvidia,
  Ollama: ollama,
  OpenAI: openai,
  OpenCode: opencode,
  OpenRouter: openrouter,
  Pollinations: pollinations,
  Qwen: qwen,
  TensorNet: tensornet,
  Upstage: upstage,
  xAI: xai,
  "Z.ai": zai,
};
