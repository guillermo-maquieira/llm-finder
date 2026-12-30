import {
  accessLabels,
  useCaseLabels,
  useCases,
  type ModelEntry,
  type UseCase,
} from "@/lib/models";

export interface ModelFilters {
  query: string;
  provider: string;
  access: string;
  useCase: string;
  freeOnly: boolean;
}

function isUseCase(value: string): value is UseCase {
  return (useCases as readonly string[]).includes(value);
}

export function filterModels(models: ModelEntry[], filters: ModelFilters): ModelEntry[] {
  const query = filters.query.trim().toLowerCase();

  return models.filter((model) => {
    const searchableText = [
      model.provider,
      model.model,
      model.limits,
      model.notes,
      accessLabels[model.access],
      model.ollama ? `ollama ${model.ollama.model}` : "",
      model.api && !model.api.keyEnv ? "no key" : "",
      ...model.bestFor.map((useCase) => useCaseLabels[useCase]),
    ]
      .join(" ")
      .toLowerCase();

    const matchesQuery = query.length === 0 || searchableText.includes(query);
    const matchesProvider = filters.provider === "all" || model.provider === filters.provider;
    const matchesAccess = filters.access === "all" || model.access === filters.access;
    const matchesUseCase =
      filters.useCase === "all" ||
      (isUseCase(filters.useCase) && model.bestFor.includes(filters.useCase));
    const matchesFree = !filters.freeOnly || model.access !== "paid";

    return matchesQuery && matchesProvider && matchesAccess && matchesUseCase && matchesFree;
  });
}
