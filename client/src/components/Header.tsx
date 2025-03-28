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
    <header className="header-glass px-4 py-3 flex justify-between items-center sticky top-0 z-20">
      <div className="flex items-center">
        <svg 
          width="32" 
          height="32" 
          viewBox="0 0 32 32" 
          className="mr-2 filter drop-shadow(0 0 5px rgba(0, 102, 204, 0.8))" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="32" height="32" rx="6" fill="#0066CC" />
          <path d="M8 16C8 11.5817 11.5817 8 16 8C20.4183 8 24 11.5817 24 16C24 20.4183 20.4183 24 16 24C11.5817 24 8 20.4183 8 16Z" stroke="white" strokeWidth="2.5" />
          <path d="M16 12V16L18 18" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <h1 className="text-xl font-bold text-white tracking-wide">
          avizo<span className="text-blue-300 font-extrabold">Pulse</span>
        </h1>
      </div>
      <div className="flex items-center">
        <span className={`flex items-center text-sm mr-4 px-3 py-1.5 rounded-full transition-all duration-300
          ${status === 'connected' 
            ? 'status-normal' 
            : 'status-critical'}`}>
          <span className={`w-2 h-2 rounded-full animate-pulse ${status === 'connected' ? 'bg-green-400' : 'bg-red-400'} mr-2`}></span>
          {status === 'connected' ? 'Conectado' : 'Desconectado'}
        </span>
        <button className="p-2 rounded-full hover:bg-white hover:bg-opacity-10 transition-all relative" aria-label="Notificações">
          <span className="material-icons text-orange-accent">notifications</span>
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
      </div>
    </header>
  );
};

export default Header;
