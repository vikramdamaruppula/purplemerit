import { Button, ImageIcon } from "@/components/ui";

export interface LandingHeroProps {
  eyebrow?: string;
  headline?: string;
  description?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  onPrimaryCta?: () => void;
  onSecondaryCta?: () => void;
}

export function LandingHero({
  eyebrow = "PLACEHOLDER EYEBROW TEXT",
  headline = "Lo-Fi Dummy Headline Goes Here",
  description = "Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.",
  primaryCtaLabel = "Get Started",
  secondaryCtaLabel = "Learn More",
  onPrimaryCta,
  onSecondaryCta,
}: LandingHeroProps) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 pt-14 pb-16 text-center sm:px-8 sm:pt-20">
      <span className="label-micro">{eyebrow}</span>

      <h1 className="mt-4 max-w-2xl text-[clamp(2rem,4.5vw,3.125rem)] font-bold leading-[1.12] tracking-[-0.03em] text-text-primary">
        {headline}
      </h1>

      <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-text-secondary">
        {description}
      </p>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" size="lg" onClick={onPrimaryCta}>
          {primaryCtaLabel}
        </Button>
        <Button variant="secondary" size="lg" onClick={onSecondaryCta}>
          {secondaryCtaLabel}
        </Button>
      </div>

      {/* Hero Visual Placeholder matching Figma Landing Page — Lo-Fi (Dummy) */}
      <div
        id="features"
        className="mt-12 flex aspect-[16/9] w-full items-center justify-center rounded-[var(--radius-xl)] border border-border-subtle bg-surface-placeholder/55"
      >
        <div className="flex flex-col items-center gap-2 text-text-muted">
          <ImageIcon className="h-6 w-6" />
          <span className="label-micro">IMAGE PLACEHOLDER</span>
        </div>
      </div>
    </section>
  );
}
