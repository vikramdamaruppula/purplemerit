"use client";

import { useState } from "react";
import { ACCENT_SWATCHES, FONT_PRESETS } from "@/lib/theme";
import { useCreatorProfile, type CreatorProfileData } from "@/lib/creator-profile";
import type { AccentThemeId, FontPresetId } from "@/types/theme";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CheckIcon,
  ChevronDownIcon,
  CreditCardIcon,
  ImageIcon,
  LinkIcon,
  SendIcon,
} from "@/components/ui";
import { cn } from "@/lib/cn";

export interface WebsiteCustomizerProps {
  accent: AccentThemeId;
  font: FontPresetId;
  profile?: CreatorProfileData | null;
  onChangeAccent: (accent: AccentThemeId) => void;
  onChangeFont: (font: FontPresetId) => void;
  onComplete?: () => void;
  onSkip?: () => void;
}

export function WebsiteCustomizer({
  accent,
  font,
  profile: profileProp,
  onChangeAccent,
  onChangeFont,
  onComplete,
  onSkip,
}: WebsiteCustomizerProps) {
  const [navTab, setNavTab] = useState<"home" | "exclusive">("home");
  const [feedFilter, setFeedFilter] = useState<"all" | "members" | "public">("all");
  const storedProfile = useCreatorProfile();

  const activeProfile = profileProp ?? storedProfile;
  const displayName =
    activeProfile && (activeProfile.firstName || activeProfile.lastName)
      ? `${activeProfile.firstName} ${activeProfile.lastName}`.trim()
      : "Maya Chen";
  const displayUsername = activeProfile?.username || "aanya";
  const displayInitials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "MC";

  return (
    <div className="flex flex-col gap-5">
      {/* Top Page Title matching 3g */}
      <div className="text-center">
        <h1 className="text-[26px] font-bold leading-[1.2] tracking-[-0.025em] text-text-primary">
          Here&apos;s your website
        </h1>
        <p className="mt-1 text-[13px] font-normal leading-[1.45] text-text-muted">
          Preview and customize the look — you can always change this later.
        </p>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_344px]">
        {/* Left: Live Creator Website Preview Frame + Bottom Actions */}
        <div className="flex flex-col gap-4">
          <Card variant="elevated" padding="none" className="overflow-hidden">
            {/* Browser Chrome */}
            <div className="flex items-center gap-3 border-b border-border-surface bg-surface-subtle px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-surface-placeholder" />
                <span className="h-2.5 w-2.5 rounded-full bg-surface-placeholder" />
                <span className="h-2.5 w-2.5 rounded-full bg-surface-placeholder" />
              </div>
              <div className="rounded-full border border-border-surface bg-surface px-3 py-0.5 text-[11px] font-medium text-text-secondary">
                creators.app/{displayUsername}
              </div>
            </div>

            {/* Preview Nav */}
            <div className="flex items-end justify-between border-b border-border-surface px-5 pt-2.5">
              <div role="tablist" className="flex items-center gap-5">
                {(
                  [
                    { id: "home", label: "Home" },
                    { id: "exclusive", label: "Exclusive" },
                  ] as const
                ).map((tab) => {
                  const active = navTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setNavTab(tab.id)}
                      className={cn(
                        "relative pb-2.5 text-[11.5px] font-medium transition-colors cursor-pointer",
                        active
                          ? "font-semibold text-text-primary after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-text-primary"
                          : "text-text-muted hover:text-text-primary",
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 pb-2">
                <Button
                  variant="ghost"
                  size="xs"
                  className="h-7 px-2 text-[11px] font-medium text-text-primary"
                >
                  Log In
                </Button>
                <Button
                  variant="brand"
                  size="xs"
                  className="h-7 px-3 text-[11px] font-medium"
                >
                  Join
                </Button>
                <button
                  type="button"
                  aria-label="Share website"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-sm)] text-text-muted transition-colors hover:bg-surface-muted hover:text-text-primary cursor-pointer"
                >
                  <SendIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Preview Body */}
            <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-[198px_1fr_192px]">
              {/* Profile Column */}
              <div className="flex flex-col gap-3">
                <Card padding="none" className="overflow-hidden">
                  {/* Tall Cover Banner matching Figma 3g */}
                  <div
                    className="relative h-[168px] w-full overflow-hidden"
                    style={{
                      background:
                        "linear-gradient(180deg, #b8aeb8 0%, #d8c2bc 34%, #f4cbb4 68%, #d88f79 100%)",
                    }}
                  >
                    <svg
                      viewBox="0 0 200 170"
                      aria-hidden="true"
                      className="h-full w-full"
                      preserveAspectRatio="xMidYMid slice"
                    >
                      <defs>
                        <radialGradient id="sunGlow" cx="62%" cy="55%" r="48%">
                          <stop offset="0%" stopColor="#fff4de" stopOpacity="0.85" />
                          <stop offset="55%" stopColor="#f5c09e" stopOpacity="0.35" />
                          <stop offset="100%" stopColor="#f5c09e" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <rect width="200" height="170" fill="url(#sunGlow)" />
                      <path
                        d="M0 132 Q65 126 125 131 T200 128 L200 170 L0 170 Z"
                        fill="#4b3b4c"
                        opacity="0.72"
                      />
                      <path
                        d="M58 134 C72 118 82 104 94 92 L126 62 C129 60 133 63 130 67 L106 96 C113 108 118 122 122 134 Z"
                        fill="#201824"
                        opacity="0.85"
                      />
                      <circle cx="96" cy="82" r="8" fill="#201824" opacity="0.85" />
                    </svg>
                  </div>

                  <div className="relative z-10 flex flex-col items-center px-3 pb-4 text-center">
                    {/* Exact 1:1 Circular Profile Avatar overlapping Cover */}
                    <div className="relative z-10 -mt-[26px] mb-2.5 flex h-[52px] w-[52px] aspect-square shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-brand bg-surface">
                      <Avatar
                        src={activeProfile?.avatarUrl}
                        alt={displayName}
                        initials={displayInitials}
                        size="full"
                        tone="dark"
                      />
                    </div>

                    <h4 className="inline-flex items-center justify-center gap-1 text-[13px] font-semibold leading-tight text-text-primary">
                      <span>{displayName}</span>
                      <span
                        aria-hidden="true"
                        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-border-subtle bg-surface-subtle text-text-secondary"
                      >
                        <CheckIcon className="h-2 w-2" />
                      </span>
                    </h4>

                    <p className="mt-1.5 text-[9.5px] leading-[1.45] text-text-muted">
                      Yoga teacher &amp; wellness coach · slow living advocate. Sharing what&apos;s helping me build a life that feels good, one mindful step at a time.{" "}
                      <span className="whitespace-nowrap font-semibold text-text-primary">
                        see more
                      </span>
                    </p>

                    <div className="mt-3.5 flex w-full items-center gap-1.5">
                      <Button
                        variant="brand"
                        size="xs"
                        className="h-7 flex-1 px-2 text-[10px] font-medium"
                      >
                        Send Enquiry
                      </Button>
                      <Button
                        variant="secondary"
                        size="xs"
                        className="h-7 px-2.5 text-[10px] font-medium"
                        rightIcon={<ChevronDownIcon className="h-3 w-3" />}
                      >
                        Connect
                      </Button>
                    </div>
                  </div>
                </Card>

                <Card padding="sm" variant="subtle" className="p-3">
                  <span className="block text-left text-[11px] font-semibold text-text-primary">
                    Highlights
                  </span>
                  <div className="mt-2.5 grid grid-cols-5 gap-1">
                    {["Yoga", "Recipes", "Studio", "Gear", "Travel"].map((item) => (
                      <div key={item} className="flex flex-col items-center gap-1">
                        <div className="aspect-square w-full rounded-[var(--radius-xs)] bg-surface-placeholder/55" />
                        <span className="text-center text-[7.5px] leading-none text-text-muted">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Center Feed */}
              <div className="flex flex-col gap-3.5">
                <div role="tablist" className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "all", label: "All" },
                      { id: "members", label: "Members Only" },
                      { id: "public", label: "Public" },
                    ] as const
                  ).map((chip) => {
                    const active = feedFilter === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFeedFilter(chip.id)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-colors cursor-pointer",
                          active
                            ? "border-surface-dark bg-surface-dark text-text-on-dark"
                            : "border-border-subtle bg-surface text-text-secondary hover:bg-surface-subtle",
                        )}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>

                {/* Post 1 */}
                <div className="flex flex-col gap-1.5 text-left">
                  <span className="text-[11px] font-semibold text-text-primary">
                    Recent
                  </span>
                  <span className="text-[9.5px] text-text-muted">
                    Pinned · 1h ago
                  </span>
                  <div className="grid h-[172px] grid-cols-[1.15fr_1fr] gap-1.5">
                    <div className="flex h-full items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                    <div className="grid h-full grid-cols-2 grid-rows-2 gap-1.5">
                      <div className="flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                        <ImageIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                        <ImageIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                        <ImageIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex items-center justify-center rounded-[var(--radius-sm)] bg-text-secondary text-xs font-semibold text-text-on-dark">
                        +3
                      </div>
                    </div>
                  </div>
                  <p className="pt-0.5 text-[11px] font-medium leading-snug text-text-primary">
                    Sunday market haul + what&apos;s in my studio bag this week
                  </p>
                </div>

                {/* Post 2 */}
                <div className="flex flex-col gap-1 border-t border-border-surface pt-3 text-left">
                  <span className="text-[9.5px] text-text-muted">2h ago</span>
                  <p className="text-[10px] leading-[1.45] text-text-secondary">
                    Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students&apos; bodies, rest is a practice not a reward, and the...{" "}
                    <span className="whitespace-nowrap font-semibold text-text-primary">
                      see more
                    </span>
                  </p>
                </div>

                {/* Post 3 */}
                <div className="flex flex-col gap-1.5 border-t border-border-surface pt-3 text-left">
                  <span className="text-[9.5px] text-text-muted">5h ago</span>
                  <div className="grid h-[156px] grid-cols-[1.15fr_1fr] gap-1.5">
                    <div className="flex h-full items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                      <ImageIcon className="h-4 w-4" />
                    </div>
                    <div className="grid h-full grid-rows-2 gap-1.5">
                      <div className="flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                        <ImageIcon className="h-3.5 w-3.5" />
                      </div>
                      <div className="flex items-center justify-center rounded-[var(--radius-sm)] bg-surface-placeholder/75 text-text-secondary">
                        <ImageIcon className="h-3.5 w-3.5" />
                      </div>
                    </div>
                  </div>
                  <p className="pt-0.5 text-[11px] font-medium text-text-primary">
                    Studio shoot
                  </p>
                  <span className="text-[9.5px] text-text-muted">16h ago</span>
                </div>
              </div>

              {/* Right Column: Upcoming Event + Subscriptions */}
              <div className="flex flex-col gap-3.5">
                <Card
                  variant="gradient"
                  padding="sm"
                  className="flex min-h-[154px] flex-col justify-between gap-3 p-3.5 text-left"
                >
                  <div className="flex flex-col gap-2.5">
                    <Badge
                      variant="dark"
                      dot
                      className="w-fit border-white/15 bg-white/15 px-2 py-0.5 text-[8.5px] font-semibold tracking-wider text-white"
                    >
                      UPCOMING EVENT
                    </Badge>
                    <p className="text-[12px] font-semibold leading-[1.35] text-text-on-dark">
                      Live Q&amp;A: Building a Slow Morning Routine
                    </p>
                    <Button
                      variant="inverted"
                      size="xs"
                      className="mt-0.5 h-6 w-fit px-2.5 text-[10px] font-semibold"
                    >
                      Set Reminder
                    </Button>
                  </div>
                  <div className="flex items-center justify-center gap-1 pt-1">
                    <span className="h-1 w-3 rounded-full bg-white" />
                    <span className="h-1 w-1 rounded-full bg-white/40" />
                    <span className="h-1 w-1 rounded-full bg-white/40" />
                  </div>
                </Card>

                <div className="flex flex-col gap-2.5 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-text-primary">
                      Subscriptions
                    </span>
                    <span className="text-[10px] text-text-muted">
                      View all ›
                    </span>
                  </div>

                  {[
                    {
                      name: "Community",
                      price: "₹199",
                      desc: "Community posts & Lives",
                    },
                    {
                      name: "Inner Circle",
                      price: "₹599",
                      desc: "Everything + 1:1 access",
                    },
                  ].map((tier) => (
                    <Card
                      key={tier.name}
                      variant="subtle"
                      padding="sm"
                      className="flex flex-col gap-1 p-3.5 text-left"
                    >
                      <div className="text-[11px] font-semibold text-text-primary">
                        {tier.name}
                      </div>
                      <div className="flex items-baseline gap-0.5 text-[15px] font-bold leading-tight text-text-primary">
                        <span>{tier.price}</span>
                        <span className="text-[10px] font-normal text-text-muted">
                          /mo
                        </span>
                      </div>
                      <p className="text-[10px] leading-snug text-text-muted">
                        {tier.desc}
                      </p>
                      <Button
                        variant="brand"
                        size="xs"
                        fullWidth
                        className="mt-2 h-7 text-[10.5px] font-medium"
                      >
                        Subscribe
                      </Button>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </Card>

          {/* Bottom Action Row aligned with the preview card */}
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="brand" size="lg" onClick={onComplete}>
              Complete Building the Website
            </Button>
            <Button variant="subtle" size="lg" onClick={onSkip}>
              Skip to Dashboard
            </Button>
          </div>
        </div>

        {/* Right: "Make it yours" Customization Controls */}
        <div className="flex flex-col gap-4">
          <Card padding="md" className="flex flex-col gap-5 p-6 text-left">
            <div>
              <h2 className="text-[17px] font-semibold leading-[1.3] tracking-[-0.015em] text-text-primary">
                Make it yours
              </h2>
              <p className="mt-1 text-[12.5px] font-normal leading-[1.45] text-text-muted">
                Pick a look for your site. You can change this anytime.
              </p>
            </div>

            {/* Color Swatches */}
            <div className="flex flex-col gap-2.5">
              <span className="text-[12px] font-medium text-text-secondary">
                Color
              </span>
              <div className="flex items-center gap-4">
                {ACCENT_SWATCHES.map((swatch) => {
                  const selected = accent === swatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => onChangeAccent(swatch.id)}
                      className="flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full border-[1.5px] transition-transform",
                          selected
                            ? "border-border-strong p-[2.5px]"
                            : "border-transparent p-[2.5px]",
                        )}
                      >
                        <span
                          className="h-full w-full rounded-full"
                          style={{ backgroundColor: swatch.hex }}
                        />
                      </span>
                      <span
                        className={cn(
                          "text-[11px]",
                          selected
                            ? "font-medium text-text-primary"
                            : "text-text-muted",
                        )}
                      >
                        {swatch.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Font Picker */}
            <div className="flex flex-col gap-2">
              <span className="text-[12px] font-medium text-text-secondary">
                Font
              </span>
              <div className="flex flex-col gap-2.5">
                {FONT_PRESETS.map((preset) => {
                  const selected = font === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => onChangeFont(preset.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-[var(--radius-sm)] border px-4 py-3 text-left text-[13px] transition-colors cursor-pointer",
                        selected
                          ? "border-border-strong bg-surface-muted font-semibold text-text-primary"
                          : "border-transparent bg-surface-muted/75 font-normal text-text-secondary hover:bg-surface-muted",
                      )}
                    >
                      <span className="text-[13px] font-medium text-text-muted">
                        Aa
                      </span>
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card padding="md" className="flex flex-col gap-3.5 p-5 text-left">
            <div className="flex items-center gap-3 text-[12px] text-text-secondary">
              <ImageIcon className="h-4 w-4 shrink-0 text-text-muted" />
              <span>Post exclusive content for your subscribers</span>
            </div>
            <div className="flex items-center gap-3 text-[12px] text-text-secondary">
              <CreditCardIcon className="h-4 w-4 shrink-0 text-text-muted" />
              <span>Sell memberships &amp; one-off unlocks</span>
            </div>
            <div className="flex items-center gap-3 text-[12px] text-text-secondary">
              <LinkIcon className="h-4 w-4 shrink-0 text-text-muted" />
              <span>Replace every other bio link with this one</span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
