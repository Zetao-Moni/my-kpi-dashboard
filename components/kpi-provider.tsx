"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { DashboardData } from "@/types/kpi";

type KpiContextValue = {
  data: DashboardData | null;
  error: string | null;
};

const KpiContext = createContext<KpiContextValue | null>(null);

export function KpiProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/kpi");
        if (!res.ok) throw new Error("fetch failed");
        const json = (await res.json()) as DashboardData;
        if (!cancelled) {
          setData(json);
          setError(null);
        }
      } catch {
        if (!cancelled) setError("KPI の取得に失敗しました");
      }
    }

    void load();
    const id = window.setInterval(load, 5000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const value = useMemo(() => ({ data, error }), [data, error]);

  return <KpiContext.Provider value={value}>{children}</KpiContext.Provider>;
}

export function useKpi() {
  const ctx = useContext(KpiContext);
  if (!ctx) {
    throw new Error("useKpi must be used within KpiProvider");
  }
  return ctx;
}
