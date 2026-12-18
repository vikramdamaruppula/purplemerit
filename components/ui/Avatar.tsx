import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "full";
export type AvatarTone = "dark" | "muted" | "brand";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-7 w-7 text-[11px]",
  md: "h-8 w-8 text-xs",
  lg: "h-10 w-10 text-sm",
  xl: "h-14 w-14 text-base",
  full: "h-full w-full text-base",
};

const TONE_CLASSES: Record<AvatarTone, string> = {
  dark: "bg-surface-dark text-text-on-dark",
  muted: "bg-surface-muted text-text-primary",
  brand: "bg-brand text-brand-foreground",
};

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  initials: string;
  src?: string | null;
  alt?: string;
  size?: AvatarSize;
  tone?: AvatarTone;
  ring?: boolean;
}

export function Avatar({
  initials,
  src,
  alt,
  size = "md",
  tone = "dark",
  ring = false,
  className,
  ...props
}: AvatarProps) {
  return (
    <div
      className={cn(
        "inline-flex aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold uppercase leading-none select-none",
        SIZE_CLASSES[size],
        !src && TONE_CLASSES[tone],
        src && "bg-surface-muted",
        ring && "ring-2 ring-brand ring-offset-2 ring-offset-surface",
        className,
      )}
      {...props}
    >
      {src ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={src}
          alt={alt ?? initials}
          className="block h-full w-full object-cover object-center"
        />
      ) : (
        initials.slice(0, 2)
      )}
    </div>
  );
}
