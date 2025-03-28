import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { WebSocketServer } from "ws";
import { WebSocket } from "ws";

// Function to generate random health data
function generateRandomData() {
  const now = new Date();
  
  // Default reference values
  const glucoseDefault = 118;
  const heartRateDefault = 78;
  const oxygenDefault = 98;
  const temperatureDefault = 37.2;
  const systolicDefault = 120;
  const diastolicDefault = 80;
  
  // Random variations
  const glucoseVariation = (Math.random() * 4) - 2; // -2 to 2
  const heartRateVariation = Math.floor((Math.random() * 6) - 3); // -3 to 3
  const oxygenVariation = Math.floor((Math.random() * 2) - 1); // -1 to 1
  const temperatureVariation = ((Math.random() * 0.4) - 0.2).toFixed(1); // -0.2 to 0.2
  const systolicVariation = Math.floor((Math.random() * 10) - 5); // -5 to 5
  const diastolicVariation = Math.floor((Math.random() * 8) - 4); // -4 to 4
  
  // Calculate current values
  const glucose = Math.max(50, Math.min(300, glucoseDefault + parseFloat(glucoseVariation.toString())));
  const heartRate = Math.max(40, Math.min(180, heartRateDefault + heartRateVariation));
  const oxygen = Math.max(90, Math.min(100, oxygenDefault + oxygenVariation));
  const temperature = Math.max(35, Math.min(39, parseFloat((temperatureDefault + parseFloat(temperatureVariation)).toFixed(1))));
  const systolic = Math.max(80, Math.min(180, systolicDefault + systolicVariation));
  const diastolic = Math.max(50, Math.min(120, diastolicDefault + diastolicVariation));
  
  return {
    timestamp: now.toISOString(),
    glucose,
    heart_rate: heartRate,
    oxygen,
    temperature,
    systolic,
    diastolic,
    movement: "idle"
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Create WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws) => {
    console.log('Client connected');
    
    // Send initial data
    const initialData = generateRandomData();
    ws.send(JSON.stringify({
      type: 'healthData',
      data: initialData
    }));
    
    // Setup interval to send data periodically (every minute for glucose)
    const dataInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        const data = generateRandomData();
        ws.send(JSON.stringify({
          type: 'healthData',
          data: data
        }));
        
        // Store reading in memory storage
        storage.createReading(data).catch(err => console.error('Error storing reading:', err));
      }
    }, 60000); // Every minute
    
    // Setup interval for connection status changes (occasional disconnects)
    const connectionInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        // 10% chance of connection status change
        if (Math.random() < 0.1) {
          const statuses = [
            {
              status: "connected",
              message: "Mantenha seu telefone próximo ao seu dispositivo para receber leituras a cada minuto.",
              icon: "bluetooth_connected"
            },
            {
              status: "disconnected",
              message: "Perda de sinal - as leituras serão retomadas quando a conexão for restabelecida.",
              icon: "bluetooth_disabled"
            },
            {
              status: "scanning",
              message: "Escaneie manualmente para preencher os dados das últimas horas.",
              icon: "sync_problem"
            }
          ];
          
          const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
          
          ws.send(JSON.stringify({
            type: 'connectionStatus',
            data: randomStatus
          }));
        }
      }
    }, 30000); // Check every 30 seconds
    
    ws.on('close', () => {
      console.log('Client disconnected');
      clearInterval(dataInterval);
      clearInterval(connectionInterval);
    });
  });
  
  // API endpoints
  app.get('/api/health/latest', async (req, res) => {
    try {
      const latestReading = await storage.getLatestReading();
      res.json(latestReading || generateRandomData());
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch latest health data' });
    }
  });
  
  app.get('/api/health/history', async (req, res) => {
    try {
      const readings = await storage.getReadingHistory(24); // Last 24 hours
      res.json(readings);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch health history data' });
    }
  });
  
  app.get('/api/alerts', async (req, res) => {
    try {
      const alerts = await storage.getAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch alerts' });
    }
  });
  
  app.post('/api/scan', (req, res) => {
    // Simulate scanning for data
    const scanData = generateRandomData();
    
    // Store the data
    storage.createReading(scanData).catch(err => console.error('Error storing scanned reading:', err));
    
    res.json({ 
      message: 'Escaneamento concluído com sucesso', 
      timestamp: new Date().toISOString(),
      data: scanData
    });
  });
  
  app.post('/api/event', (req, res) => {
    const { type, value, notes } = req.body;
    
    if (!type) {
      return res.status(400).json({ message: 'Tipo de evento é obrigatório' });
    }
    
    // Log event (in a real app this would go to a database)
    console.log(`Event logged: ${type}, value: ${value}, notes: ${notes}`);
    
    res.json({ 
      message: 'Evento registrado com sucesso',
      timestamp: new Date().toISOString() 
    });
  });

  return httpServer;
}
