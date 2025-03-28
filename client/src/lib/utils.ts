import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { HealthData, HealthParameter } from "./types";
import { DEFAULT_PARAMETERS } from "./constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateFull(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function statusFromValue(
  value: number | null, 
  min: number, 
  max: number
): 'normal' | 'alert' | 'critical' {
  if (value === null) return 'normal';
  
  // Critical if more than 20% outside range
  const lowCritical = min * 0.8;
  const highCritical = max * 1.2;
  
  if (value < lowCritical || value > highCritical) {
    return 'critical';
  }
  
  if (value < min || value > max) {
    return 'alert';
  }
  
  return 'normal';
}

export function statusToColorClass(status: 'normal' | 'alert' | 'critical'): string {
  switch (status) {
    case 'normal':
      return 'text-success bg-green-50';
    case 'alert':
      return 'text-alert bg-orange-50';
    case 'critical':
      return 'text-critical bg-red-50';
    default:
      return 'text-success bg-green-50';
  }
}

export function statusToLabel(status: 'normal' | 'alert' | 'critical'): string {
  switch (status) {
    case 'normal':
      return 'No intervalo';
    case 'alert':
      return status === 'alert' ? 'Atenção' : 'No intervalo';
    case 'critical':
      return 'Fora do intervalo';
    default:
      return 'No intervalo';
  }
}

export function calculatePercentageInRange(
  values: number[],
  min: number,
  max: number
): { inRange: number, low: number, high: number } {
  if (values.length === 0) {
    return { inRange: 0, low: 0, high: 0 };
  }
  
  const lowCount = values.filter(v => v < min).length;
  const highCount = values.filter(v => v > max).length;
  const inRangeCount = values.length - lowCount - highCount;
  
  return {
    inRange: Math.round((inRangeCount / values.length) * 100),
    low: Math.round((lowCount / values.length) * 100),
    high: Math.round((highCount / values.length) * 100)
  };
}

export function calculateTrend(history: Array<{value: number, timestamp: Date}>): number {
  if (history.length < 2) return 0;
  
  // Get the last two readings
  const sortedHistory = [...history].sort((a, b) => 
    b.timestamp.getTime() - a.timestamp.getTime()
  );
  
  const current = sortedHistory[0];
  const previous = sortedHistory[1];
  
  // Calculate difference
  return Number((current.value - previous.value).toFixed(1));
}

export function processHealthData(data: HealthData): Record<string, HealthParameter> {
  const timestamp = new Date(data.timestamp);
  
  // Process glucose data
  const glucose: HealthParameter = {
    id: 'glucose',
    name: DEFAULT_PARAMETERS.glucose.name,
    value: data.glucose,
    unit: DEFAULT_PARAMETERS.glucose.unit,
    status: statusFromValue(
      data.glucose, 
      DEFAULT_PARAMETERS.glucose.minValue, 
      DEFAULT_PARAMETERS.glucose.maxValue
    ),
    minValue: DEFAULT_PARAMETERS.glucose.minValue,
    maxValue: DEFAULT_PARAMETERS.glucose.maxValue,
    color: DEFAULT_PARAMETERS.glucose.color,
    history: [{value: data.glucose, timestamp}],
    trend: 0 // Calculate this with multiple readings
  };
  
  // Process heart rate data
  const heartRate: HealthParameter = {
    id: 'heartRate',
    name: DEFAULT_PARAMETERS.heartRate.name,
    value: data.heart_rate,
    unit: DEFAULT_PARAMETERS.heartRate.unit,
    status: statusFromValue(
      data.heart_rate, 
      DEFAULT_PARAMETERS.heartRate.minValue, 
      DEFAULT_PARAMETERS.heartRate.maxValue
    ),
    minValue: DEFAULT_PARAMETERS.heartRate.minValue,
    maxValue: DEFAULT_PARAMETERS.heartRate.maxValue,
    color: DEFAULT_PARAMETERS.heartRate.color,
    history: [{value: data.heart_rate, timestamp}]
  };
  
  // Process oxygen data
  const oxygen: HealthParameter = {
    id: 'oxygen',
    name: DEFAULT_PARAMETERS.oxygen.name,
    value: data.oxygen,
    unit: DEFAULT_PARAMETERS.oxygen.unit,
    status: statusFromValue(
      data.oxygen, 
      DEFAULT_PARAMETERS.oxygen.minValue, 
      DEFAULT_PARAMETERS.oxygen.maxValue
    ),
    minValue: DEFAULT_PARAMETERS.oxygen.minValue,
    maxValue: DEFAULT_PARAMETERS.oxygen.maxValue,
    color: DEFAULT_PARAMETERS.oxygen.color,
    history: [{value: data.oxygen, timestamp}]
  };
  
  // Process temperature data
  const temperature: HealthParameter = {
    id: 'temperature',
    name: DEFAULT_PARAMETERS.temperature.name,
    value: data.temperature,
    unit: DEFAULT_PARAMETERS.temperature.unit,
    status: statusFromValue(
      data.temperature, 
      DEFAULT_PARAMETERS.temperature.minValue, 
      DEFAULT_PARAMETERS.temperature.maxValue
    ),
    minValue: DEFAULT_PARAMETERS.temperature.minValue,
    maxValue: DEFAULT_PARAMETERS.temperature.maxValue,
    color: DEFAULT_PARAMETERS.temperature.color,
    history: [{value: data.temperature, timestamp}]
  };
  
  // Process blood pressure data
  const bloodPressure: HealthParameter = {
    id: 'bloodPressure',
    name: DEFAULT_PARAMETERS.bloodPressure.name,
    value: data.systolic, // Display systolic as primary value
    unit: DEFAULT_PARAMETERS.bloodPressure.unit,
    status: statusFromValue(
      data.systolic, 
      DEFAULT_PARAMETERS.bloodPressure.minValue, 
      DEFAULT_PARAMETERS.bloodPressure.maxValue
    ),
    minValue: DEFAULT_PARAMETERS.bloodPressure.minValue,
    maxValue: DEFAULT_PARAMETERS.bloodPressure.maxValue,
    color: DEFAULT_PARAMETERS.bloodPressure.color,
    history: [{value: data.systolic, timestamp}]
  };
  
  return {
    glucose,
    heartRate,
    oxygen,
    temperature,
    bloodPressure
  };
}
