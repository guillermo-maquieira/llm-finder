import { useCases, type ModelEntry, type UseCase } from "@/lib/models";

export interface ModelFilters {
  provider: string;
  access: string;
  useCase: string;
  freeOnly: boolean;
}

function isUseCase(value: string): value is UseCase {
  return (useCases as readonly string[]).includes(value);
}

export function filterModels(models: ModelEntry[], filters: ModelFilters): ModelEntry[] {
  return models.filter((model) => {
    const matchesProvider = filters.provider === "all" || model.provider === filters.provider;
    const matchesAccess = filters.access === "all" || model.access === filters.access;
    const matchesUseCase =
      filters.useCase === "all" ||
      (isUseCase(filters.useCase) && model.bestFor.includes(filters.useCase));
    const matchesFree = !filters.freeOnly || model.access !== "paid";

    return matchesProvider && matchesAccess && matchesUseCase && matchesFree;
  });
}
