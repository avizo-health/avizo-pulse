import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useWebSocket } from '@/lib/websocket';
import { HealthData, HealthParameter, ConnectionStatus, Alert, DailySummary } from '@/lib/types';
import { processHealthData, calculatePercentageInRange, calculateTrend } from '@/lib/utils';
import { CONNECTION_STATUSES } from '@/lib/constants';
import { apiRequest } from '@/lib/queryClient';

// Tipo para alertas de triagem
export interface TriageAlert {
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

interface DataContextType {
  healthParameters: Record<string, HealthParameter>;
  primaryParameter: HealthParameter | null;
  setPrimaryParameterId: (id: string) => void;
  connectionStatus: ConnectionStatus;
  alerts: Alert[];
  triageAlerts: TriageAlert[];
  scanForData: () => Promise<void>;
  registerEvent: (type: string, value?: string, notes?: string) => Promise<void>;
  dailySummary: DailySummary;
  showTutorial: boolean;
  dismissTutorial: () => void;
  activeAlert: {message: string, type: string} | null;
  dismissAlert: () => void;
  dismissTriageAlert: (index: number) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { lastMessage } = useWebSocket();
  
  // State for all parameters
  const [healthParameters, setHealthParameters] = useState<Record<string, HealthParameter>>({});
  
  // Primary parameter to display (default to glucose)
  const [primaryParameterId, setPrimaryParameterId] = useState<string>('glucose');
  
  // Connection status
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(CONNECTION_STATUSES.connected);
  
  // Alerts
  const [alerts, setAlerts] = useState<Alert[]>([]);
  
  // Triage Alerts
  const [triageAlerts, setTriageAlerts] = useState<TriageAlert[]>([]);
  
  // Active alert notification
  const [activeAlert, setActiveAlert] = useState<{message: string, type: string} | null>(null);
  
  // Daily summary data
  const [dailySummary, setDailySummary] = useState<DailySummary>({
    inRange: 87,
    low: 7,
    high: 6,
    average: 124,
    events: 3
  });
  
  // First time tutorial
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  
  // Set up tutorial on first load
  useEffect(() => {
    const hasVisitedBefore = localStorage.getItem('hasVisitedBefore');
    if (!hasVisitedBefore) {
      setShowTutorial(true);
      localStorage.setItem('hasVisitedBefore', 'true');
    }
  }, []);
  
  // Handle websocket messages
  useEffect(() => {
    if (!lastMessage) return;
    
    switch (lastMessage.type) {
      case 'healthData':
        const processedData = processHealthData(lastMessage.data);
        
        // Merge with existing parameters and histories
        setHealthParameters(prevParams => {
          const newParams = { ...prevParams };
          
          // For each parameter, update value and add to history
          Object.keys(processedData).forEach(key => {
            if (newParams[key]) {
              // Update value and status
              newParams[key] = {
                ...newParams[key],
                value: processedData[key].value,
                status: processedData[key].status,
                // Add to history (limit to last 24 entries)
                history: [
                  ...processedData[key].history,
                  ...newParams[key].history
                ].slice(0, 24)
              };
              
              // Calculate trend based on history
              newParams[key].trend = calculateTrend(newParams[key].history);
            } else {
              // If parameter doesn't exist yet, add it
              newParams[key] = processedData[key];
            }
          });
          
          return newParams;
        });
        
        // Update daily summary
        updateDailySummary();
        
        // Check for alerts
        checkForAlerts(lastMessage.data);
        
        // Processar alertas de triagem (se houver)
        if (lastMessage.data.triage_alerts && Array.isArray(lastMessage.data.triage_alerts)) {
          const newAlerts = lastMessage.data.triage_alerts.map((alert: any) => ({
            ...alert,
            timestamp: new Date(alert.timestamp)
          }));
          
          if (newAlerts.length > 0) {
            setTriageAlerts(prev => {
              // Adicionar apenas alertas que não já existem na lista
              const existingAlertTitles = new Set(prev.map((a: TriageAlert) => a.title));
              const uniqueNewAlerts = newAlerts.filter((a: any) => !existingAlertTitles.has(a.title));
              
              return [...uniqueNewAlerts, ...prev].slice(0, 20); // Limite de 20 alertas
            });
          }
        }
        break;
        
      case 'connectionStatus':
        setConnectionStatus(lastMessage.data);
        break;
        
      case 'triageAlerts':
        if (Array.isArray(lastMessage.data)) {
          const formattedAlerts = lastMessage.data.map((alert: any) => ({
            ...alert,
            timestamp: new Date(alert.timestamp)
          }));
          
          if (formattedAlerts.length > 0) {
            setTriageAlerts(prev => {
              // Adicionar apenas alertas que não já existem na lista
              const existingAlertTitles = new Set(prev.map((a: TriageAlert) => a.title));
              const uniqueNewAlerts = formattedAlerts.filter((a: any) => !existingAlertTitles.has(a.title));
              
              return [...uniqueNewAlerts, ...prev].slice(0, 20); // Limite de 20 alertas
            });
            
            // Mostrar uma notificação se houver alertas de alta prioridade
            const highPriorityAlerts = formattedAlerts.filter(
              (a: any) => a.priority === 'high' || a.priority === 'critical'
            );
            
            if (highPriorityAlerts.length > 0) {
              const alert = highPriorityAlerts[0];
              showAlertNotification(`${alert.title}: ${alert.message}`, 'critical');
            }
          }
        }
        break;
        
      case 'fallAlert':
        console.log('Recebido alerta de queda via WebSocket:', lastMessage.data);
        // Tocar som de alerta
        console.log('Reproduzindo som de alerta de queda');
        break;
    }
  }, [lastMessage]);
  
