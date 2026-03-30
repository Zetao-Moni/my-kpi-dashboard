"use client";

import { useKpi } from "@/components/kpi-provider";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDurationJa } from "@/lib/format-duration";
import { OPERATOR_STATUS_LABEL, type OperatorStatus } from "@/types/kpi";
import { cn } from "@/lib/utils";

const STATUS_RING: Record<OperatorStatus, string> = {
  talking: "ring-emerald-500/40",
  waiting: "ring-sky-500/40",
  wrapping: "ring-amber-500/40",
  away: "ring-slate-500/40",
};

const STATUS_DOT: Record<OperatorStatus, string> = {
  talking: "bg-emerald-400",
  waiting: "bg-sky-400",
  wrapping: "bg-amber-400",
  away: "bg-slate-400",
};

export function OperatorsView() {
  const { data, error } = useKpi();

  if (error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error}
      </p>
    );
  }

  if (!data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-36 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {data.operators.map((op) => (
        <Card
          key={op.id}
          className={cn("ring-2 transition-shadow", STATUS_RING[op.status])}
        >
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base font-semibold">{op.name}</CardTitle>
              <span className="font-mono text-xs text-muted-foreground">
                {op.id}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2">
              <span
                className={cn("size-2.5 shrink-0 rounded-full", STATUS_DOT[op.status])}
              />
              <span className="text-sm font-medium">
                {OPERATOR_STATUS_LABEL[op.status]}
              </span>
            </div>
            <p className="font-mono text-sm tabular-nums text-muted-foreground">
              継続: {formatDurationJa(op.durationSeconds)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
