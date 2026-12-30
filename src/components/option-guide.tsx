import type { ReactNode } from "react";

import { ProviderLogo } from "@/components/provider-logo";
import { Button } from "@/components/ui/button";
import {
  accessDescriptions,
  accessLabels,
  freeAccessTypes,
  providerDescriptions,
  providerModels,
  providers,
  useCaseDescriptions,
  useCaseLabels,
  useCases,
  type ModelEntry,
} from "@/lib/models";

export type GuideFilter = "provider" | "access" | "useCase";

/** Explains the options currently chosen in the filters. */
export function SelectedOptions({
  provider,
  access,
  useCase,
}: Record<GuideFilter, string>) {
  const accessType = freeAccessTypes.find((option) => option === access);
  const purpose = useCases.find((option) => option === useCase);
  const selected = [
    { label: provider, description: providerDescriptions[provider] },
    accessType && { label: accessLabels[accessType], description: accessDescriptions[accessType] },
    purpose && { label: useCaseLabels[purpose], description: useCaseDescriptions[purpose] },
  ].filter((option) => option?.description);

  return (
    <div className="mt-4 space-y-2 border-l-2 border-primary pl-4 text-sm leading-6 text-muted-foreground">
      {selected.map(
        (option) =>
          option && (
            <p key={option.label}>
              <span className="font-semibold text-foreground">{option.label}:</span> {option.description}
            </p>
          ),
      )}
      <p>
        {selected.length === 0 && "Not sure what to pick? "}
        <a href="#guide" className="text-primary underline underline-offset-4">
          See what every option means
        </a>
      </p>
    </div>
  );
}

function countLabel(matches: (model: ModelEntry) => boolean) {
  const models = providerModels.filter(matches);
  const free = models.filter((model) => model.access !== "paid").length;
  const count = free || models.length;
  return `Show ${count} ${free ? "free" : "paid"} ${count === 1 ? "model" : "models"}`;
}

function GuideEntry({
  name,
  description,
  action,
  logo,
  onShow,
}: {
  name: string;
  description: string | undefined;
  action: string;
  logo?: ReactNode;
  onShow: () => void;
}) {
  return (
    <li className="flex flex-col items-start bg-card p-5">
      <h4 className="flex items-center gap-3 font-semibold">
        {logo}
        {name}
      </h4>
      <p className="mb-3 mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      <Button
        variant="link"
        size="sm"
        className="mt-auto h-8 px-0"
        onClick={onShow}
        aria-label={`${action}: ${name}`}
      >
        {action}
      </Button>
    </li>
  );
}

function GuideSection({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-10 scroll-mt-6">
      <h3 id={id} className="text-lg font-semibold">{title}</h3>
      <p className="mb-4 mt-1 text-sm leading-6 text-muted-foreground">{intro}</p>
      {children}
    </section>
  );
}

export function OptionGuide({ onShow }: { onShow: (filter: GuideFilter, value: string) => void }) {
  return (
    <section id="guide" aria-labelledby="guide-heading" className="mt-16 scroll-mt-6 border-t pt-10">
      <h2 id="guide-heading" className="text-xl font-semibold text-primary">What every option means</h2>

      <GuideSection id="guide-access" title="Access types" intro="What you need before you start. All three are free and work from the terminal; pick how much preparation you want.">
        <ul className="grid gap-3 md:grid-cols-3 [&>li]:rounded-lg [&>li]:border">
          {freeAccessTypes.map((access) => (
            <GuideEntry
              key={access}
              name={accessLabels[access]}
              description={accessDescriptions[access]}
              action={countLabel((model) => model.access === access)}
              onShow={() => onShow("access", access)}
            />
          ))}
        </ul>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          <span className="font-semibold text-foreground">{accessLabels.paid}:</span> {accessDescriptions.paid} Turn off “Free only” to see these models.
        </p>
      </GuideSection>

      <GuideSection id="guide-use-cases" title="Best for" intro="What the model is good at. Many are good at more than one.">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 [&>li]:rounded-lg [&>li]:border">
          {useCases.map((useCase) => (
            <GuideEntry
              key={useCase}
              name={useCaseLabels[useCase]}
              description={useCaseDescriptions[useCase]}
              action={countLabel((model) => model.bestFor.includes(useCase))}
              onShow={() => onShow("useCase", useCase)}
            />
          ))}
        </ul>
      </GuideSection>

      <GuideSection id="guide-providers" title="Providers" intro="The company or tool that gives you the model.">
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 [&>li]:rounded-lg [&>li]:border">
          {providers.map((provider) => (
            <GuideEntry
              key={provider}
              name={provider}
              logo={<ProviderLogo provider={provider} />}
              description={providerDescriptions[provider]}
              action={countLabel((model) => model.provider === provider)}
              onShow={() => onShow("provider", provider)}
            />
          ))}
        </ul>
      </GuideSection>
    </section>
  );
}
