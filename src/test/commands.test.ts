import { describe, expect, it } from "vitest";

import {
  apiCommand,
  detectOperatingSystem,
  hasTerminalOption,
  ollamaSteps,
  operatingSystems,
} from "@/lib/commands";
import { providerDescriptions, providerModels, providers } from "@/lib/models";
import { providerLogos } from "@/lib/provider-logos";

describe("terminal commands", () => {
  it("gives every model a one-line terminal command on every system", () => {
    for (const model of providerModels) {
      expect(hasTerminalOption(model), model.id).toBe(true);
      for (const os of operatingSystems) {
        const commands = [
          ...(model.ollama ? ollamaSteps(model.ollama, os).map((step) => step.command) : []),
          ...(model.api ? [apiCommand(model.api, os)] : []),
          ...(model.cli ? model.cli.commands[os].map((step) => step.command) : []),
        ];
        expect(commands.length, model.id).toBeGreaterThan(0);
        for (const command of commands) expect(command, model.id).not.toMatch(/\n|undefined/);
      }
    }
  });

  it("installs Ollama with the right installer for each system", () => {
    const install = (os: (typeof operatingSystems)[number]) =>
      ollamaSteps({ model: "llama3.2", size: "2 GB" }, os)[0]?.command;

    expect(install("macos")).toContain("https://ollama.com/install.sh | sh && ollama run llama3.2");
    expect(install("linux")).toContain("https://ollama.com/install.sh | sh && ollama run llama3.2");
    expect(install("windows")).toContain("irm https://ollama.com/install.ps1 | iex; ollama run llama3.2");
  });

  it("asks for a key only when the service needs one", () => {
    const base = { url: "https://example.com/chat", model: "m" };
    expect(apiCommand(base, "linux")).not.toContain("KEY");
    expect(apiCommand({ ...base, keyEnv: "DEMO_KEY" }, "linux")).toContain('export DEMO_KEY="YOUR_KEY"');
    expect(apiCommand({ ...base, keyEnv: "DEMO_KEY" }, "windows")).toContain('$env:DEMO_KEY="YOUR_KEY"');
  });

  it("recognises the visitor's system", () => {
    expect(detectOperatingSystem("Mozilla/5.0 (Windows NT 10.0; Win64)")).toBe("windows");
    expect(detectOperatingSystem("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)")).toBe("macos");
    expect(detectOperatingSystem("Mozilla/5.0 (X11; Linux x86_64)")).toBe("linux");
  });
});

it("has a logo for every company", () => {
  expect(providers.filter((provider) => !providerLogos[provider])).toEqual([]);
});

it("explains every company", () => {
  expect(providers.filter((provider) => !providerDescriptions[provider])).toEqual([]);
});
