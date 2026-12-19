"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { endAuthSession } from "@/lib/auth-session";
import { useCreatorProfile } from "@/lib/creator-profile";
import {
  AnalyticsIcon,
  Avatar,
  Badge,
  BoltIcon,
  BookOpenIcon,
  CalendarIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  HandshakeIcon,
  HomeIcon,
  ImageIcon,
  LogOutIcon,
  MessageIcon,
  WalletIcon,
} from "@/components/ui";

export type NavItemId =
  | "home"
  | "bookings"
  | "messages"
  | "analytics"
  | "brands"
  | "automation"
  | "scheduling"
  | "wallet"
  | "learn";

interface NavItem {
  id: NavItemId;
  label: string;
  href: string;
  icon: ReactNode;
  badgeCount?: number;
}

interface NavGroup {
  title: string;
  items: readonly NavItem[];
}

const NAV_GROUPS: readonly NavGroup[] = [
  {
    title: "OVERVIEW",
    items: [
      { id: "home", label: "Home", href: "/studio", icon: <HomeIcon className="h-4 w-4" /> },
      {
        id: "bookings",
        label: "Bookings",
        href: "/bookings",
        icon: <CalendarIcon className="h-4 w-4" />,
      },
      {
        id: "messages",
        label: "Messages",
        href: "/studio?section=messages",
        icon: <MessageIcon className="h-4 w-4" />,
      },
      {
        id: "analytics",
        label: "Analytics",
        href: "/studio?section=analytics",
        icon: <AnalyticsIcon className="h-4 w-4" />,
      },
    ],
  },
  {
    title: "MAIN",
    items: [
      {
        id: "brands",
        label: "Brands & Work",
        href: "/studio?section=brands",
        icon: <HandshakeIcon className="h-4 w-4" />,
        badgeCount: 3,
      },
      {
        id: "automation",
        label: "DM Automation",
        href: "/studio?section=automation",
        icon: <BoltIcon className="h-4 w-4" />,
      },
      {
        id: "scheduling",
        label: "Scheduling Posts",
        href: "/studio?section=scheduling",
        icon: <ImageIcon className="h-4 w-4" />,
      },
    ],
  },
  {
    title: "MORE",
    items: [
      {
        id: "wallet",
        label: "Wallet & Earnings",
        href: "/studio?section=wallet",
        icon: <WalletIcon className="h-4 w-4" />,
      },
      {
        id: "learn",
        label: "Learn & Earn",
        href: "/studio?section=learn",
        icon: <BookOpenIcon className="h-4 w-4" />,
      },
    ],
  },
];

export interface AppSidebarProps {
  activeNav?: NavItemId;
  onSelectNav?: (id: NavItemId) => void;
  onOpenWebsitePreview?: () => void;
  onBeforeNavigate?: (href: string) => boolean;
  className?: string;
}

export function AppSidebar({
  activeNav,
  onSelectNav,
  onOpenWebsitePreview,
  onBeforeNavigate,
  className,
}: AppSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const profile = useCreatorProfile();

  const resolvedActive: NavItemId =
    activeNav ??
    (pathname?.startsWith("/bookings") ? "bookings" : "home");

  const websiteUsername = profile?.username || "aanya";
  const websiteInitials =
    profile && (profile.firstName || profile.lastName)
      ? `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}`.toUpperCase() || "AK"
      : "AK";

  const navigateTo = (href: string, navId?: NavItemId) => {
    if (onBeforeNavigate && !onBeforeNavigate(href)) {
      return;
    }
    if (navId) {
      onSelectNav?.(navId);
    }
    router.push(href);
  };

  return (
    <aside
      aria-label="Primary Navigation"
      className={cn(
        "flex h-full w-[var(--sidebar-width)] shrink-0 flex-col justify-between border-r border-border-subtle bg-surface-sidebar px-3.5 py-4",
        className,
      )}
    >
      <div className="flex flex-col gap-4">
        {/* Brand Header */}
        <div className="flex items-center gap-2.5 px-1">
          <span
            aria-hidden="true"
            className="h-5 w-5 rounded-[5px] bg-surface-dark"
          />
          <span className="text-[15px] font-semibold tracking-tight text-text-primary">
            Creators.app
          </span>
        </div>

        {/* YOUR WEBSITE Selector */}
        <div className="flex flex-col gap-1.5">
          <span className="label-micro px-1">YOUR WEBSITE</span>
          <button
            type="button"
            onClick={() => {
              if (onOpenWebsitePreview) {
                if (onBeforeNavigate && !onBeforeNavigate("/onboarding/website")) return;
                onOpenWebsitePreview();
                return;
              }
              navigateTo("/onboarding/website");
            }}
            className="flex w-full items-center justify-between gap-2 rounded-[var(--radius-lg)] border border-border-subtle bg-surface px-2.5 py-2 text-left shadow-[var(--shadow-xs)] transition-colors hover:border-text-muted cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-2">
              <Avatar
                src={profile?.avatarUrl}
                initials={websiteInitials}
                size="sm"
                tone="dark"
              />
              <span className="truncate text-xs font-medium text-text-primary">
                creators.app/{websiteUsername}
              </span>
            </span>
            <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-text-muted" />
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex flex-col gap-4">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className="flex flex-col gap-1">
              <span className="label-micro px-2 pb-0.5">{group.title}</span>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const isActive = item.id === resolvedActive;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => navigateTo(item.href, item.id)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-[13px] transition-all cursor-pointer",
                          isActive
                            ? "bg-surface font-medium text-text-primary shadow-[var(--shadow-xs)] border border-border-surface"
                            : "font-normal text-text-secondary hover:bg-surface/60 hover:text-text-primary border border-transparent",
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              isActive
                                ? "text-text-primary"
                                : "text-text-muted",
                            )}
                          >
                            {item.icon}
                          </span>
                          <span>{item.label}</span>
                        </span>
                        {item.badgeCount !== undefined && (
                          <Badge
                            variant="danger"
                            className="h-4 min-w-4 justify-center px-1 text-[10px]"
                          >
                            {item.badgeCount}
                          </Badge>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <div className="flex min-w-0 items-center gap-2.5 rounded-[var(--radius-lg)] border border-border-subtle bg-surface px-2.5 py-2 shadow-[var(--shadow-xs)]">
          <Avatar initials="KD" size="md" tone="dark" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-semibold text-text-primary">
              Karina Dang
            </span>
            <span className="truncate text-[11px] text-text-muted">
              karinadang.design@gmail.com
            </span>
          </span>
          <ChevronsUpDownIcon className="ml-auto h-3.5 w-3.5 shrink-0 text-text-muted" />
        </div>
        <button
          type="button"
          onClick={() => {
            endAuthSession();
            router.replace("/");
          }}
          className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-[13px] text-text-secondary transition-colors hover:bg-surface/60 hover:text-text-primary cursor-pointer"
        >
          <LogOutIcon className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
