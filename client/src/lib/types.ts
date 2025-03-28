export enum BodyPosition {
  STANDING = 'Em pé',
  SITTING = 'Sentado',
  LYING = 'Deitado',
  UNKNOWN = 'Desconhecido'
}

export interface HealthData {
  glucose: number;
  heart_rate: number;
  oxygen: number;
  temperature: number;
  systolic: number;
  diastolic: number;
  movement: string;
  timestamp: string;
  // Dados do acelerômetro
  accel_x?: number;
  accel_y?: number;
  accel_z?: number;
  // Dados do giroscópio
  gyro_x?: number;
  gyro_y?: number;
  gyro_z?: number;
  // Altura do usuário (cm)
  user_height?: number;
  // Posição do corpo calculada
  body_position?: BodyPosition;
  // Indicador de queda
  fall_detected?: boolean;
  fall_timestamp?: Date;
  // Imobilidade após evento (em segundos)
  immobility_time?: number;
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

export interface MotionData {
  acceleration: {
    x: number;
    y: number;
    z: number;
    total: number;
  };
  gyroscope: {
    x: number;
    y: number;
    z: number;
    total: number;
  };
  angle: number;
  bodyPosition: BodyPosition;
  fallDetection: {
    detected: boolean;
    timestamp: Date | null;
    immobilityTime: number | null;
    confirmed: boolean;
  };
}