  // Check for alert conditions
  const checkForAlerts = (data: HealthData) => {
    if (data.glucose < 70) {
      showAlertNotification(`Glicose baixa: ${Math.round(data.glucose)} mg/dL`, 'critical');
    } else if (data.glucose > 180) {
      showAlertNotification(`Glicose alta: ${Math.round(data.glucose)} mg/dL`, 'alert');
    }
    
    // Add more alert conditions for other parameters
  };
  
  // Update daily summary based on glucose values
  const updateDailySummary = () => {
    if (!healthParameters.glucose?.history.length) return;
    
    const glucoseValues = healthParameters.glucose.history.map(h => h.value);
    const percentages = calculatePercentageInRange(
      glucoseValues,
      healthParameters.glucose.minValue,
      healthParameters.glucose.maxValue
    );
    
    const average = Math.round(
      glucoseValues.reduce((sum, value) => sum + value, 0) / glucoseValues.length
    );
    
    setDailySummary({
      inRange: percentages.inRange,
      low: percentages.low,
      high: percentages.high,
      average,
      events: alerts.length
    });
  };
  
  // Manual scan for data
  const scanForData = async () => {
    try {
      const response = await apiRequest('POST', '/api/scan', {});
      const data = await response.json();
      
      // Process the scanned data
      const processedData = processHealthData(data.data);
      
      // Update parameters with the new data
      setHealthParameters(prevParams => {
        const newParams = { ...prevParams };
        
        Object.keys(processedData).forEach(key => {
          if (newParams[key]) {
            newParams[key] = {
              ...newParams[key],
              value: processedData[key].value,
              status: processedData[key].status,
              history: [
                ...processedData[key].history,
                ...newParams[key].history
              ].slice(0, 24)
            };
          } else {
            newParams[key] = processedData[key];
          }
        });
        
        return newParams;
      });
      
      updateDailySummary();
    } catch (error) {
      console.error('Error scanning for data:', error);
    }
  };
  
  // Register an event
  const registerEvent = async (type: string, value?: string, notes?: string) => {
    try {
      await apiRequest('POST', '/api/event', { type, value, notes });
    } catch (error) {
      console.error('Error registering event:', error);
    }
  };
  
  // Show alert notification
  const showAlertNotification = (message: string, type: string) => {
    setActiveAlert({ message, type });
    setTimeout(() => {
      setActiveAlert(null);
    }, 5000);
  };
  
  // Dismiss tutorial
  const dismissTutorial = () => {
    setShowTutorial(false);
  };
  
  // Dismiss alert
  const dismissAlert = () => {
    setActiveAlert(null);
  };
  
  // Dismiss triage alert
  const dismissTriageAlert = (index: number) => {
    setTriageAlerts(prev => prev.filter((_, i) => i !== index));
  };
  
  // Value for the context
  const value: DataContextType = {
    healthParameters,
    primaryParameter: healthParameters[primaryParameterId] || null,
    setPrimaryParameterId,
    connectionStatus,
    alerts,
    triageAlerts,
    scanForData,
    registerEvent,
    dailySummary,
    showTutorial,
    dismissTutorial,
    activeAlert,
    dismissAlert,
    dismissTriageAlert
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
