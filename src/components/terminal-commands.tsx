import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  apiCommand,
  isOperatingSystem,
  needsJq,
  ollamaSteps,
  operatingSystems,
  osLabels,
  type OperatingSystem,
} from "@/lib/commands";
import type { ModelEntry } from "@/lib/models";

interface OsPickerProps {
  os: OperatingSystem;
  onOsChange: (os: OperatingSystem) => void;
}

export function OsPicker({ os, onOsChange }: OsPickerProps) {
  return (
    <ToggleGroup
      type="single"
      value={os}
      onValueChange={(value) => {
        if (isOperatingSystem(value)) onOsChange(value);
      }}
      aria-label="Your computer"
      className="inline-flex w-fit gap-1 rounded-lg border bg-card p-1"
    >
      {operatingSystems.map((option) => (
        <ToggleGroupItem
          key={option}
          value={option}
          className="h-8 px-3 text-xs font-semibold data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
        >
          {osLabels[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function CommandBlock({ label, command }: { label: string; command: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <p className="min-w-0 text-xs font-medium text-muted-foreground">{label}</p>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 shrink-0 gap-1.5 px-2 text-xs"
          onClick={() => void copy()}
          aria-label={`Copy command: ${label}`}
        >
          {status === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">
            {status === "copied" ? "Copied" : status === "failed" ? "Select and copy" : "Copy"}
          </span>
        </Button>
      </div>
      <pre className="whitespace-pre-wrap rounded-md border bg-terminal px-3.5 py-3 font-mono text-xs leading-5 text-terminal-foreground [overflow-wrap:anywhere]">
        <span className="select-none text-muted-foreground" aria-hidden="true">$ </span>
        <code>{command}</code>
      </pre>
    </div>
  );
}

export function ModelCommands({
  model,
  os,
  onOsChange,
}: OsPickerProps & { model: ModelEntry }) {
  const { ollama, api, cli } = model;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">Use {model.model} from the terminal</p>
        <OsPicker os={os} onOsChange={onOsChange} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {cli && (
          <section className="min-w-0 space-y-3" aria-label={`${cli.name} terminal app`}>
            <div>
              <h4 className="text-sm font-semibold">{cli.name} terminal app</h4>
              <p className="mt-1 text-sm text-muted-foreground">{cli.note}</p>
            </div>
            {cli.commands[os].map((step) => (
              <CommandBlock key={step.label} {...step} />
            ))}
          </section>
        )}

        {api && (
          <section className="min-w-0 space-y-3" aria-label="Over the internet (API)">
            <div>
              <h4 className="text-sm font-semibold">Over the internet (API)</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {api.keyEnv ? (
                  <>
                    Get a key once from{" "}
                    <a
                      href={api.keyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {model.provider}
                    </a>
                    , then replace YOUR_KEY{api.accountEnv ? " and YOUR_ACCOUNT_ID" : ""}.
                  </>
                ) : (
                  "Nothing to install and no key needed. Paste it and go."
                )}
              </p>
            </div>
            <CommandBlock label="Ask a question" command={apiCommand(api, os)} />
            {needsJq(api, os) && (
              <p className="text-xs leading-5 text-muted-foreground">
                Uses jq to show only the answer. If it is missing, run{" "}
                <code className="font-mono text-foreground">
                  {os === "macos" ? "brew install jq" : "sudo apt install jq"}
                </code>
                {os === "linux" && " (Debian and Ubuntu)"}.
              </p>
            )}
          </section>
        )}

        <section className="min-w-0 space-y-3" aria-label="On your computer (Ollama)">
          <div>
            <h4 className="text-sm font-semibold">On your computer (Ollama)</h4>
            <p className="mt-1 text-sm text-muted-foreground">
              {ollama
                ? ollama.alternativeName
                  ? `${model.model} can't be run locally with Ollama. The closest open option is ${ollama.alternativeName} (${ollama.size} download).`
                  : `Free and private. ${ollama.size} download; plan for at least that much free memory.`
                : cli
                  ? "Not needed here. Use the terminal app above."
                  : `No local Ollama version of ${model.model} is listed here. Use the API instead.`}
            </p>
          </div>
          {ollama && ollamaSteps(ollama, os).map((step) => <CommandBlock key={step.label} {...step} />)}
          {ollama && os === "linux" && (
            <p className="text-xs leading-5 text-muted-foreground">
              If Ollama says it isn't running, start it with{" "}
              <code className="font-mono text-foreground">ollama serve</code> in another terminal.
            </p>
          )}
        </section>
      </div>

      {os === "windows" && (
        <p className="text-xs text-muted-foreground">Paste Windows commands into PowerShell, not Command Prompt.</p>
      )}
    </div>
  );
}
