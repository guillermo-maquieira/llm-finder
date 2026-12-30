import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

import { ProviderLogo } from "@/components/provider-logo";
import { Button } from "@/components/ui/button";
import { ollamaInstallCommand, type OperatingSystem } from "@/lib/commands";
import { accessLabels } from "@/lib/models";
import { cn } from "@/lib/utils";

interface Line {
  /** "paste" appears at once, "type" letter by letter, "output" quickly, "answer" after a pause. */
  kind: "paste" | "type" | "output" | "answer";
  prompt?: string;
  text: string;
}

/** A simplified drawing of what the visitor sees outside the terminal. */
interface Picture {
  title: string;
  company?: string;
  rows: string[];
  button: string;
}

type Step = { title: string } & ({ picture: Picture } | { lines: Line[] });

interface Scene {
  name: string;
  note: string;
  /** Every scene has six steps, so the page doesn't move when they change. */
  steps: Step[];
}

const TICK_MS = 45;
const HOLD_TICKS = 90;
const PICTURE_TICKS = 65;

const openTerminal: Record<OperatingSystem, Picture> = {
  macos: { title: "Press Cmd+Space", rows: ["Terminal"], button: "Press Enter" },
  linux: { title: "Open your apps, or press Ctrl+Alt+T", rows: ["Terminal"], button: "Open" },
  windows: { title: "Press the Windows key", rows: ["PowerShell"], button: "Press Enter" },
};

/** The messages Ollama's own installer prints on each system. */
const installerOutput: Record<OperatingSystem, string[]> = {
  macos: [
    ">>> Downloading Ollama for macOS...",
    ">>> Installing Ollama to /Applications...",
    ">>> Starting Ollama...",
    ">>> Install complete. You can now run 'ollama'.",
  ],
  linux: [
    ">>> Installing ollama to /usr/local",
    ">>> Creating ollama systemd service...",
    ">>> The Ollama API is now available at 127.0.0.1:11434.",
    '>>> Install complete. Run "ollama" from the command line.',
  ],
  windows: [
    ">>> Downloading Ollama for Windows...",
    ">>> Installing Ollama...",
    ">>> Install complete. Run 'ollama' from the command line.",
  ],
};

