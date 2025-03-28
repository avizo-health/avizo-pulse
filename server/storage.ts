import { 
  users, type User, type InsertUser,
  readings, type Reading, type InsertReading,
  alerts, type Alert, type InsertAlert,
  settings, type Settings, type InsertSettings
} from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Reading methods
  createReading(reading: Partial<InsertReading>): Promise<Reading>;
  getLatestReading(): Promise<Reading | undefined>;
  getReadingHistory(hours?: number): Promise<Reading[]>;
  
  // Alert methods
  createAlert(alert: InsertAlert): Promise<Alert>;
  getAlerts(): Promise<Alert[]>;
  markAlertRead(id: number): Promise<void>;
  
  // Settings methods
  getSettings(userId: number): Promise<Settings | undefined>;
  updateSettings(userId: number, settings: Partial<InsertSettings>): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private readings: Reading[];
  private alerts: Alert[];
  private settings: Map<number, Settings>;
  currentId: number;

  constructor() {
    this.users = new Map();
    this.readings = [];
    this.alerts = [];
    this.settings = new Map();
    this.currentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { 
      ...insertUser, 
      id, 
      created_at: new Date() 
    };
    this.users.set(id, user);
    return user;
  }
  
  async createReading(reading: Partial<InsertReading>): Promise<Reading> {
    const id = this.readings.length + 1;
    const newReading: Reading = {
      id,
      user_id: reading.user_id || null,
      glucose: reading.glucose || null,
      heart_rate: reading.heart_rate || null,
      oxygen: reading.oxygen || null,
      temperature: reading.temperature || null,
      systolic: reading.systolic || null,
      diastolic: reading.diastolic || null,
      movement: reading.movement || null,
      timestamp: reading.timestamp ? new Date(reading.timestamp) : new Date()
    };
    
    this.readings.push(newReading);
    
    // Check for alerts
    this.checkForAlerts(newReading);
    
    return newReading;
  }
  
  async getLatestReading(): Promise<Reading | undefined> {
    if (this.readings.length === 0) return undefined;
    return this.readings[this.readings.length - 1];
  }
  
  async getReadingHistory(hours: number = 24): Promise<Reading[]> {
    const cutoffTime = new Date(Date.now() - (hours * 60 * 60 * 1000));
    return this.readings.filter(reading => 
      reading.timestamp && reading.timestamp > cutoffTime
    );
  }
  
  async createAlert(alert: InsertAlert): Promise<Alert> {
    const id = this.alerts.length + 1;
    const newAlert: Alert = {
      id,
      user_id: alert.user_id,
      parameter: alert.parameter,
      value: alert.value,
      status: alert.status,
      is_read: alert.is_read || false,
      created_at: new Date()
    };
    
    this.alerts.push(newAlert);
    return newAlert;
  }
  
  async getAlerts(): Promise<Alert[]> {
    return this.alerts;
  }
  
  async markAlertRead(id: number): Promise<void> {
    const alertIndex = this.alerts.findIndex(alert => alert.id === id);
    if (alertIndex !== -1) {
      this.alerts[alertIndex].is_read = true;
    }
  }
  
  async getSettings(userId: number): Promise<Settings | undefined> {
    return this.settings.get(userId);
  }
  
  async updateSettings(userId: number, newSettings: Partial<InsertSettings>): Promise<Settings> {
    const existingSettings = this.settings.get(userId);
    
    let settingsToUpdate: Settings;
    
    if (existingSettings) {
      settingsToUpdate = {
        ...existingSettings,
        ...newSettings
      };
    } else {
      settingsToUpdate = {
        id: this.settings.size + 1,
        user_id: userId,
        glucose_low: newSettings.glucose_low ?? 70,
        glucose_high: newSettings.glucose_high ?? 180,
        heart_rate_low: newSettings.heart_rate_low ?? 60,
        heart_rate_high: newSettings.heart_rate_high ?? 100,
        oxygen_low: newSettings.oxygen_low ?? 95,
        temperature_low: newSettings.temperature_low ?? 36,
        temperature_high: newSettings.temperature_high ?? 37.5,
        systolic_low: newSettings.systolic_low ?? 90,
        systolic_high: newSettings.systolic_high ?? 140,
        diastolic_low: newSettings.diastolic_low ?? 60,
        diastolic_high: newSettings.diastolic_high ?? 90
      };
    }
    
    this.settings.set(userId, settingsToUpdate);
    return settingsToUpdate;
  }
  
  private checkForAlerts(reading: Reading): void {
    // Default thresholds (would normally come from user settings)
    const thresholds = {
      glucose_low: 70,
      glucose_high: 180,
      heart_rate_low: 60,
      heart_rate_high: 100,
      oxygen_low: 95,
      temperature_low: 36,
      temperature_high: 37.5,
      systolic_low: 90,
      systolic_high: 140,
      diastolic_low: 60,
      diastolic_high: 90
    };
    
    // Check glucose
    if (reading.glucose !== null) {
      if (reading.glucose < thresholds.glucose_low) {
        this.createAlert({
          user_id: reading.user_id,
          parameter: 'glucose',
          value: reading.glucose,
          status: 'low',
          is_read: false
        });
      } else if (reading.glucose > thresholds.glucose_high) {
        this.createAlert({
          user_id: reading.user_id,
          parameter: 'glucose',
          value: reading.glucose,
          status: 'high',
          is_read: false
        });
      }
    }
    
    // Similar checks for other parameters
    if (reading.heart_rate !== null) {
      if (reading.heart_rate < thresholds.heart_rate_low) {
        this.createAlert({
          user_id: reading.user_id,
          parameter: 'heart_rate',
          value: reading.heart_rate,
          status: 'low',
          is_read: false
        });
      } else if (reading.heart_rate > thresholds.heart_rate_high) {
        this.createAlert({
          user_id: reading.user_id,
          parameter: 'heart_rate',
          value: reading.heart_rate,
          status: 'high',
          is_read: false
        });
      }
    }
    
    // Continue for other parameters...
  }
}

export const storage = new MemStorage();
