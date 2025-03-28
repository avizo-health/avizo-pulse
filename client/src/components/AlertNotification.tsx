import React, { useState } from 'react';
import { useData } from '@/context/DataContext';

const AlertNotification: React.FC = () => {
  const [localAlert, setLocalAlert] = useState<{message: string, type: string} | null>(null);
  
  let activeAlert = null;
  let dismissAlert = () => setLocalAlert(null);
  
  try {
    const context = useData();
    activeAlert = context.activeAlert;
    dismissAlert = context.dismissAlert;
  } catch (error) {
    // Context not available yet
  }
  
  if (!activeAlert && !localAlert) return null;
  
  const alert = activeAlert || localAlert;
  
  return (
    <div 
      className={`fixed top-4 left-1/2 transform -translate-x-1/2 ${
        alert?.type === 'critical' ? 'bg-critical' : 'bg-alert'
      } text-white px-4 py-3 rounded-lg shadow-lg flex items-center z-50 max-w-xs w-full`}
    >
      <span className="material-icons mr-2">warning</span>
      <span>{alert?.message}</span>
      <button className="ml-auto" onClick={dismissAlert}>
        <span className="material-icons text-sm">close</span>
      </button>
    </div>
  );
};

export default AlertNotification;