/** Conversations recorded on 30 December 2026. Long commands and downloads are shortened. */
function scenesFor(os: OperatingSystem): Scene[] {
  const windows = os === "windows";
  const shell = windows ? "PS>" : "$";
  const terminal = windows ? "PowerShell" : "Terminal";
  const stop: Line[] = [
    { kind: "paste", prompt: "You:", text: "^C" },
    { kind: "output", prompt: shell, text: "" },
  ];

  return [
    {
      name: accessLabels["no-install"],
      note: "Nothing but a copy-paste line. A real conversation with Kilo Gateway: no installation, no account, no key.",
      steps: [
        { title: `Open ${terminal}`, picture: openTerminal[os] },
        {
          title: "Copy a line from this page",
          picture: {
            title: `Try it now in ${terminal}`,
            company: "Kilo Gateway",
            rows: ["Kilo Gateway", "Best first try: picks a free model for you"],
            button: "Copied",
          },
        },
        {
          title: "Paste it and press Enter",
          lines: [
            {
              kind: "paste",
              prompt: shell,
              text: windows ? '$h=@(); while($true){$q=Read-Host "`nYou"; …' : "h=''; while printf '\\nYou: ' && IFS= read -r q; do …",
            },
          ],
        },
        {
          title: "Type your question",
          lines: [
            { kind: "type", prompt: "You:", text: "I have eggs, rice and tomatoes. What can I cook? One short sentence." },
            { kind: "answer", prompt: "AI:", text: "Make tomato and egg fried rice." },
          ],
        },
        {
          title: "Keep asking, it remembers",
          lines: [
            { kind: "type", prompt: "You:", text: "How long does it take? One short sentence." },
            { kind: "answer", prompt: "AI:", text: "It takes about 15 to 20 minutes." },
          ],
        },
        { title: "Press Ctrl+C to stop", lines: stop },
      ],
    },
    {
      name: accessLabels["free-account"],
      note: "Get a free API key from Groq, then paste it into the terminal. Nothing is installed. The key and website drawings are examples; the answer is real, from the same open model on another service.",
      steps: [
        {
          title: "Sign up on Groq's website",
          picture: { title: "console.groq.com/keys", company: "Groq", rows: ["Groq", "Create a free account"], button: "Sign up" },
        },
        {
          title: "Create a key and copy it",
          picture: {
            title: "console.groq.com/keys",
            company: "Groq",
            rows: ["Your new API key", "gsk_example_1234"],
            button: "Copy",
          },
        },
        { title: `Open ${terminal}`, picture: openTerminal[os] },
        {
          title: "Paste the Groq line from here",
          lines: [
            {
              kind: "paste",
              prompt: shell,
              text: windows
                ? '$env:GROQ_API_KEY=Read-Host "Paste your API key, then press Enter"; …'
                : "printf 'Paste your API key, then press Enter: '; read -r GROQ_API_KEY; …",
            },
          ],
        },
        {
          title: "Paste your key when asked",
          lines: [{ kind: "paste", prompt: "Paste your API key, then press Enter:", text: "gsk_example_1234" }],
        },
        {
          title: "Ask, then Ctrl+C to stop",
          lines: [
            { kind: "type", prompt: "You:", text: "Explain what an API key is, in one short sentence." },
            {
              kind: "answer",
              prompt: "AI:",
              text: "An API key is a unique identifier that a client includes with its requests to authenticate and authorize access to a service’s API.",
            },
            ...stop,
          ],
        },
      ],
    },
    {
      name: accessLabels.install,
      note: "Install Ollama, pull a model and run it on your computer. A real conversation with Llama 3.2. You can mix this with Free account: local models with Ollama, hosted models with a key.",
      steps: [
        { title: `Open ${terminal}`, picture: openTerminal[os] },
        {
          title: "Copy the Ollama line",
          picture: {
            title: `Try it now in ${terminal}`,
            company: "Ollama",
            rows: ["Ollama", "Do this first, only once"],
            button: "Copied",
          },
        },
        {
          title: "Paste it and let it install",
          lines: [
            { kind: "paste", prompt: shell, text: ollamaInstallCommand(os) },
            ...installerOutput[os].map((text): Line => ({ kind: "output", text })),
          ],
        },
        {
          title: "Pull the model (2 GB, once)",
          lines: [
            { kind: "paste", prompt: shell, text: "ollama pull llama3.2" },
            { kind: "output", text: "pulling manifest" },
            { kind: "output", text: "pulling dde5aa3fc5ff: 100% 2.0 GB" },
            { kind: "output", text: "success" },
          ],
        },
        {
          title: "Run it and type your questions",
          lines: [
            { kind: "paste", prompt: shell, text: "ollama run llama3.2" },
            { kind: "type", prompt: ">>>", text: "I have eggs, rice and tomatoes. What can I cook? One short sentence." },
            { kind: "answer", text: "You can make a simple Fried Rice with Tomatoes and scrambled eggs." },
            { kind: "type", prompt: ">>>", text: "How long does it take? One short sentence." },
            {
              kind: "answer",
              text: "It takes approximately 15-20 minutes to prepare and cook fried rice with eggs and tomatoes.",
            },
          ],
        },
        {
          title: "Type /bye to stop",
          lines: [
            { kind: "type", prompt: ">>>", text: "/bye" },
            { kind: "output", prompt: shell, text: "" },
          ],
        },
      ],
    },
  ];
}

function lineDuration(line: Line) {
  switch (line.kind) {
    case "type":
      return line.text.length + 12;
    case "paste":
      return 30;
    case "output":
      return 14;
    default:
      return 34;
  }
}

function stepDuration(step: Step) {
  return "picture" in step ? PICTURE_TICKS : step.lines.reduce((sum, line) => sum + lineDuration(line), 0);
}

/** How much of a line is visible: null before it starts. */
function visibleText(line: Line, elapsed: number): string | null {
  if (elapsed < 0) return null;
  switch (line.kind) {
    case "type":
      return line.text.slice(0, elapsed);
    case "paste":
      return elapsed >= 12 ? line.text : "";
    case "output":
      return elapsed >= 4 ? line.text : null;
    default:
      return elapsed >= 18 ? line.text : null;
  }
}

function stepStart(steps: Step[], index: number) {
  return steps.slice(0, index).reduce((sum, step) => sum + stepDuration(step), 0);
}

