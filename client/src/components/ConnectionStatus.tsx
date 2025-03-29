import React, { useState } from 'react';
import { useData } from '@/context/DataContext';
import { CONNECTION_STATUSES } from '@/lib/constants';
import { ConnectionStatus as StatusType } from '@/lib/types';

export default function ConnectionStatus() {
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
  let bgClass = 'bg-white/10';
  let textClass = 'text-white';
  let iconClass = 'text-yellow-300';
  
  if (localStatus.status === 'disconnected') {
    iconClass = 'text-red-400';
  } else if (localStatus.status === 'scanning') {
    iconClass = 'text-orange-300';
  }
  
  return (
    <div className={`${bgClass} glass-card backdrop-blur-sm rounded-lg p-3 mb-4 flex items-center text-sm border border-white/10`}>
      <span className={`material-icons mr-2 ${iconClass}`}>{localStatus.icon}</span>
      <p className={textClass}>{localStatus.message}</p>
    </div>
  );
}
