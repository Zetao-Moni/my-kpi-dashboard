import { readFileSync } from "fs";
import path from "path";
import { NextResponse } from "next/server";

import type {
  Operator,
  OperatorStatus,
  ResponseTimeDistribution,
  DashboardData,
  RawData,
} from "@/types/kpi";
import { OPERATOR_STATUS_LABEL } from "@/types/kpi";

function loadRaw(): RawData {
  const file = path.join(process.cwd(), "data.json");
  const json = readFileSync(file, "utf-8");
  return JSON.parse(json) as RawData;
}

function durationSecondsFromStart(startIso: string, nowMs: number): number {
  const t = new Date(startIso).getTime();
  return Math.max(0, Math.floor((nowMs - t) / 1000));
}

function computeOccupancy(raw: RawData): number {
  const n = raw.operators.length;
  if (n === 0) return 0;
  const busy = raw.operators.filter(
    (o) => o.status === "talking" || o.status === "wrapping"
  ).length;
  return Math.round((busy / n) * 1000) / 10;
}

function computeIsCritical(raw: RawData, abandonRate: number): boolean {
  if (raw.queueCount > 5) return true;
  if (abandonRate > 15) return true;
  if (raw.serviceLevel < 75) return true;
  return false;
}

function responseTimeDistributionFromRaw(
  rawResponseTimes: number[]
): ResponseTimeDistribution {
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;

  for (const t of rawResponseTimes) {
    const sec = Number(t);
    if (!Number.isFinite(sec) || sec < 0) continue;

    if (sec < 10) b0 += 1;
    else if (sec < 20) b1 += 1;
    else b2 += 1;
  }

  return {
    buckets: [
      { label: "0–10s", count: b0 },
      { label: "10–20s", count: b1 },
      { label: "20s+", count: b2 },
    ],
  };
}

function statusDistribution(
  operators: RawData["operators"]
): DashboardData["statusDistribution"] {
  const counts = new Map<OperatorStatus, number>();
  for (const op of operators) {
    counts.set(op.status, (counts.get(op.status) ?? 0) + 1);
  }
  return (["talking", "waiting", "wrapping", "away"] as const).map(
    (status) => ({
      status,
      label: OPERATOR_STATUS_LABEL[status],
      count: counts.get(status) ?? 0,
    })
  );
}

export function GET() {
  try {
    const raw = loadRaw();
    const nowMs = Date.now();
    const occupancy = computeOccupancy(raw);
    const isCritical = computeIsCritical(raw, raw.abandonRate);

    const operators: Operator[] = raw.operators.map((o) => ({
      id: o.id,
      name: o.name,
      status: o.status,
      startTime: o.startTime,
      durationSeconds: durationSecondsFromStart(o.startTime, nowMs),
    }));

    const payload: DashboardData = {
      queueCount: raw.queueCount,
      serviceLevel: raw.serviceLevel,
      abandonRate: raw.abandonRate,
      occupancy,
      isCritical,
      operators,
      history: raw.history,
      responseTimeDistribution:
        responseTimeDistributionFromRaw(raw.rawResponseTimes),
      statusDistribution: statusDistribution(raw.operators),
    };

    return NextResponse.json(payload);
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to load KPI data" },
      { status: 500 }
    );
  }
}
