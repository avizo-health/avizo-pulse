import { useEffect, useState } from 'react';
import { Badge } from './ui/badge';
import { AlertCircle, AlertTriangle, AlertOctagon, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TriageAlert {
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

interface AlertNotificationProps {
  alert: TriageAlert;
  onDismiss?: () => void;
  autoDismiss?: boolean;
  dismissTimeout?: number;
}

export function AlertNotification({
  alert,
  onDismiss,
  autoDismiss = true,
  dismissTimeout = 7000
}: AlertNotificationProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    setVisible(true);

    if (autoDismiss) {
      const timer = setTimeout(() => {
        setVisible(false);
        if (onDismiss) onDismiss();
      }, dismissTimeout);

      return () => clearTimeout(timer);
    }
  }, [alert, autoDismiss, dismissTimeout, onDismiss]);

  const priorityStyles = {
    low: {
      container: 'bg-blue-800/70 border-blue-500/50',
      badge: 'bg-blue-500 text-white',
      icon: <AlertCircle className="h-5 w-5 text-blue-300" />
    },
    medium: {
      container: 'bg-yellow-800/70 border-yellow-500/50',
      badge: 'bg-yellow-500 text-black',
      icon: <AlertTriangle className="h-5 w-5 text-yellow-300" />
    },
    high: {
      container: 'bg-red-800/70 border-red-500/50',
      badge: 'bg-red-500 text-white',
      icon: <AlertOctagon className="h-5 w-5 text-red-300" />
    },
    critical: {
      container: 'bg-red-900/70 border-red-600/50',
      badge: 'bg-red-600 text-white',
      icon: <AlertOctagon className="h-5 w-5 text-red-300" />
    },
  };

  const priorityText = {
    low: 'Informação',
    medium: 'Atenção',
    high: 'Alerta',
    critical: 'Crítico'
  };

  const style = priorityStyles[alert.priority];

  if (!visible) return null;

  return (
    <div 
      className={cn(
        "p-4 rounded-lg border mb-3 shadow-lg backdrop-blur-sm animate-in fade-in slide-in-from-top-5 duration-300",
        style.container
      )}
    >
      <div className="flex items-start">
        <div className="flex-shrink-0 mr-3">
          {style.icon}
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <h3 className="text-md font-semibold text-white">{alert.title}</h3>
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className={style.badge}>
                {priorityText[alert.priority]}
              </Badge>
              {onDismiss && (
                <button
                  onClick={() => {
                    setVisible(false);
                    onDismiss();
                  }}
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <p className="text-sm text-gray-200">{alert.message}</p>
        </div>
      </div>
    </div>
  );
}

interface AlertListProps {
  alerts: TriageAlert[];
  onDismiss?: (index: number) => void;
  maxAlerts?: number;
}

export function AlertList({ 
  alerts, 
  onDismiss,
  maxAlerts = 3
}: AlertListProps) {
  // Mostra apenas os últimos 'maxAlerts' alertas, priorizando por gravidade
  const sortedAlerts = [...alerts]
    .sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })
    .slice(0, maxAlerts);

  if (sortedAlerts.length === 0) return null;

  return (
    <div className="space-y-2">
      {sortedAlerts.map((alert, index) => (
        <AlertNotification
          key={`${alert.title}-${alert.timestamp.toISOString()}`}
          alert={alert}
          autoDismiss={false}
          onDismiss={() => onDismiss && onDismiss(index)}
        />
      ))}
    </div>
  );
}