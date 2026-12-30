import type { ApiAccess, ModelEntry, OllamaAccess } from "@/lib/models";

export const operatingSystems = ["macos", "linux", "windows"] as const;
export type OperatingSystem = (typeof operatingSystems)[number];

export const osLabels: Record<OperatingSystem, string> = {
  macos: "macOS",
  linux: "Linux",
  windows: "Windows",
};

export interface CommandStep {
  label: string;
  command: string;
}

const PROMPT = "Write a haiku about the sea";

export function isOperatingSystem(value: string | undefined): value is OperatingSystem {
  return (operatingSystems as readonly string[]).includes(value ?? "");
}

export function detectOperatingSystem(userAgent: string): OperatingSystem {
  if (/windows/i.test(userAgent)) return "windows";
  if (/mac os|macintosh|iphone|ipad/i.test(userAgent)) return "macos";
  if (/linux|x11/i.test(userAgent)) return "linux";
  return "macos";
}

export function ollamaInstallCommand(os: OperatingSystem): string {
  return os === "windows"
    ? "irm https://ollama.com/install.ps1 | iex"
    : "curl -fsSL https://ollama.com/install.sh | sh";
}

export function ollamaSteps(ollama: OllamaAccess, os: OperatingSystem): CommandStep[] {
  const run = `ollama run ${ollama.model} "${PROMPT}"`;
  const localApi: ApiAccess = {
    url: "http://localhost:11434/v1/chat/completions",
    model: ollama.model,
  };

  return [
    {
      label: "Install Ollama, download the model and ask",
      command: `${ollamaInstallCommand(os)}${os === "windows" ? "; " : " && "}${run}`,
    },
    { label: "Ollama already installed", command: run },
    { label: "Call it as a local API", command: apiCommand(localApi, os) },
  ];
}

function requestFor(api: ApiAccess) {
  const messages = [{ role: "user", content: PROMPT }];

  switch (api.format) {
    case "responses":
      return {
        body: { model: api.model, input: PROMPT },
        jq: 'if .output then [.output[].content[]?.text? // empty] | join("") else . end',
        powershell: "output.content.text",
      };
    case "anthropic":
      return {
        body: { model: api.model, max_tokens: 2048, messages },
        jq: "if .content then .content[].text? // empty else . end",
        powershell: "content.text",
      };
    default:
      return {
        body: { model: api.model, messages },
        // On failure, print the provider's own error instead of "null".
        jq: "(.choices[0].message.content)? // .",
        powershell: "choices[0].message.content",
      };
  }
}

/** One line that sets the key (when one is needed) and prints the model's answer. */
export function apiCommand(api: ApiAccess, os: OperatingSystem): string {
  const windows = os === "windows";

  if (api.format === "plain-url") {
    const url = `${api.url}${encodeURIComponent(PROMPT)}`;
    return windows ? `irm "${url}"` : `curl -s "${url}"`;
  }

  const variables: [string, string][] = [];
  if (api.accountEnv) variables.push([api.accountEnv, "YOUR_ACCOUNT_ID"]);
  if (api.keyEnv) variables.push([api.keyEnv, "YOUR_KEY"]);

  const reference = (name: string) => (windows ? `$($env:${name})` : `$${name}`);
  const url = api.accountEnv
    ? api.url.replace("{ACCOUNT_ID}", windows ? reference(api.accountEnv) : `\${${api.accountEnv}}`)
    : api.url;

  const headers: [string, string][] = [];
  if (api.keyEnv && api.format === "anthropic") {
    headers.push(["x-api-key", reference(api.keyEnv)], ["anthropic-version", "2023-06-01"]);
  } else if (api.keyEnv) {
    headers.push(["Authorization", `Bearer ${reference(api.keyEnv)}`]);
  }

  const { body, jq, powershell } = requestFor(api);
  const json = JSON.stringify(body);

  if (windows) {
    const setup = variables.map(([name, value]) => `$env:${name}="${value}"; `).join("");
    const headerTable =
      headers.length > 0
        ? ` -Headers @{${headers.map(([name, value]) => `"${name}"="${value}"`).join("; ")}}`
        : "";
    return `${setup}(irm "${url}" -Method Post${headerTable} -ContentType "application/json" -Body '${json}').${powershell}`;
  }

  const setup = variables.map(([name, value]) => `export ${name}="${value}"; `).join("");
  const headerFlags = headers.map(([name, value]) => ` -H "${name}: ${value}"`).join("");
  return `${setup}curl -s "${url}"${headerFlags} -H "Content-Type: application/json" -d '${json}' | jq -r '${jq}'`;
}

export function needsJq(api: ApiAccess, os: OperatingSystem): boolean {
  return os !== "windows" && api.format !== "plain-url";
}

export function hasTerminalOption(model: ModelEntry): boolean {
  return Boolean(model.ollama ?? model.api ?? model.cli);
}
