import { useEffect, useRef, useState } from 'react';

type MessageData = {
  type: string;
  data: any;
};

type WebSocketHookResult = {
  lastMessage: MessageData | null;
  sendMessage: (message: object) => void;
  connectionStatus: 'connecting' | 'open' | 'closing' | 'closed';
};

export function useWebSocket(): WebSocketHookResult {
  const [lastMessage, setLastMessage] = useState<MessageData | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'open' | 'closing' | 'closed'>('connecting');
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Create WebSocket connection
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      console.log('WebSocket connection established');
      setConnectionStatus('open');
    };

    socket.onmessage = (event) => {
      try {
        const parsedData = JSON.parse(event.data);
        setLastMessage(parsedData);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    socket.onclose = () => {
      console.log('WebSocket connection closed');
      setConnectionStatus('closed');
    };

    socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    // Clean up on unmount
    return () => {
      if (socket.readyState === WebSocket.OPEN) {
        socket.close();
      }
    };
  }, []);

  // Function to send messages
  const sendMessage = (message: object) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  };

  return { lastMessage, sendMessage, connectionStatus };
}
