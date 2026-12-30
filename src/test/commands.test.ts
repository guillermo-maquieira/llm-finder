import { describe, expect, it } from "vitest";

import {
  apiCommand,
  chatCommand,
  detectOperatingSystem,
  hasTerminalOption,
  ollamaSteps,
  operatingSystems,
  supportsChat,
} from "@/lib/commands";
import { accountStarters, installStarters, noInstallStarters, providerDescriptions, providerModels, providers, useCases } from "@/lib/models";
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

  it("starts every no-setup example without a key or an extra tool", () => {
    for (const starter of noInstallStarters) {
      const model = providerModels.find((entry) => entry.id === starter.modelId);
      const api = model?.api;
      expect(model?.access, starter.modelId).toBe("no-install");
      if (!api) throw new Error(`${starter.modelId} has no API`);
      expect(api.keyEnv, starter.modelId).toBeUndefined();
      for (const os of operatingSystems) {
        const command = supportsChat(api) ? chatCommand(api, os) : apiCommand(api, os);
        expect(command, starter.modelId).not.toMatch(/\n|YOUR_|\bjq\b|API key/);
      }
    }
  });

  it("lists as no setup exactly the models that need nothing, not even an API key", () => {
    for (const model of providerModels) {
      expect(model.access === "no-install", model.id).toBe(Boolean(model.api && !model.api.keyEnv));
    }
  });

  it("recognises the visitor's system", () => {
    expect(detectOperatingSystem("Mozilla/5.0 (Windows NT 10.0; Win64)")).toBe("windows");
    expect(detectOperatingSystem("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)")).toBe("macos");
    expect(detectOperatingSystem("Mozilla/5.0 (X11; Linux x86_64)")).toBe("linux");
  });
});

it("separates free accounts from local installations", () => {
  for (const model of providerModels) {
    if (model.access === "free-account") expect(model.api?.keyEnv, model.id).toBeTruthy();
    if (model.access === "install") expect(model.api?.keyEnv, model.id).toBeUndefined();
  }
});

it("suggests free-account examples that all ask for a key", () => {
  const suggested = accountStarters.map((starter) => providerModels.find((model) => model.id === starter.modelId));
  expect(suggested.every((model) => model?.access === "free-account" && Boolean(model.api?.keyEnv))).toBe(true);
});

it("suggests an Ollama model for every use case", () => {
  const suggested = installStarters.map((starter) => providerModels.find((model) => model.id === starter.modelId));
  expect(suggested.every((model) => model?.access === "install" && Boolean(model.ollama))).toBe(true);
  for (const useCase of useCases) expect(suggested.some((model) => model?.bestFor.includes(useCase)), useCase).toBe(true);
});

it("has a logo for every company", () => {
  const shown = [...providers, ...[...noInstallStarters, ...accountStarters, ...installStarters].map((starter) => starter.company)];
  expect(shown.filter((company) => !providerLogos[company])).toEqual([]);
});

it("explains every company", () => {
  expect(providers.filter((provider) => !providerDescriptions[provider])).toEqual([]);
});
