import { ProviderLogo } from "@/components/provider-logo";
import { CommandBlock, OsPicker } from "@/components/terminal-commands";
import { Button } from "@/components/ui/button";
import {
  apiCommand,
  chatCommand,
  ollamaInstallCommand,
  supportsChat,
  type OperatingSystem,
} from "@/lib/commands";
import { installStarters, noInstallStarters, providerModels, type ApiAccess, type OllamaAccess } from "@/lib/models";
import { cn } from "@/lib/utils";

const openTerminal: Record<OperatingSystem, string> = {
  macos: "Press Cmd+Space, type Terminal and press Enter.",
  linux: "Open Terminal from your apps, or press Ctrl+Alt+T on Ubuntu.",
  windows: "Press the Windows key, type PowerShell and press Enter.",
};

const starters = noInstallStarters.flatMap((starter) => {
  const api = providerModels.find((model) => model.id === starter.modelId)?.api;
  return api ? [{ ...starter, api }] : [];
});

type LocalStarter = (typeof installStarters)[number] & ({ api: ApiAccess } | { ollama: OllamaAccess });

const localStarters = installStarters.flatMap((starter): LocalStarter[] => {
  const model = providerModels.find((entry) => entry.id === starter.modelId);
  if (model?.api) return [{ ...starter, api: model.api }];
  return model?.ollama ? [{ ...starter, ollama: model.ollama }] : [];
});

// Both columns share these rows (intro, six commands, footnote), so their commands line up.
const column = "min-w-0 space-y-5 p-4 sm:p-5 md:row-span-8 md:grid md:grid-rows-subgrid md:gap-y-5 md:space-y-0";

const link = "text-primary underline underline-offset-4";

export function StartPanel({
  os,
  onOsChange,
}: {
  os: OperatingSystem;
  onOsChange: (os: OperatingSystem) => void;
}) {
  return (
    <div role="group" aria-labelledby="terminal-heading" className="mt-8 overflow-hidden rounded-lg border border-input bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted px-4 py-3 sm:px-5">
        <div>
          <h2 id="terminal-heading" className="text-sm font-semibold">
            Try it now in {os === "windows" ? "PowerShell" : "Terminal"}
          </h2>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">{openTerminal[os]}</p>
        </div>
        <OsPicker os={os} onOsChange={onOsChange} />
      </div>

      <div className="grid md:grid-cols-2 md:grid-rows-[repeat(8,auto)]">
        <section aria-labelledby="no-install-heading" className={column}>
          <div>
            <h3 id="no-install-heading" className="text-lg font-semibold text-primary">No setup</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              Nothing to install, no account, no API key. Copy one, paste it, press Enter and type your question. Press Ctrl+C to stop.
            </p>
          </div>
          {starters.map(({ modelId, company, hint, api }) => (
            <CommandBlock
              key={modelId}
              label={company}
              hint={hint}
              icon={<ProviderLogo provider={company} />}
              command={supportsChat(api) ? chatCommand(api, os) : apiCommand(api, os)}
              oneLine
            />
          ))}
          <p className="text-xs leading-5 text-muted-foreground">
            Don't send anything private: free services may keep what you type. If one is busy, try another.
          </p>
        </section>

        <section aria-labelledby="install-heading" className={cn(column, "border-t md:border-l md:border-t-0")}>
          <div>
            <h3 id="install-heading" className="text-lg font-semibold text-primary">Install once</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              One step first: install Ollama to run models privately on your own computer, or{" "}
              <a href="#api-key" className={link}>get a free API key</a> to use Groq.
            </p>
          </div>
          <CommandBlock
            label="Ollama"
            hint="Do this first, only once: installs the free tool"
            icon={<ProviderLogo provider="Ollama" />}
            command={ollamaInstallCommand(os)}
            oneLine
          />
          {localStarters.map((starter) => (
            <CommandBlock
              key={starter.modelId}
              label={starter.company}
              hint={"api" in starter ? starter.hint : `${starter.hint}, ${starter.ollama.size}`}
              icon={<ProviderLogo provider={starter.company} />}
              command={"api" in starter ? chatCommand(starter.api, os) : `ollama run ${starter.ollama.model}`}
              oneLine
            />
          ))}
          <p className="text-xs leading-5 text-muted-foreground">
            Ollama models download the first time; type /bye to stop. Groq asks for your key; press Ctrl+C to stop.
            {os === "linux" && " If Ollama says it isn't running, type ollama serve in another terminal."}
          </p>
        </section>
      </div>
    </div>
  );
}

const keyProviders = ["Groq", "Google AI Studio", "OpenRouter"].flatMap((provider) => {
  const url = providerModels.find((model) => model.provider === provider && model.api?.keyUrl)?.api?.keyUrl;
  return url ? [{ provider, url }] : [];
});

export function ApiKeyGuide({ onShowModels }: { onShowModels: (provider: string) => void }) {
  return (
    <section id="api-key" aria-labelledby="api-key-heading" className="mt-4 scroll-mt-6 rounded-lg border bg-card p-4 sm:p-5">
      <h2 id="api-key-heading" className="text-base font-semibold">Install once: how to get a free API key</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        An API key is like a password that lets your terminal use a service. Create it once, then paste it whenever a command asks.
      </p>
      <ol className="mt-4 grid gap-4 text-sm leading-6 text-muted-foreground md:grid-cols-3">
        <li>
          <span className="font-semibold text-foreground">1. Sign up.</span> Open the key page of{" "}
          {keyProviders.map(({ provider, url }, index) => (
            <span key={provider}>
              {index > 0 && (index === keyProviders.length - 1 ? " or " : ", ")}
              <a href={url} target="_blank" rel="noreferrer" className={link}>{provider}</a>
            </span>
          ))}
          .
        </li>
        <li>
          <span className="font-semibold text-foreground">2. Create the key.</span> Choose the button to create an API key, then copy it. Keep it to yourself.
        </li>
        <li>
          <span className="font-semibold text-foreground">3. Paste it when asked.</span> Open Commands on a model and copy its chat line. It asks for your key.
          <span className="mt-1 flex flex-wrap gap-x-4">
            {keyProviders.map(({ provider }) => (
              <Button key={provider} variant="link" size="sm" className="h-7 px-0" onClick={() => onShowModels(provider)}>
                {provider} models
              </Button>
            ))}
          </span>
        </li>
      </ol>
    </section>
  );
}
