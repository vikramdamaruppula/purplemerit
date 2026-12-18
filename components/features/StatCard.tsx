import type { ReactNode } from "react";
import { Card, TrendUpIcon } from "@/components/ui";

export interface StatCardProps {
  label: string;
  value: string;
  trend: string;
  icon: ReactNode;
}

export function StatCard({ label, value, trend, icon }: StatCardProps) {
  return (
    <Card padding="sm" className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5 rounded-[var(--radius-sm)] bg-surface-stat px-3 py-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-badge-lavender-bg text-badge-lavender-icon">
          {icon}
        </span>
        <div className="flex flex-col">
          <span className="text-xs text-text-muted">{label}</span>
          <span className="text-kpi">{value}</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 px-1 text-xs">
        <TrendUpIcon className="h-3.5 w-3.5 text-success" />
        <span className="font-semibold text-success">{trend.split(" ")[0]}</span>
        <span className="text-text-muted">
          {trend.split(" ").slice(1).join(" ")}
        </span>
      </div>
    </Card>
  );
}
