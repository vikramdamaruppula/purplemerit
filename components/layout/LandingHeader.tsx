"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, CloseIcon, MenuIcon } from "@/components/ui";

export interface NavLinkItem {
  label: string;
  href: string;
}

const DEFAULT_NAV_LINKS: readonly NavLinkItem[] = [
  { label: "Nav 1", href: "#features" },
  { label: "Nav 2", href: "#creators" },
  { label: "Nav 3", href: "#pricing" },
  { label: "Nav 4", href: "/studio" },
];

export interface LandingHeaderProps {
  links?: readonly NavLinkItem[];
  signInLabel?: string;
  ctaLabel?: string;
  onSignInClick?: () => void;
  onCtaClick?: () => void;
}

export function LandingHeader({
  links = DEFAULT_NAV_LINKS,
  signInLabel = "Sign In",
  ctaLabel = "Join as a Creator",
  onSignInClick,
  onCtaClick,
}: LandingHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border-surface bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Brand Logo Mark */}
        <Link href="/" className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-6 w-6 rounded-[6px] bg-surface-dark"
          />
          <span className="text-[15px] font-semibold tracking-tight text-text-primary">
            Creators.app
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {links.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-[13px] font-medium text-text-secondary transition-colors hover:text-text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions: Sign In + Join as a Creator */}
        <div className="hidden items-center gap-2 md:flex">
          {onSignInClick ? (
            <Button variant="ghost" size="sm" onClick={onSignInClick}>
              {signInLabel}
            </Button>
          ) : (
            <Link
              href="/signin"
              className="inline-flex h-8 items-center justify-center rounded-[var(--radius-sm)] px-3 text-[13px] font-medium text-text-secondary transition-colors hover:bg-surface-muted hover:text-text-primary"
            >
              {signInLabel}
            </Link>
          )}
          <Button variant="primary" size="sm" onClick={onCtaClick}>
            {ctaLabel}
          </Button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-border-subtle text-text-primary md:hidden cursor-pointer"
        >
          {mobileMenuOpen ? (
            <CloseIcon className="h-4 w-4" />
          ) : (
            <MenuIcon className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="border-t border-border-surface bg-surface px-5 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {links.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-medium text-text-secondary hover:text-text-primary"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              {onSignInClick ? (
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignInClick();
                  }}
                >
                  {signInLabel}
                </Button>
              ) : (
                <Link
                  href="/signin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex h-9 w-full items-center justify-center rounded-[var(--radius-sm)] border border-border-subtle bg-surface text-[13px] font-medium text-text-primary"
                >
                  {signInLabel}
                </Link>
              )}
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => {
                  setMobileMenuOpen(false);
                  onCtaClick?.();
                }}
              >
                {ctaLabel}
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
