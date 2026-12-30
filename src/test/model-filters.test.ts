import { describe, expect, it } from "vitest";

import { filterModels, type ModelFilters } from "@/lib/model-filters";
import type { ModelEntry } from "@/lib/models";

const models: ModelEntry[] = [
  {
    id: "free-coder",
    provider: "Provider A",
    model: "Code Model",
    access: "no-install",
    limits: "Daily limits",
    bestFor: ["coding", "speed"],
    notes: "Fast hosted inference",
  },
  {
    id: "local-chat",
    provider: "Provider B",
    model: "Local Chat",
    access: "install",
    limits: "Your hardware",
    bestFor: ["chat"],
    notes: "Runs on your computer",
  },
  {
    id: "keyed-chat",
    provider: "Provider C",
    model: "Key Chat",
    access: "free-account",
    limits: "Free key limits",
    bestFor: ["chat"],
    notes: "Hosted with a free API key",
  },
  {
    id: "paid-chat",
    provider: "Provider A",
    model: "Pro Chat",
    access: "paid",
    limits: "Usage based",
    bestFor: ["chat", "long-context"],
    notes: "Production API",
  },
];

const defaults: ModelFilters = {
  provider: "all",
  access: "all",
  useCase: "all",
  freeOnly: false,
};

describe("filterModels", () => {
  it("combines provider, access type, and use case", () => {
    const result = filterModels(models, {
      ...defaults,
      provider: "Provider A",
      access: "no-install",
      useCase: "coding",
    });

    expect(result.map((model) => model.id)).toEqual(["free-coder"]);
  });

  it("separates free account from install once", () => {
    expect(filterModels(models, { ...defaults, access: "free-account" }).map((model) => model.id)).toEqual(["keyed-chat"]);
    expect(filterModels(models, { ...defaults, access: "install" }).map((model) => model.id)).toEqual(["local-chat"]);
  });

  it("free only hides paid-only models", () => {
    const result = filterModels(models, { ...defaults, freeOnly: true });

    expect(result.map((model) => model.id)).toEqual(["free-coder", "local-chat", "keyed-chat"]);
  });

  it("matches use case filters against every model", () => {
    const result = filterModels(models, { ...defaults, useCase: "long-context" });

    expect(result.map((model) => model.id)).toEqual(["paid-chat"]);
  });
});
