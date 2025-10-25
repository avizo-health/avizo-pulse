import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { WebSocketServer } from "ws";
import { WebSocket } from "ws";
import { insertUserSchema } from "@shared/schema";
import bcrypt from "bcryptjs";

import { BodyPosition } from "../client/src/lib/types";
import { patientTriage } from "./triage";

// Function to determine body position based on accelerometer and gyroscope data
function calculateBodyPosition(accelX: number, accelY: number, accelZ: number, userHeight: number): BodyPosition {
  // Calculate arm inclination angle
  // Simplified algorithm: We're using the acceleration on Y-axis to determine inclination
  // In reality, we would use atan2(accelY, sqrt(accelX^2 + accelZ^2)) for better accuracy
  const angle = Math.abs(Math.atan2(accelY, Math.sqrt(accelX * accelX + accelZ * accelZ)) * (180 / Math.PI));
  
  // Classify position based on angle
  if (angle <= 30) {
    return BodyPosition.STANDING;
  } else if (angle <= 65) {
    return BodyPosition.SITTING;
  } else {
    return BodyPosition.LYING;
  }
}

// Function to detect falls based on accelerometer data
function detectFall(accelX: number, accelY: number, accelZ: number, previousDataExists: boolean): boolean {
  // Calculate total acceleration magnitude
  const totalAccel = Math.sqrt(accelX * accelX + accelY * accelY + accelZ * accelZ);
  
  // Simple fall detection algorithm
  // In a real implementation, this would consider:
  // 1. A sudden acceleration spike (>2.5g)
  // 2. A rapid change in orientation (>45° in <1s)
  // 3. Followed by a period of inactivity
  
  // For simulation, we'll use a simple threshold-based approach with some randomness
  if (previousDataExists && totalAccel > 2.5 && Math.random() < 0.01) {
    return true;
  }
  
  return false;
}