function PictureScreen({ picture }: { picture: Picture }) {
  const [heading, ...rest] = picture.rows;
  return (
    <div className="flex h-full items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-sm overflow-hidden rounded-lg border border-input bg-card">
        <p className="border-b bg-muted px-4 py-2 text-xs text-muted-foreground">{picture.title}</p>
        <div className="flex items-center gap-3 p-4">
          {picture.company && <ProviderLogo provider={picture.company} />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{heading}</p>
            {rest.map((row) => (
              <p key={row} className="text-xs leading-5 text-muted-foreground">{row}</p>
            ))}
          </div>
          <span className="shrink-0 rounded-md bg-primary px-2.5 py-1.5 text-xs font-semibold text-primary-foreground">
            {picture.button}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Scrolls like a real terminal: the newest line stays in view. */
function TerminalScreen({ steps, tick }: { steps: Step[]; tick: number }) {
  let start = 0;
  const visible: { line: Line; text: string }[] = [];
  for (const step of steps) {
    if ("picture" in step) {
      start += PICTURE_TICKS;
      continue;
    }
    for (const line of step.lines) {
      const text = visibleText(line, tick - start);
      start += lineDuration(line);
      if (text !== null) visible.push({ line, text });
    }
  }

  return (
    <div tabIndex={-1} className="flex h-full flex-col-reverse overflow-y-auto p-4 text-xs leading-6 [scrollbar-width:thin] sm:p-5 sm:text-sm">
      <div className="mb-auto space-y-1.5">
        {visible.map(({ line, text }, index) => (
          <p
            key={index}
            className={cn(
              "[overflow-wrap:anywhere]",
              line.kind === "answer" ? "text-foreground" : line.kind === "output" ? "text-muted-foreground" : "text-terminal-foreground",
            )}
          >
            {line.prompt && <span className="mr-2 font-semibold text-muted-foreground">{line.prompt}</span>}
            {text}
            {index === visible.length - 1 && (
              <span className="ml-1 inline-block h-[1em] w-[0.55em] animate-cursor bg-primary align-text-bottom motion-reduce:animate-none" />
            )}
          </p>
        ))}
      </div>
    </div>
  );
}

export function TerminalDemo({ os }: { os: OperatingSystem }) {
  const scenes = scenesFor(os);
  const [sceneIndex, setSceneIndex] = useState(0);
  // Finished until the browser confirms the visitor accepts motion.
  const [tick, setTick] = useState(Infinity);
  const [playing, setPlaying] = useState(false);

  const scene = scenes[sceneIndex] ?? scenes[0];
  const steps = scene?.steps ?? [];
  const total = stepStart(steps, steps.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setTick(0);
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setTick((current) => current + 1), TICK_MS);
    return () => clearInterval(timer);
  }, [playing]);

  const sceneCount = scenes.length;
  useEffect(() => {
    if (!playing || tick < total + HOLD_TICKS) return;
    setSceneIndex((current) => (current + 1) % sceneCount);
    setTick(0);
  }, [playing, tick, total, sceneCount]);

  if (!scene) return null;

  const currentIndex = steps.reduce((found, _, index) => (tick >= stepStart(steps, index) ? index : found), 0);
  const currentStep = steps[currentIndex];

  return (
    <section aria-label="Step-by-step example" className="mx-auto mt-8 max-w-5xl overflow-hidden rounded-lg border border-input bg-terminal">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted px-3 py-2">
        <div className="flex flex-wrap gap-1">
          {scenes.map(({ name }, index) => (
            <Button
              key={name}
              variant="ghost"
              size="sm"
              aria-pressed={index === sceneIndex}
              className={cn("h-8 px-2.5 text-xs", index === sceneIndex ? "bg-accent text-accent-foreground" : "text-muted-foreground")}
              onClick={() => {
                setSceneIndex(index);
                setTick(playing ? 0 : Infinity);
              }}
            >
              {name}
            </Button>
          ))}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 px-2.5 text-xs"
          onClick={() => {
            if (!playing && tick >= total) setTick(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          {playing ? "Pause demo" : "Play demo"}
        </Button>
      </div>

      <div className="grid md:grid-cols-[18rem_minmax(0,1fr)]">
        <ol aria-label={`Steps: ${scene.name}`} className="border-b p-2 md:border-b-0 md:border-r md:p-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <button
                type="button"
                aria-current={index === currentIndex ? "step" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-xs leading-5 hover:text-primary md:py-3",
                  index === currentIndex ? "bg-accent font-semibold text-accent-foreground" : "text-muted-foreground",
                )}
                onClick={() => {
                  const start = stepStart(steps, index);
                  setTick(playing ? start : start + stepDuration(step) - 1);
                }}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-sm border text-[11px]",
                    index <= currentIndex && "border-primary text-primary",
                  )}
                >
                  {index + 1}
                </span>
                {step.title}
              </button>
              <div className="sr-only">
                {"picture" in step
                  ? [step.picture.title, ...step.picture.rows, step.picture.button].join(". ")
                  : step.lines.map((line, lineIndex) => <p key={lineIndex}>{line.prompt} {line.text}</p>)}
              </div>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="h-80 min-w-0">
          {currentStep && "picture" in currentStep ? (
            <PictureScreen picture={currentStep.picture} />
          ) : (
            <TerminalScreen steps={steps} tick={tick} />
          )}
        </div>
      </div>
      <p className="min-h-20 border-t px-4 py-2 text-xs leading-5 text-muted-foreground sm:min-h-14">{scene.note}</p>
    </section>
  );
}
