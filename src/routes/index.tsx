import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Info, SearchX } from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";

import { StartPanel } from "@/components/start-panel";
import { OptionGuide, SelectedOptions, type GuideFilter } from "@/components/option-guide";
import { ProviderLogo } from "@/components/provider-logo";
import { TerminalDemo } from "@/components/terminal-demo";
import { ModelCommands } from "@/components/terminal-commands";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  detectOperatingSystem,
  isOperatingSystem,
  type OperatingSystem,
} from "@/lib/commands";
import { filterModels } from "@/lib/model-filters";
import {
  accessLabels,
  freeAccessTypes,
  limitsCheckedOn,
  providerModels,
  providers,
  useCaseLabels,
  useCases,
  type AccessType,
  type ModelEntry,
} from "@/lib/models";
import { cn } from "@/lib/utils";

const modelSearchSchema = z.object({
  provider: z.string().optional().default("all"),
  access: z.string().optional().default("all"),
  useCase: z.string().optional().default("all"),
  freeOnly: z.boolean().optional().default(true),
  os: z.string().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: modelSearchSchema,
  head: () => ({
    meta: [
      { title: "LLM Finder — Compare free AI models" },
      {
        name: "description",
        content:
          "Compare free AI models and limits, then chat with them from your terminal. Several need no key and no setup.",
      },
      { property: "og:title", content: "LLM Finder" },
      {
        property: "og:description",
        content: "Find and compare free AI models for chat, coding, long context, and speed.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const accessBadgeStyles: Record<AccessType, string> = {
  "no-install": "border-free-online-border bg-free-online text-free-online-foreground",
  "free-account": "border-account-free-border bg-account-free text-account-free-foreground",
  install: "border-local-free-border bg-local-free text-local-free-foreground",
  paid: "border-paid-only-border bg-paid-only text-paid-only-foreground",
};

function AccessBadge({ access }: { access: AccessType }) {
  return (
    <Badge
      variant="outline"
      className={cn("whitespace-nowrap px-2.5 py-1 text-[11px] font-semibold", accessBadgeStyles[access])}
    >
      {accessLabels[access]}
    </Badge>
  );
}

function UseCaseList({ model }: { model: ModelEntry }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {model.bestFor.map((useCase) => (
        <span
          key={useCase}
          className="rounded-md bg-secondary px-2 py-1 text-xs font-medium text-secondary-foreground"
        >
          {useCaseLabels[useCase]}
        </span>
      ))}
    </div>
  );
}

function RunBadges({ model }: { model: ModelEntry }) {
  const { api, ollama, cli } = model;
  const labels = [
    api?.keyEnv && (model.access === "paid" ? "API key" : "Free key"),
    ollama && (ollama.alternativeName ? `Ollama: ${ollama.alternativeName}` : "Ollama"),
    cli && "Terminal app",
  ].filter((label): label is string => Boolean(label));

  return (
    <div className="flex flex-wrap gap-1.5">
      {api && !api.keyEnv && (
        <span className="rounded-md bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">No key</span>
      )}
      {labels.map((label) => (
        <span key={label} className="rounded-md border px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          {label}
        </span>
      ))}
    </div>
  );
}

function CommandsButton({
  model,
  open,
  controls,
  onToggle,
}: {
  model: ModelEntry;
  open: boolean;
  controls: string;
  onToggle: () => void;
}) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={open ? controls : undefined}
      aria-label={`${open ? "Hide" : "Show"} commands for ${model.model} on ${model.provider}`}
      className="gap-1.5"
    >
      {open ? "Hide" : "Commands"}
      <ChevronDown className={cn("transition-transform", open && "rotate-180")} aria-hidden="true" />
    </Button>
  );
}

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [detectedOs, setDetectedOs] = useState<OperatingSystem>("macos");
  const filtersHeading = useRef<HTMLHeadingElement>(null);
  const [openModelId, setOpenModelId] = useState<string | null>(null);

  useEffect(() => setDetectedOs(detectOperatingSystem(navigator.userAgent)), []);

  const os = isOperatingSystem(search.os) ? search.os : detectedOs;
  // Links saved before an access type was renamed show everything instead of nothing.
  const access = freeAccessTypes.find((option) => option === search.access) ?? "all";
  const toggleModel = (id: string) => setOpenModelId((current) => (current === id ? null : id));

  const filteredModels = useMemo(
    () =>
      filterModels(providerModels, {
        provider: search.provider,
        access,
        useCase: search.useCase,
        freeOnly: search.freeOnly,
      }),
    [search.provider, access, search.useCase, search.freeOnly],
  );

  const freeProviders = providers.filter((provider) =>
    providerModels.some((model) => model.provider === provider && model.access !== "paid"),
  );
  const visibleProviders = search.freeOnly ? freeProviders : providers;
  const hasActiveFilters =
    search.provider !== "all" ||
    access !== "all" ||
    search.useCase !== "all" ||
    !search.freeOnly;

  const updateFilters = (updates: Partial<typeof search>) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (previous) => ({ ...previous, ...updates }),
    });
  };

  const clearFilters = () => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (previous) => ({
        ...previous,
        provider: "all",
        access: "all",
        useCase: "all",
        freeOnly: true,
      }),
    });
  };

  const changeFreeOnly = (freeOnly: boolean) => {
    // A provider with only paid models leaves the list, so it can't stay selected.
    const providerHidden = freeOnly && !freeProviders.includes(search.provider);
    updateFilters({ freeOnly, ...(providerHidden && { provider: "all" }) });
  };

  /** Shows exactly the models behind one option of the guide. */
  const showOption = (filter: GuideFilter, value: string) => {
    updateFilters({
      provider: "all",
      access: "all",
      useCase: "all",
      freeOnly: filter !== "provider" || freeProviders.includes(value),
      [filter]: value,
    });
    filtersHeading.current?.focus({ preventScroll: true });
    filtersHeading.current?.scrollIntoView();
  };

  const changeOs = (nextOs: OperatingSystem) => {
    void navigate({
      to: ".",
      replace: true,
      resetScroll: false,
      search: (previous) => ({ ...previous, os: nextOs }),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-4 sm:px-6 lg:h-14 lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-10 lg:py-0">
          <span className="shrink-0 text-sm font-bold text-primary sm:text-base">LLM Finder</span>
          <nav aria-label="Page sections" className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground sm:gap-x-5 sm:text-sm lg:gap-x-6">
            <a href="#terminal" className="shrink-0 whitespace-nowrap hover:text-primary">Try it now in {os === "windows" ? "PowerShell" : "Terminal"}</a>
            <a href="#models" className="shrink-0 whitespace-nowrap hover:text-primary">Choose your model</a>
            <a href="#guide" className="shrink-0 whitespace-nowrap hover:text-primary">What every option means</a>
            <a href="#guide-use-cases" className="shrink-0 whitespace-nowrap hover:text-primary">Best for</a>
            <a href="#guide-providers" className="shrink-0 whitespace-nowrap hover:text-primary">Providers</a>
          </nav>
        </div>
      </header>

      <section aria-labelledby="page-title" className="border-b bg-scanlines">
        <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 sm:py-14 lg:px-10">
          <h1 id="page-title" className="max-w-4xl text-balance text-3xl font-bold leading-tight tracking-tight text-primary sm:text-5xl">
            Straight from your terminal.
            <span className="ml-2 inline-block h-[0.8em] w-[0.5em] animate-cursor bg-primary align-baseline motion-reduce:animate-none" aria-hidden="true" />
          </h1>
          <TerminalDemo os={os} />
          <p className="mt-6 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Free AI you can talk to right now. Copy one line, paste it, and ask your first question.
          </p>

          <StartPanel os={os} onOsChange={changeOs} onShowModels={(provider) => showOption("provider", provider)} />
        </div>
      </section>

      <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10">
        <section id="models" aria-labelledby="filters-heading" className="scroll-mt-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 id="filters-heading" ref={filtersHeading} tabIndex={-1} className="scroll-mt-6 text-xl font-semibold text-primary outline-hidden">
              Choose your model
            </h2>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs">
                Clear filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="provider-filter" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Provider
              </Label>
              <Select value={search.provider} onValueChange={(provider) => updateFilters({ provider })}>
                <SelectTrigger id="provider-filter" className="h-11 w-full rounded-lg bg-card">
                  <SelectValue placeholder="All providers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All providers</SelectItem>
                  {visibleProviders.map((provider) => (
                    <SelectItem key={provider} value={provider}>
                      <span className="flex items-center gap-2">
                        <ProviderLogo provider={provider} className="size-5 rounded-sm" />
                        {provider}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="access-filter" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Access types
              </Label>
              <Select value={access} onValueChange={(access) => updateFilters({ access })}>
                <SelectTrigger id="access-filter" className="h-11 w-full rounded-lg bg-card">
                  <SelectValue placeholder="All access types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All access types</SelectItem>
                  {freeAccessTypes.map((access) => (
                    <SelectItem key={access} value={access}>{accessLabels[access]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="use-case-filter" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Best for
              </Label>
              <Select value={search.useCase} onValueChange={(useCase) => updateFilters({ useCase })}>
                <SelectTrigger id="use-case-filter" className="h-11 w-full rounded-lg bg-card">
                  <SelectValue placeholder="All use cases" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All use cases</SelectItem>
                  {useCases.map((useCase) => (
                    <SelectItem key={useCase} value={useCase}>{useCaseLabels[useCase]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Price
              </span>
              <div className="flex h-11 items-center justify-between rounded-lg border bg-card px-3.5">
                <Label htmlFor="free-only" className="cursor-pointer text-sm font-medium">Free only</Label>
                <Switch
                  id="free-only"
                  checked={search.freeOnly}
                  onCheckedChange={changeFreeOnly}
                />
              </div>
            </div>
          </div>
          <SelectedOptions provider={search.provider} access={access} useCase={search.useCase} />
        </section>

        <section id="directory" aria-labelledby="directory-heading" className="mt-8 scroll-mt-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h2 id="directory-heading" className="text-base font-semibold">Matching models</h2>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Showing <span className="font-semibold text-foreground">{filteredModels.length}</span> of {providerModels.length} models
            </p>
          </div>

          {filteredModels.length === 0 ? (
            <div className="rounded-lg border border-dashed bg-card px-6 py-16 text-center">
              <SearchX className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold">No models match these filters</h3>
              <p className="mt-2 text-sm text-muted-foreground">Set one of the choices back to "All", or clear them to start again.</p>
              <Button variant="outline" className="mt-5" onClick={clearFilters}>Clear all filters</Button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-lg border bg-card xl:block">
                <Table>
                  <TableHeader className="bg-muted/60">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Provider</TableHead>
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Model</TableHead>
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Access type</TableHead>
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Limits</TableHead>
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Best for</TableHead>
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Notes</TableHead>
                      <TableHead className="h-12 px-4 font-mono text-[11px] uppercase tracking-wider">Terminal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredModels.map((model) => {
                      const open = openModelId === model.id;
                      const panelId = `commands-${model.id}`;

                      return (
                        <Fragment key={model.id}>
                          <TableRow className={cn("align-top", open && "border-b-0")}>
                            <TableCell className="w-[14%] px-4 py-5 align-top font-semibold">
                              <div className="flex items-center gap-3">
                                <ProviderLogo provider={model.provider} />
                                {model.provider}
                              </div>
                            </TableCell>
                            <TableCell className="w-[15%] space-y-2 px-4 py-5 align-top font-medium">
                              <p>{model.model}</p>
                              <RunBadges model={model} />
                            </TableCell>
                            <TableCell className="px-4 py-5 align-top"><AccessBadge access={model.access} /></TableCell>
                            <TableCell className="w-[15%] px-4 py-5 align-top text-xs leading-6 text-muted-foreground">{model.limits}</TableCell>
                            <TableCell className="w-[10%] px-4 py-5 align-top"><UseCaseList model={model} /></TableCell>
                            <TableCell className="w-[24%] px-4 py-5 align-top text-xs leading-6 text-muted-foreground">{model.notes}</TableCell>
                            <TableCell className="px-4 py-5 align-top">
                              <CommandsButton model={model} open={open} controls={panelId} onToggle={() => toggleModel(model.id)} />
                            </TableCell>
                          </TableRow>
                          {open && (
                            <TableRow className="hover:bg-transparent">
                              <TableCell id={panelId} colSpan={7} className="bg-muted/45 p-5">
                                <ModelCommands model={model} os={os} onOsChange={changeOs} />
                              </TableCell>
                            </TableRow>
                          )}
                        </Fragment>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:hidden">
                {filteredModels.map((model) => (
                  <Card key={model.id} className={cn("min-w-0 rounded-lg shadow-none", openModelId === model.id && "md:col-span-2")}>
                    <CardHeader className="space-y-3 p-5 pb-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <ProviderLogo provider={model.provider} />
                          <p className="text-sm font-semibold text-muted-foreground">{model.provider}</p>
                        </div>
                        <AccessBadge access={model.access} />
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight">{model.model}</h3>
                      <RunBadges model={model} />
                    </CardHeader>
                    <CardContent className="space-y-4 p-5 pt-2">
                      <div>
                        <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Limits</p>
                        <p className="text-sm leading-6">{model.limits}</p>
                      </div>
                      <div>
                        <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Best for</p>
                        <UseCaseList model={model} />
                      </div>
                      <div>
                        <p className="mb-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Notes</p>
                        <p className="text-sm leading-6 text-muted-foreground">{model.notes}</p>
                      </div>
                      <CommandsButton
                        model={model}
                        open={openModelId === model.id}
                        controls={`card-commands-${model.id}`}
                        onToggle={() => toggleModel(model.id)}
                      />
                      {openModelId === model.id && (
                        <div id={`card-commands-${model.id}`} className="border-t pt-5">
                          <ModelCommands model={model} os={os} onOsChange={changeOs} />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </section>

        <OptionGuide onShow={showOption} />

        <aside className="mt-12 flex items-start gap-3 rounded-lg border bg-muted/45 p-4" aria-label="Free tier disclaimer">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm leading-6 text-muted-foreground">
            <span className="font-semibold text-foreground">Free tiers change often.</span> Limits here were checked on {limitsCheckedOn}. Confirm current limits, pricing, and availability with each provider before using a model in production.
          </p>
        </aside>
      </main>

      <footer className="border-t border-border/80">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>LLM Finder</p>
          <p>Made for quick comparisons, not production guarantees.</p>
        </div>
      </footer>
    </div>
  );
}