// Perfil de usuário padrão para triagem
const mockUserProfile = {
  id: 1,
  age: 58,
  gender: "masculino",
  height: 170,
  weight: 78,
  medical_history: ["diabetes tipo 2", "hipertensão"]
};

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
  
  // Random variations com maior amplitude para gerar mais alertas de triagem
  // Aumentando a chance de valores anormais
  const glucoseVariation = (Math.random() * 80) - 40; // -40 a 40
  const heartRateVariation = Math.floor((Math.random() * 50) - 20); // -20 a 30
  const oxygenVariation = Math.floor((Math.random() * 10) - 8); // -8 a 2
  const temperatureVariation = ((Math.random() * 2) - 1).toFixed(1); // -1 a 1
  const systolicVariation = Math.floor((Math.random() * 50) - 20); // -20 a 30
  const diastolicVariation = Math.floor((Math.random() * 30) - 10); // -10 a 20
  
  // Calculate current values
  const glucose = Math.max(50, Math.min(300, glucoseDefault + parseFloat(glucoseVariation.toString())));
  const heartRate = Math.max(40, Math.min(180, heartRateDefault + heartRateVariation));
  const oxygen = Math.max(90, Math.min(100, oxygenDefault + oxygenVariation));
  const temperature = Math.max(35, Math.min(39, parseFloat((temperatureDefault + parseFloat(temperatureVariation)).toFixed(1))));
  const systolic = Math.max(80, Math.min(180, systolicDefault + systolicVariation));
  const diastolic = Math.max(50, Math.min(120, diastolicDefault + diastolicVariation));
  
  // Generate random accelerometer data (in g, where 1g = 9.81 m/s²)
  const accelX = (Math.random() * 2) - 1; // -1g to 1g
  const accelY = (Math.random() * 2) - 1; // -1g to 1g
  const accelZ = (Math.random() * 2) - 1; // -1g to 1g
  
  // Generate random gyroscope data (in degrees/second)
  const gyroX = (Math.random() * 20) - 10; // -10 to 10 degrees/second
  const gyroY = (Math.random() * 20) - 10;
  const gyroZ = (Math.random() * 20) - 10;
  
  // Default user height (in cm)
  const userHeight = 170;
  
  // Calculate body position
  const bodyPosition = calculateBodyPosition(accelX, accelY, accelZ, userHeight);
  
  // Detect falls (assuming we don't have previous data point in this simplified example)
  const fallDetected = detectFall(accelX, accelY, accelZ, true);
  
  // Generate movement type based on acceleration and body position
  const movementTypes = ["walking", "idle", "running", "climbing_stairs", "descending_stairs"];
  const movement = movementTypes[Math.floor(Math.random() * movementTypes.length)];
  
  // Calculate immobility time if fall is detected (between 0 and 60 seconds)
  const immobilityTime = fallDetected ? Math.floor(Math.random() * 60) : undefined;
  
  // Criar o objeto de dados
  const healthData = {
    timestamp: now.toISOString(),
    glucose,
    heart_rate: heartRate,
    oxygen,
    temperature,
    systolic,
    diastolic,
    movement,
    // Accelerometer data
    accel_x: accelX,
    accel_y: accelY,
    accel_z: accelZ,
    // Gyroscope data
    gyro_x: gyroX,
    gyro_y: gyroY,
    gyro_z: gyroZ,
    // User data
    user_height: userHeight,
    // Body position
    body_position: bodyPosition,
    // Fall detection
    fall_detected: fallDetected,
    fall_timestamp: fallDetected ? now : undefined,
    immobility_time: immobilityTime
  };
  
  // Executar a triagem e adicionar os resultados
  const sensorData = {
    systolic: healthData.systolic,
    diastolic: healthData.diastolic,
    heart_rate: healthData.heart_rate,
    glucose: healthData.glucose,
    oxygen: healthData.oxygen,
    temperature: healthData.temperature,
    fall_detected: healthData.fall_detected
  };
  
  // Executar a triagem e adicionar alertas aos dados de saúde
  const triageAlerts = patientTriage(sensorData, mockUserProfile);
  
  return {
    ...healthData,
    triage_alerts: triageAlerts
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Create HTTP server
  const httpServer = createServer(app);
  
  // Authentication endpoints
  app.post('/api/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: 'Usuário já existe' });
      }
      
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });
      
      res.json({ 
        message: 'Usuário criado com sucesso',
        user: { id: user.id, username: user.username, name: user.name, email: user.email }
      });
    } catch (error) {
      res.status(400).json({ message: 'Dados inválidos' });
    }
  });
  
  app.post('/api/login', async (req, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ message: 'Usuário e senha são obrigatórios' });
      }
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: 'Usuário ou senha incorretos' });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Usuário ou senha incorretos' });
      }
      
      res.json({ 
        message: 'Login realizado com sucesso',
        user: { id: user.id, username: user.username, name: user.name, email: user.email }
      });
    } catch (error) {
      res.status(500).json({ message: 'Erro ao fazer login' });
    }
  });
  
  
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
        
        // Converter timestamp para formato compatível com Date
        const adjustedData = {
          ...data,
          timestamp: new Date(data.timestamp),
          fall_timestamp: data.fall_timestamp ? new Date(data.fall_timestamp) : undefined
        };
        
        // Store reading in memory storage
        storage.createReading(adjustedData).catch(err => console.error('Error storing reading:', err));
        
        // Se houver alertas de triagem, envie-os para os clientes
        if (data.triage_alerts && data.triage_alerts.length > 0) {
          console.log('Alertas de triagem detectados:', data.triage_alerts.length);
          
          // Broadcast dos alertas de triagem para todos os clientes conectados
          broadcastTriageAlerts(wss, data.triage_alerts);
          
          // Cada alerta crítico ou alto cria um alerta no armazenamento
          data.triage_alerts.forEach(alert => {
            if (alert.priority === 'high' || alert.priority === 'critical') {
              storage.createAlert({
                parameter: alert.title,
                value: 1,
                status: alert.priority === 'critical' ? 'high' : 'low',
                is_read: false
              }).catch(err => console.error('Erro ao criar alerta de triagem:', err));
            }
          });
        }
        
        // If a fall is detected, broadcast an alert
        if (data.fall_detected) {
          console.log('Fall detected in data sample - sending alert');
          
          // Create a payload with information about the fall
          const fallPayload = {
            user_id: 1, // Assuming a single user for this prototype
            location: 'Home',
            position: data.body_position,
            heart_rate: data.heart_rate,
            oxygen: data.oxygen,
            immobility_time: data.immobility_time || 0,
            accel_data: {
              x: data.accel_x,
              y: data.accel_y,
              z: data.accel_z
            }
          };
          
          // Broadcast the fall alert to all connected clients
          broadcastFallAlert(wss, fallPayload);
          
          // Create a high-priority alert for the fall
          storage.createAlert({
            parameter: 'fall',
            value: 1,
            status: 'high',
            is_read: false
          }).catch(err => console.error('Error creating fall alert:', err));
        }
      }
    }, 30000); // For demo purposes, we're checking more frequently
    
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
    
    // Occasionally simulate fall detection independent of health data
    const fallSimulationInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        // 2% chance of simulating a fall detection
        if (Math.random() < 0.02) {
          console.log('Simulating fall detection event');
          
          // Generate vital signs that might be affected by a fall
          const heartRate = Math.floor(Math.random() * 30) + 90; // Elevated heart rate (90-120 bpm)
          const oxygen = Math.max(90, 98 - Math.floor(Math.random() * 5)); // Potentially lower oxygen (93-98%)
          const immobilityTime = Math.floor(Math.random() * 60) + 5; // 5-65 seconds of immobility
          
          // Create a fall detection payload
          const fallPayload = {
            user_id: 1,
            location: 'Home',
            position: BodyPosition.LYING,
            heart_rate: heartRate,
            oxygen: oxygen,
            immobility_time: immobilityTime,
            accel_data: {
              x: 0.2,
              y: 1.5,
              z: 0.8
            },
            timestamp: new Date().toISOString(),
            severity: immobilityTime > 30 ? 'high' : 'medium'
          };
          
          // Broadcast the fall alert
          broadcastFallAlert(wss, fallPayload);
          
          // Create a high-priority alert for the fall
          storage.createAlert({
            parameter: 'fall',
            value: 1,
            status: 'high',
            is_read: false
          }).catch(err => console.error('Error creating fall alert:', err));
        }
      }
    }, 60000); // Check every minute
    
    ws.on('close', () => {
      console.log('Client disconnected');
      clearInterval(dataInterval);
      clearInterval(connectionInterval);
      clearInterval(fallSimulationInterval);
    });
    
    // Handle incoming messages from client
    ws.on('message', (message) => {
      try {
        const parsed = JSON.parse(message.toString());
        
        if (parsed.type === 'fallResponse') {
          console.log('Received fall response:', parsed.data);
          
          // In a real application, this would update the fall alert record
          // and potentially trigger emergency services if confirmed
          if (parsed.data.confirmed) {
            console.log('Fall confirmed - would trigger emergency notifications in production');
          } else {
            console.log('Fall marked as false alarm');
          }
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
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
  
  // Endpoint para realizar triagem inteligente
  app.post('/api/triage', (req, res) => {
    try {
      const { sensorData, userProfile } = req.body;
      
      if (!sensorData || !userProfile) {
        return res.status(400).json({ message: 'Dados do sensor e perfil do usuário são obrigatórios' });
      }
      
      const alerts = patientTriage(sensorData, userProfile);
      
      // Para alertas críticos, poderíamos salvar no banco de dados
      const criticalAlerts = alerts.filter(alert => 
        alert.priority === 'high' || alert.priority === 'critical'
      );
      
      if (criticalAlerts.length > 0) {
        console.log('Alertas críticos detectados:', criticalAlerts);
        // Aqui poderíamos salvar os alertas no banco de dados
      }
      
      res.json({ alerts });
    } catch (error) {
      console.error('Erro na triagem:', error);
      res.status(500).json({ message: 'Falha ao processar triagem' });
    }
  });
  
  app.post('/api/scan', (req, res) => {
    // Simulate scanning for data
    const scanData = generateRandomData();
    
    // Converter timestamp para formato compatível com Date
    const adjustedScanData = {
      ...scanData,
      timestamp: new Date(scanData.timestamp),
      fall_timestamp: scanData.fall_timestamp ? new Date(scanData.fall_timestamp) : undefined
    };
    
    // Store the data
    storage.createReading(adjustedScanData).catch(err => console.error('Error storing scanned reading:', err));
    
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
  
  // Special endpoint for fall detection confirmations
  app.post('/api/fall/confirm', (req, res) => {
    const { fallId, confirmed } = req.body;
    
    if (fallId === undefined) {
      return res.status(400).json({ message: 'ID da queda é obrigatório' });
    }
    
    if (confirmed) {
      console.log(`Fall ID ${fallId} confirmed - would trigger emergency services in production`);
      // In a real application, this would:
      // 1. Update the database to mark the fall as confirmed
      // 2. Potentially send notifications to emergency contacts
      // 3. Possibly initiate an automated emergency call
    } else {
      console.log(`Fall ID ${fallId} marked as false alarm`);
      // In a real application, this would update the database to mark the fall as a false alarm
    }
    
    res.json({
      message: confirmed ? 'Queda confirmada. Serviços de emergência seriam notificados em um ambiente de produção.' : 'Queda marcada como falso alarme.',
      timestamp: new Date().toISOString()
    });
  });
  
  // Helper function to send fall alert to all connected clients
  function broadcastFallAlert(wss: WebSocketServer, fallData: any) {
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'fallAlert',
          data: {
            id: Date.now(), // Using timestamp as a unique ID
            timestamp: new Date().toISOString(),
            ...fallData
          }
        }));
      }
    });
    
    // In a real application, this would also:
    // 1. Store the fall event in the database
    // 2. If the user doesn't respond within a certain timeframe, 
    //    potentially auto-escalate to emergency contacts
  }
  
  // Helper function to send triage alerts to all connected clients
  function broadcastTriageAlerts(wss: WebSocketServer, alerts: any[]) {
    wss.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({
          type: 'triageAlerts',
          data: alerts
        }));
      }
    });
    
    // In a real application, this would also:
    // 1. Store the alerts in the database
    // 2. Potentially trigger notifications based on alert priority
  }

  return httpServer;
}
