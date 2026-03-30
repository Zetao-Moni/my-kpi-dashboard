"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { useKpi } from "@/components/kpi-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

/** ドーナツ: オペレーター状態（--chart-1〜4 と対応） */
const STATUS_COLORS: Record<string, string> = {
  talking: "var(--chart-1)",
  waiting: "var(--chart-2)",
  wrapping: "var(--chart-3)",
  away: "var(--chart-4)",
};

/** 棒: 応答が遅いほど暖色寄り */
const BUCKET_FILLS = [
  "var(--chart-bucket-1)",
  "var(--chart-bucket-2)",
  "var(--chart-bucket-3)",
] as const;

export function DashboardView() {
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
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
        <Skeleton className="h-80 rounded-xl md:col-span-2" />
        <Skeleton className="h-80 rounded-xl md:col-span-2" />
        <Skeleton className="h-72 rounded-xl md:col-span-2" />
      </div>
    );
  }

  const pieData = data.statusDistribution.filter((d) => d.count > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="待ち呼数"
          value={String(data.queueCount)}
          unit="件"
          hint="キュー滞留"
        />
        <KpiCard
          title="応答率"
          value={data.serviceLevel.toFixed(1)}
          unit="%"
          hint="SLA 目標対比"
        />
        <KpiCard
          title="放棄率"
          value={data.abandonRate.toFixed(1)}
          unit="%"
          hint="履歴から算出"
        />
        <KpiCard
          title="稼働率"
          value={data.occupancy.toFixed(1)}
          unit="%"
          hint="通話・後処理 / 全員"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle>入電 vs 完了（過去1時間相当）</CardTitle>
            <CardDescription>履歴サンプルの推移</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.history}>
                  <defs>
                    <linearGradient id="fillCalls" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--chart-inbound)"
                        stopOpacity={0.45}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--chart-inbound)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient id="fillDone" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="var(--chart-completed)"
                        stopOpacity={0.45}
                      />
                      <stop
                        offset="95%"
                        stopColor="var(--chart-completed)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="time" tick={{ fill: "var(--muted-foreground)" }} />
                  <YAxis tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="calls"
                    name="入電"
                    stroke="var(--chart-inbound)"
                    strokeWidth={2.5}
                    fill="url(#fillCalls)"
                  />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    name="完了"
                    stroke="var(--chart-completed)"
                    strokeWidth={2.5}
                    fill="url(#fillDone)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-border pb-4">
            <CardTitle>オペレーター状態</CardTitle>
            <CardDescription>ステータス分布</CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={64}
                    outerRadius={96}
                    paddingAngle={2}
                    stroke="var(--background)"
                    strokeWidth={2}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] ?? "var(--chart-5)"}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-4">
          <CardTitle>応答時間の分布</CardTitle>
          <CardDescription>集計バケット（rawResponseTimes から）</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.responseTimeDistribution.buckets}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="label" tick={{ fill: "var(--muted-foreground)" }} />
                <YAxis tick={{ fill: "var(--muted-foreground)" }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="count" name="件数" radius={[6, 6, 0, 0]}>
                  {data.responseTimeDistribution.buckets.map((bucket, i) => (
                    <Cell
                      key={bucket.label}
                      fill={BUCKET_FILLS[i % BUCKET_FILLS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({
  title,
  value,
  unit,
  hint,
}: {
  title: string;
  value: string;
  unit: string;
  hint: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="font-mono text-3xl tabular-nums">
          {value}
          <span className="ml-1 text-lg font-normal text-muted-foreground">
            {unit}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="text-xs text-muted-foreground">{hint}</CardContent>
    </Card>
  );
}
