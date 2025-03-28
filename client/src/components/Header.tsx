import React, { useState } from 'react';
import { useData } from '@/context/DataContext';

const Header: React.FC = () => {
  const [status, setStatus] = useState<'connected' | 'disconnected' | 'scanning'>('connected');
  
  try {
    const { connectionStatus } = useData();
    if (connectionStatus && connectionStatus.status) {
      // Only update if we have valid data
      if (status !== connectionStatus.status) {
        setStatus(connectionStatus.status);
      }
    }
  } catch (error) {
    // Context not available yet
  }

  return (
    <header className="bg-surface shadow px-4 py-3 flex justify-between items-center sticky top-0 z-10">
      <div className="flex items-center">
        <svg 
          width="32" 
          height="32" 
          viewBox="0 0 32 32" 
          className="mr-2" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="32" height="32" rx="4" fill="#FFD600" />
          <path d="M8 16C8 11.5817 11.5817 8 16 8C20.4183 8 24 11.5817 24 16C24 20.4183 20.4183 24 16 24C11.5817 24 8 20.4183 8 16Z" stroke="#2D3748" strokeWidth="2" />
          <path d="M16 12V16L18 18" stroke="#2D3748" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <h1 className="text-xl font-bold text-black">avizo<span className="text-primary">Pulse</span></h1>
      </div>
      <div className="flex items-center">
        <span className="flex items-center text-sm mr-4">
          <span className={`dot ${status === 'connected' ? 'bg-success' : 'bg-alert'} mr-1`}></span>
          {status === 'connected' ? 'Conectado' : 'Desconectado'}
        </span>
        <button className="p-1 rounded-full hover:bg-gray-100" aria-label="Notificações">
          <span className="material-icons text-secondary">notifications</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
