export type OperatorStatus = "talking" | "waiting" | "wrapping" | "away";

export interface Operator {
  id: string;
  name: string;
  status: OperatorStatus;
  startTime: string;
  durationSeconds: number;
}

export interface HistoryData {
  time: string;
  calls: number;
  completed: number;
}

export interface ResponseTimeBucket {
  label: string;
  count: number;
}

export interface ResponseTimeDistribution {
  buckets: ResponseTimeBucket[];
}

export interface StatusDistribution {
  status: OperatorStatus;
  label: string;
  count: number;
}

export interface DashboardData {
  queueCount: number;
  serviceLevel: number;
  abandonRate: number;
  occupancy: number;
  isCritical: boolean;
  operators: Operator[];
  history: HistoryData[];
  responseTimeDistribution: ResponseTimeDistribution;
  statusDistribution: StatusDistribution[];
}

export const OPERATOR_STATUS_LABEL: Record<OperatorStatus, string> = {
  talking: "通話中",
  waiting: "待機",
  wrapping: "後処理",
  away: "離席",
};

export interface RawData {
  queueCount: number;
  serviceLevel: number;
  abandonRate: number;
  rawResponseTimes: number[];
  operators: {
    id: string;
    name: string;
    status: OperatorStatus;
    startTime: string;
  }[];
  history: HistoryData[];
}
