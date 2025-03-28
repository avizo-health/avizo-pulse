export interface HealthData {
  glucose: number;
  heart_rate: number;
  oxygen: number;
  temperature: number;
  systolic: number;
  diastolic: number;
  movement: string;
  timestamp: string;
}

export interface HealthParameter {
  id: string;
  name: string;
  value: number | null;
  unit: string;
  status: 'normal' | 'alert' | 'critical';
  minValue: number;
  maxValue: number;
  color: string;
  history: Array<{value: number, timestamp: Date}>;
  trend?: number;
}

export interface ConnectionStatus {
  status: 'connected' | 'disconnected' | 'scanning';
  message: string;
  icon: string;
}

export interface Alert {
  id: number;
  parameter: string;
  value: number;
  status: 'low' | 'high';
  timestamp: Date;
  isRead: boolean;
}

export interface DailySummary {
  inRange: number;
  low: number;
  high: number;
  average: number;
  events: number;
}

export interface Settings {
  glucose: {
    low: number;
    high: number;
  };
  heartRate: {
    low: number;
    high: number;
  };
  oxygen: {
    low: number;
  };
  temperature: {
    low: number;
    high: number;
  };
  bloodPressure: {
    systolicLow: number;
    systolicHigh: number;
    diastolicLow: number;
    diastolicHigh: number;
  };
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  path: string;
}
