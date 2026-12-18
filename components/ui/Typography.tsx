import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type HeadingElement = "h1" | "h2" | "h3" | "h4";
type HeadingVariant = "display" | "page" | "section" | "card" | "sub";

const HEADING_VARIANT_CLASSES: Record<HeadingVariant, string> = {
  display: "heading-display",
  page: "heading-page",
  section: "heading-section",
  card: "heading-card",
  sub: "text-sm font-semibold leading-snug text-text-primary",
};

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: HeadingElement;
  variant?: HeadingVariant;
  children: ReactNode;
}

export function Heading({
  as: Component = "h2",
  variant = "section",
  className,
  children,
  ...props
}: HeadingProps) {
  return (
    <Component
      className={cn(HEADING_VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </Component>
  );
}

type TextElement = "p" | "span" | "div" | "label";
type TextVariant = "body" | "subtitle" | "caption" | "micro" | "kpi";

const TEXT_VARIANT_CLASSES: Record<TextVariant, string> = {
  body: "text-body",
  subtitle: "text-subtitle",
  caption: "text-caption",
  micro: "label-micro",
  kpi: "text-kpi",
};

export interface TextProps extends HTMLAttributes<HTMLElement> {
  as?: TextElement;
  variant?: TextVariant;
  children: ReactNode;
}

export function Text({
  as: Component = "p",
  variant = "body",
  className,
  children,
  ...props
}: TextProps) {
  return (
    <Component
      className={cn(TEXT_VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </Component>
  );
}
