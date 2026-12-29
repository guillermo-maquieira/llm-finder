import { describe, expect, it } from "vitest";

import { filterModels, type ModelFilters } from "@/lib/model-filters";
import type { ModelEntry } from "@/lib/models";

const models: ModelEntry[] = [
  {
    id: "free-coder",
    provider: "Provider A",
    model: "Code Model",
    access: "free-api",
    limits: "Daily limits",
    bestFor: ["coding", "speed"],
    notes: "Fast hosted inference",
  },
  {
    id: "local-chat",
    provider: "Provider B",
    model: "Local Chat",
    access: "local",
    limits: "Your hardware",
    bestFor: ["chat"],
    notes: "Runs on your computer",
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
  query: "",
  provider: "all",
  access: "all",
  useCase: "all",
  freeOnly: false,
};

describe("filterModels", () => {
  it("combines search, provider, access type, and use case", () => {
    const result = filterModels(models, {
      ...defaults,
      query: "fast",
      provider: "Provider A",
      access: "free-api",
      useCase: "coding",
    });

    expect(result.map((model) => model.id)).toEqual(["free-coder"]);
  });

  it("free only hides paid-only models", () => {
    const result = filterModels(models, { ...defaults, freeOnly: true });

    expect(result.map((model) => model.id)).toEqual(["free-coder", "local-chat"]);
  });

  it("matches use case filters against every model", () => {
    const result = filterModels(models, { ...defaults, useCase: "long-context" });

    expect(result.map((model) => model.id)).toEqual(["paid-chat"]);
  });
});
