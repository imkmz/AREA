import React, { useState, useEffect } from 'react';

interface ServerStatusProps {
  onStatusChange?: (isOnline: boolean) => void;
}

export const ServerStatus: React.FC<ServerStatusProps> = ({ onStatusChange }) => {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const testBackendConnection = async (url: string): Promise<boolean> => {
    try {
      const response = await fetch(`${url}/health`, { 
        method: 'GET',
        signal: AbortSignal.timeout(3000)
      });
      return response.ok;
    } catch {
      return false;
    }
  };

  const isDevelopment = () => import.meta.env.DEV;

  const checkBackendStatus = async () => {
    setBackendStatus('checking');
    try {
      let isOnline = false;
      try {
        const response = await fetch('/health', { signal: AbortSignal.timeout(3000) });
        isOnline = response.ok;
      } catch {
        isOnline = await testBackendConnection('http://localhost:8080');
      }
      
      setBackendStatus(isOnline ? 'online' : 'offline');
      setLastCheck(new Date());
      onStatusChange?.(isOnline);
    } catch {
      setBackendStatus('offline');
      setLastCheck(new Date());
      onStatusChange?.(false);
    }
  };

  useEffect(() => {
    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  if (!isDevelopment()) return null;

  const getStatusColor = () => {
    switch (backendStatus) {
      case 'online': return '#4CAF50';
      case 'offline': return '#f44336';
      case 'checking': return '#ff9800';
      default: return '#757575';
    }
  };

  const getStatusText = () => {
    switch (backendStatus) {
      case 'online': return '✅ Backend connecté';
      case 'offline': return '❌ Backend déconnecté';
      case 'checking': return '🔍 Vérification...';
      default: return 'Statut inconnu';
    }
  };

  return (
    <>
      <style>
        {`
          @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          .server-status-pulse {
            animation: pulse 1.5s infinite;
          }
        `}
      </style>
      
      <div style={{
        position: 'fixed',
        bottom: '10px',
        left: '10px',
        background: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        zIndex: 1000,
        border: `2px solid ${getStatusColor()}`,
        cursor: 'pointer'
      }} onClick={checkBackendStatus}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div 
            className={backendStatus === 'checking' ? 'server-status-pulse' : ''}
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: getStatusColor(),
            }}
          ></div>
          <span>{getStatusText()}</span>
        </div>
        <div style={{ fontSize: '10px', color: '#ccc', marginTop: '2px' }}>
          Dernière vérification: {lastCheck.toLocaleTimeString()}
        </div>
        {backendStatus === 'offline' && (
          <div style={{ fontSize: '10px', color: '#ff9800', marginTop: '4px' }}>
            Clic pour relancer la vérification
          </div>
        )}
      </div>
    </>
  );
};

export default ServerStatus;