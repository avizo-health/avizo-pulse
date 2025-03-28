import { NavItem, Settings } from "./types";

export const DEFAULT_PARAMETERS: Record<string, {
  name: string;
  unit: string;
  minValue: number;
  maxValue: number;
  color: string;
}> = {
  glucose: {
    name: "Glicose",
    unit: "mg/dL",
    minValue: 70,
    maxValue: 180,
    color: "#FFD600"
  },
  heartRate: {
    name: "Freq. Cardíaca",
    unit: "bpm",
    minValue: 60,
    maxValue: 100,
    color: "#38A169"
  },
  oxygen: {
    name: "SpO₂",
    unit: "%",
    minValue: 95,
    maxValue: 100,
    color: "#3182CE"
  },
  temperature: {
    name: "Temperatura",
    unit: "°C",
    minValue: 36,
    maxValue: 37.5,
    color: "#FFA500"
  },
  bloodPressure: {
    name: "Pressão Arterial",
    unit: "mmHg",
    minValue: 90,
    maxValue: 140,
    color: "#38A169"
  }
};

export const DEFAULT_SETTINGS: Settings = {
  glucose: {
    low: 70,
    high: 180
  },
  heartRate: {
    low: 60,
    high: 100
  },
  oxygen: {
    low: 95
  },
  temperature: {
    low: 36,
    high: 37.5
  },
  bloodPressure: {
    systolicLow: 90,
    systolicHigh: 140,
    diastolicLow: 60,
    diastolicHigh: 90
  }
};

export const NAVIGATION_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Início",
    icon: "home",
    path: "/"
  },
  {
    id: "diary",
    label: "Diário",
    icon: "book",
    path: "/diary"
  },
  {
    id: "alerts",
    label: "Alarmes",
    icon: "notifications",
    path: "/alarms"
  },
  {
    id: "reports",
    label: "Relatórios",
    icon: "bar_chart",
    path: "/reports"
  },
  {
    id: "settings",
    label: "Config.",
    icon: "settings",
    path: "/settings"
  }
];

export const CONNECTION_STATUSES = {
  connected: {
    status: "connected" as const,
    message: "Mantenha seu telefone próximo ao seu dispositivo para receber leituras a cada minuto.",
    icon: "bluetooth_connected",
    colorClass: "text-info bg-blue-50"
  },
  disconnected: {
    status: "disconnected" as const,
    message: "Perda de sinal - as leituras serão retomadas quando a conexão for restabelecida.",
    icon: "bluetooth_disabled",
    colorClass: "text-critical bg-red-50"
  },
  scanning: {
    status: "scanning" as const,
    message: "Escaneie manualmente para preencher os dados das últimas horas.",
    icon: "sync_problem",
    colorClass: "text-alert bg-orange-50"
  }
};
