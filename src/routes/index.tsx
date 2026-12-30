import { createFileRoute } from "@tanstack/react-router";
import { ChevronDown, Info, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { z } from "zod";

import { ProviderLogo } from "@/components/provider-logo";
import { CommandBlock, ModelCommands, OsPicker } from "@/components/terminal-commands";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  apiCommand,
  detectOperatingSystem,
  isOperatingSystem,
  ollamaInstallCommand,
  type OperatingSystem,
} from "@/lib/commands";
import { filterModels } from "@/lib/model-filters";
import {
  accessLabels,
  accessTypes,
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
  q: z.string().optional().default(""),
  provider: z.string().optional().default("all"),
  access: z.string().optional().default("all"),
  useCase: z.string().optional().default("all"),
  freeOnly: z.boolean().optional().default(false),
  os: z.string().optional(),
});

export const Route = createFileRoute("/")({
  validateSearch: modelSearchSchema,
  head: () => ({
    meta: [
      { title: "Free LLM Finder — Compare free AI models" },
      {
        name: "description",
        content:
          "Compare free AI models and limits, then run them from your terminal with one-line commands for macOS, Linux and Windows.",
      },
      { property: "og:title", content: "Free LLM Finder" },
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
  "free-api": "border-free-api-border bg-free-api text-free-api-foreground",
  "free-app": "border-free-app-border bg-free-app text-free-app-foreground",
  local: "border-local-free-border bg-local-free text-local-free-foreground",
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
  const labels = [
    model.ollama && (model.ollama.alternativeName ? `Ollama: ${model.ollama.alternativeName}` : "Ollama"),
    model.api && (model.api.keyEnv ? "API" : "API, no key"),
    model.cli && "Terminal app",
  ].filter((label): label is string => Boolean(label));

  return (
    <div className="flex flex-wrap gap-1.5">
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

const keylessApi = providerModels.find((model) => model.api?.format === "plain-url")?.api;

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [detectedOs, setDetectedOs] = useState<OperatingSystem>("macos");
  const [openModelId, setOpenModelId] = useState<string | null>(null);

  useEffect(() => setDetectedOs(detectOperatingSystem(navigator.userAgent)), []);

  const os = isOperatingSystem(search.os) ? search.os : detectedOs;
  const toggleModel = (id: string) => setOpenModelId((current) => (current === id ? null : id));

  const filteredModels = useMemo(
    () =>
      filterModels(providerModels, {
        query: search.q,
        provider: search.provider,
        access: search.access,
        useCase: search.useCase,
        freeOnly: search.freeOnly,
      }),
    [search.q, search.provider, search.access, search.useCase, search.freeOnly],
  );

  const freeModelCount = providerModels.filter((model) => model.access !== "paid").length;
  const hasActiveFilters =
    search.q !== "" ||
    search.provider !== "all" ||
    search.access !== "all" ||
    search.useCase !== "all" ||
    search.freeOnly;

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
      search: (previous) => ({
        ...previous,
        q: "",
        provider: "all",
        access: "all",
        useCase: "all",
        freeOnly: false,
      }),
    });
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
      <header className="border-b border-border/80">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
            <span className="text-sm font-bold tracking-tight sm:text-base">Free LLM Finder</span>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:text-xs">
            {providers.length} providers · {providerModels.length} models
          </p>
        </div>
      </header>

      <section className="border-b border-border/80 bg-dot-grid">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-10">
          <div>
            <p className="mb-5 font-mono text-xs font-medium uppercase tracking-[0.16em] text-primary">
              A practical model directory
            </p>
            <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
              Find a free model for your next idea.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Compare limits and strengths, then use any model straight from your terminal with one line.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border lg:min-w-[390px]">
            <div className="bg-card px-4 py-5 sm:px-5">
              <p className="text-2xl font-semibold tracking-tight">{providerModels.length}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Models</p>
            </div>
            <div className="bg-card px-4 py-5 sm:px-5">
              <p className="text-2xl font-semibold tracking-tight">{freeModelCount}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Free options</p>
            </div>
            <div className="bg-card px-4 py-5 sm:px-5">
              <p className="text-2xl font-semibold tracking-tight">{providers.length}</p>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Providers</p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <section aria-labelledby="terminal-heading" className="mb-10">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="terminal-heading" className="text-xl font-semibold tracking-tight">Start in your terminal</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {os === "windows" ? "Paste these into PowerShell." : "Paste these into Terminal."} Every model below has its own commands too.
              </p>
            </div>
            <OsPicker os={os} onOsChange={changeOs} />
          </div>
          <div className="grid gap-5 rounded-xl border bg-card p-4 shadow-xs sm:p-5 lg:grid-cols-3">
            {keylessApi && (
              <CommandBlock label="Ask now: no install, no key" command={apiCommand(keylessApi, os)} />
            )}
            <CommandBlock label="Install Ollama to run models on your computer" command={ollamaInstallCommand(os)} />
            <CommandBlock label="Then chat with a small 2 GB model" command="ollama run llama3.2" />
          </div>
        </section>

        <section aria-labelledby="filters-heading">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              <h2 id="filters-heading" className="text-sm font-semibold">Filter the directory</h2>
            </div>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 px-2 text-xs">
                Clear filters
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            <div className="space-y-2 sm:col-span-2 lg:col-span-4">
              <Label htmlFor="model-search" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Search
              </Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="model-search"
                  type="search"
                  value={search.q}
                  onChange={(event) => updateFilters({ q: event.target.value })}
                  placeholder="Search models, providers, notes…"
                  autoComplete="off"
                  className="h-11 rounded-lg bg-card pl-10 shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="provider-filter" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Provider
              </Label>
              <Select value={search.provider} onValueChange={(provider) => updateFilters({ provider })}>
                <SelectTrigger id="provider-filter" className="h-11 w-full rounded-lg bg-card shadow-xs">
                  <SelectValue placeholder="All providers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All providers</SelectItem>
                  {providers.map((provider) => (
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

            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="access-filter" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Free type
              </Label>
              <Select value={search.access} onValueChange={(access) => updateFilters({ access })}>
                <SelectTrigger id="access-filter" className="h-11 w-full rounded-lg bg-card shadow-xs">
                  <SelectValue placeholder="All access types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All access types</SelectItem>
                  {accessTypes.map((access) => (
                    <SelectItem key={access} value={access}>{accessLabels[access]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 lg:col-span-2">
              <Label htmlFor="use-case-filter" className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Best for
              </Label>
              <Select value={search.useCase} onValueChange={(useCase) => updateFilters({ useCase })}>
                <SelectTrigger id="use-case-filter" className="h-11 w-full rounded-lg bg-card shadow-xs">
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

            <div className="space-y-2 sm:col-span-2 lg:col-span-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                Availability
              </span>
              <div className="flex h-11 items-center justify-between rounded-lg border bg-card px-3.5 shadow-xs">
                <Label htmlFor="free-only" className="cursor-pointer text-sm font-medium">Free only</Label>
                <Switch
                  id="free-only"
                  checked={search.freeOnly}
                  onCheckedChange={(freeOnly) => updateFilters({ freeOnly })}
                />
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="directory-heading" className="mt-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Compare your options</p>
              <h2 id="directory-heading" className="mt-1 text-xl font-semibold tracking-tight">Model directory</h2>
            </div>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Showing <span className="font-semibold text-foreground">{filteredModels.length}</span> of {providerModels.length} models
            </p>
          </div>

          {filteredModels.length === 0 ? (
            <div className="rounded-xl border border-dashed bg-card px-6 py-16 text-center">
              <SearchX className="mx-auto h-8 w-8 text-muted-foreground" aria-hidden="true" />
              <h3 className="mt-4 text-base font-semibold">No models match these filters</h3>
              <p className="mt-2 text-sm text-muted-foreground">Try a broader search or clear your filters to see the full directory.</p>
              <Button variant="outline" className="mt-5" onClick={clearFilters}>Clear all filters</Button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-xl border bg-card shadow-xs xl:block">
                <Table>
                  <TableHeader className="bg-muted/60">
                    <TableRow className="hover:bg-transparent">
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Provider</TableHead>
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Model</TableHead>
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Free access</TableHead>
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Limits</TableHead>
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Best for</TableHead>
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Notes</TableHead>
                      <TableHead className="h-12 px-5 font-mono text-[11px] uppercase tracking-wider">Terminal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredModels.map((model) => {
                      const open = openModelId === model.id;
                      const panelId = `commands-${model.id}`;

                      return (
                        <Fragment key={model.id}>
                          <TableRow className={cn("align-top", open && "border-b-0")}>
                            <TableCell className="w-[15%] px-5 py-5 align-top font-semibold">
                              <div className="flex items-center gap-3">
                                <ProviderLogo provider={model.provider} />
                                {model.provider}
                              </div>
                            </TableCell>
                            <TableCell className="w-[17%] space-y-2 px-5 py-5 align-top font-medium">
                              <p>{model.model}</p>
                              <RunBadges model={model} />
                            </TableCell>
                            <TableCell className="px-5 py-5 align-top"><AccessBadge access={model.access} /></TableCell>
                            <TableCell className="w-[16%] px-5 py-5 align-top text-sm leading-6 text-muted-foreground">{model.limits}</TableCell>
                            <TableCell className="w-[13%] px-5 py-5 align-top"><UseCaseList model={model} /></TableCell>
                            <TableCell className="px-5 py-5 align-top text-sm leading-6 text-muted-foreground">{model.notes}</TableCell>
                            <TableCell className="px-5 py-5 align-top">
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

              <div className="space-y-3 xl:hidden">
                {filteredModels.map((model) => (
                  <Card key={model.id} className="rounded-xl shadow-xs">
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
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Limits</p>
                        <p className="text-sm leading-6">{model.limits}</p>
                      </div>
                      <div>
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Best for</p>
                        <UseCaseList model={model} />
                      </div>
                      <div>
                        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Notes</p>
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

        <aside className="mt-8 flex items-start gap-3 rounded-xl border bg-muted/45 p-4" aria-label="Free tier disclaimer">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm leading-6 text-muted-foreground">
            <span className="font-semibold text-foreground">Free tiers change often.</span> Limits here were checked on {limitsCheckedOn}. Confirm current limits, pricing, and availability with each provider before using a model in production.
          </p>
        </aside>
      </main>

      <footer className="border-t border-border/80">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>Free LLM Finder</p>
          <p>Made for quick comparisons, not production guarantees.</p>
        </div>
      </footer>
    </div>
  );
}
