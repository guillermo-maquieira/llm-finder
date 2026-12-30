import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import type { OperatingSystem } from "@/lib/commands";
import { cn } from "@/lib/utils";

interface Line {
  /** "paste" appears at once, "type" is typed letter by letter, "answer" comes after a pause. */
  kind: "paste" | "type" | "answer";
  prompt?: string;
  text: string;
}

const TICK_MS = 45;
const HOLD_TICKS = 90;

/** Real sessions, recorded on 30 December 2026. Only the long pasted command is shortened. */
function scenesFor(os: OperatingSystem): { name: string; lines: Line[] }[] {
  const shell = os === "windows" ? "PS>" : "$";
  return [
    {
      name: "Without installation",
      lines: [
        {
          kind: "paste",
          prompt: shell,
          text: os === "windows" ? '$h=@(); while($true){$q=Read-Host "`nYou"; …' : "h=''; while printf '\\nYou: ' && IFS= read -r q; do …",
        },
        { kind: "type", prompt: "You:", text: 'My name is "Ana". Give me a name for my cat, in one short sentence.' },
        {
          kind: "answer",
          prompt: "AI:",
          text: 'How about "Whiskers"? A classic and charming name that suits any curious feline.',
        },
        { kind: "type", prompt: "You:", text: "What is my name?" },
        { kind: "answer", prompt: "AI:", text: "Your name is Ana." },
      ],
    },
    {
      name: "With installation",
      lines: [
        { kind: "type", prompt: shell, text: 'ollama run llama3.2 "Give me a name for my cat. One short sentence."' },
        {
          kind: "answer",
          text: "Your cat's name could be Luna, a celestial and mysterious name that fits a feline's nocturnal nature.",
        },
        {
          kind: "type",
          prompt: shell,
          text: 'ollama run llama3.2 "How do I list files in a folder from the terminal? One short sentence."',
        },
        {
          kind: "answer",
          text: "You can list files in a folder from the terminal using the `ls` command, followed by the name of the folder.",
        },
      ],
    },
  ];
}

function duration(line: Line) {
  if (line.kind === "type") return line.text.length + 12;
  return line.kind === "paste" ? 24 : 30;
}

/** How much of a line is visible: null before it starts. */
function visibleText(line: Line, elapsed: number): string | null {
  if (elapsed < 0) return null;
  if (line.kind === "type") return line.text.slice(0, elapsed);
  if (line.kind === "paste") return elapsed >= 12 ? line.text : "";
  return elapsed >= 18 ? line.text : null;
}

function Screen({ lines, tick, className }: { lines: Line[]; tick: number; className?: string }) {
  let start = 0;
  const visible = lines.flatMap((line) => {
    const text = visibleText(line, tick - start);
    start += duration(line);
    return text === null ? [] : [{ line, text }];
  });

  return (
    <div className={cn("space-y-2 p-4 text-xs leading-6 sm:p-5 sm:text-sm", className)} aria-hidden="true">
      {visible.map(({ line, text }, index) => (
        <p key={index} className={cn("[overflow-wrap:anywhere]", line.kind === "answer" ? "text-foreground" : "text-terminal-foreground")}>
          {line.prompt && <span className="mr-2 font-semibold text-muted-foreground">{line.prompt}</span>}
          {text}
          {index === visible.length - 1 && (
            <span className="ml-1 inline-block h-[1em] w-[0.55em] animate-cursor bg-primary align-text-bottom motion-reduce:animate-none" />
          )}
        </p>
      ))}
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
  const total = scene?.lines.reduce((sum, line) => sum + duration(line), 0) ?? 0;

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

  return (
    <section aria-label="Example terminal session" className="mt-8 max-w-4xl overflow-hidden rounded-lg border border-input bg-terminal">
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
      <div className="sr-only">
        {scene.lines.map((line, index) => (
          <p key={index}>{line.prompt} {line.text}</p>
        ))}
      </div>
      {/* Hidden full copies keep the window the same height while lines appear. */}
      <div className="grid *:col-start-1 *:row-start-1">
        {scenes.map(({ name, lines }) => (
          <Screen key={name} lines={lines} tick={Infinity} className="invisible" />
        ))}
        <Screen lines={scene.lines} tick={tick} />
      </div>
    </section>
  );
}
