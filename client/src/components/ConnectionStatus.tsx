import React, { useState } from 'react';
import { useData } from '@/context/DataContext';
import { CONNECTION_STATUSES } from '@/lib/constants';
import { ConnectionStatus as StatusType } from '@/lib/types';

const ConnectionStatus: React.FC = () => {
  // Default connection status
  const defaultStatus: StatusType = {
    status: 'connected',
    message: 'Mantenha seu telefone próximo ao seu dispositivo para receber leituras a cada minuto.',
    icon: 'bluetooth_connected'
  };
  
  const [localStatus, setLocalStatus] = useState<StatusType>(defaultStatus);
  
  // Try to get the actual status from context
  try {
    const { connectionStatus } = useData();
    if (connectionStatus && connectionStatus.status) {
      // Only update if we have valid data and it's different
      if (localStatus.status !== connectionStatus.status) {
        setLocalStatus(connectionStatus);
      }
    }
  } catch (error) {
    // Context not available yet, use default
  }
  
  // Determine which color class to use based on connection status
  let colorClass = 'bg-blue-50 text-info';
  
  if (localStatus.status === 'disconnected') {
    colorClass = 'bg-red-50 text-critical';
  } else if (localStatus.status === 'scanning') {
    colorClass = 'bg-orange-50 text-alert';
  }
  
  return (
    <div className={`${colorClass} rounded-lg p-3 mb-4 flex items-center text-sm`}>
      <span className="material-icons mr-2">{localStatus.icon}</span>
      <p>{localStatus.message}</p>
    </div>
  );
};

export default ConnectionStatus;
