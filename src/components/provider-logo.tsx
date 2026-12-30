import { providerLogos } from "@/lib/provider-logos";
import { cn } from "@/lib/utils";

export function ProviderLogo({ provider, className }: { provider: string; className?: string }) {
  const logo = providerLogos[provider];

  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-md border bg-logo-tile text-xs font-semibold text-logo-tile-foreground",
        className,
      )}
      title={provider}
    >
      {logo ? <img src={logo} alt={provider} width={20} height={20} className="size-[62%]" /> : provider.charAt(0)}
    </span>
  );
}
