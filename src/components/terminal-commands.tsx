import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  apiCommand,
  chatCommand,
  isOperatingSystem,
  needsJq,
  ollamaSteps,
  operatingSystems,
  osLabels,
  supportsChat,
  type OperatingSystem,
} from "@/lib/commands";
import { accessLabels, type ModelEntry } from "@/lib/models";
import { cn } from "@/lib/utils";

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

export function CommandBlock({
  label,
  command,
  hint,
  icon,
  oneLine = false,
}: {
  label: string;
  command: string;
  hint?: string;
  icon?: ReactNode;
  /** Keeps a long command on one line that scrolls sideways. */
  oneLine?: boolean;
}) {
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
    <div className="flex min-w-0 flex-col justify-between">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {icon}
          <div className="min-w-0">
            <p className={cn("text-xs font-medium text-muted-foreground", hint && "text-sm font-semibold text-foreground")}>{label}</p>
            {hint && <p className="text-xs leading-5 text-muted-foreground">{hint}</p>}
          </div>
        </div>
        <Button
          variant={hint ? "default" : "ghost"}
          size="sm"
          className="h-7 shrink-0 gap-1.5 px-2 text-xs"
          onClick={() => void copy()}
          aria-label={`Copy command: ${hint ? `${label}, ${hint}` : label}`}
        >
          {status === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          <span aria-live="polite">
            {status === "copied" ? "Copied" : status === "failed" ? "Select and copy" : "Copy"}
          </span>
        </Button>
      </div>
      <pre
        tabIndex={oneLine ? 0 : undefined}
        aria-label={oneLine ? `Command: ${label}` : undefined}
        className={cn(
          "rounded-md border bg-terminal px-3.5 font-mono text-xs leading-5 text-terminal-foreground",
          oneLine ? "overflow-x-auto whitespace-pre py-2 [scrollbar-width:none]" : "whitespace-pre-wrap py-3 [overflow-wrap:anywhere]",
        )}
      >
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
  const chat = api !== undefined && supportsChat(api);
  const apiTitle = !api?.keyEnv
    ? accessLabels["no-install"]
    : model.access === "paid"
      ? "Paid API key"
      : `${accessLabels["free-account"]} (API key)`;
  const singleQuestion = api && (
    <>
      <CommandBlock label="Ask one question" command={apiCommand(api, os)} />
      {chat && api.keyEnv && <p className="text-xs leading-5 text-muted-foreground">Replace YOUR_KEY{api.accountEnv && " and YOUR_ACCOUNT_ID"} first.</p>}
      {needsJq(api, os) && (
        <p className="text-xs leading-5 text-muted-foreground">
          Uses jq to show only the answer. If it is missing, run{" "}
          <code className="font-mono text-foreground">
            {os === "macos" ? "brew install jq" : "sudo apt install jq"}
          </code>
          {os === "linux" && " (Debian and Ubuntu)"}.
        </p>
      )}
    </>
  );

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
          <section className="min-w-0 space-y-3" aria-label={apiTitle}>
            <div>
              <h4 className="text-sm font-semibold">{apiTitle}</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {api.keyEnv ? (
                  <>
                    Sign up at{" "}
                    <a
                      href={api.keyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium text-primary underline underline-offset-4"
                    >
                      {model.provider}
                    </a>
                    , create an API key and copy it.{" "}
                    {chat
                      ? `The command asks for it${api.accountEnv ? ", and for your account ID" : ""}.`
                      : "Then replace YOUR_KEY in the command."}
                  </>
                ) : (
                  "No key and no account. Paste it and go."
                )}
              </p>
            </div>
            {chat ? (
              <>
                <CommandBlock label="Start a chat" command={chatCommand(api, os)} />
                <p className="text-xs leading-5 text-muted-foreground">
                  Type a question and press Enter. Press Ctrl+C to stop.
                </p>
                <details>
                  <summary className="cursor-pointer text-xs text-muted-foreground hover:text-primary">
                    Advanced: one question, for scripts
                  </summary>
                  <div className="mt-3 space-y-3">{singleQuestion}</div>
                </details>
              </>
            ) : (
              singleQuestion
            )}
          </section>
        )}

        <section className="min-w-0 space-y-3" aria-label={`${accessLabels.install} (Ollama)`}>
          <div>
            <h4 className="text-sm font-semibold">{accessLabels.install} (Ollama)</h4>
            <p className="mt-1 text-sm text-muted-foreground">
              {ollama
                ? ollama.alternativeName
                  ? `${model.model} can't be run locally with Ollama. The closest open option is ${ollama.alternativeName} (${ollama.size} download).`
                  : `Free and private. ${ollama.size} download; plan for at least that much free memory.`
                : cli
                  ? "Not needed here. Use the terminal app above."
                  : `No local Ollama version of ${model.model} is listed here. Use the ${api?.keyEnv ? "API key" : "no-setup"} option instead.`}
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
