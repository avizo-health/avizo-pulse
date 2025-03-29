/**
 * Sistema de triagem inteligente com base em sensores e histórico do paciente
 */

interface Alert {
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
}

interface SensorData {
  systolic?: number;
  diastolic?: number;
  heart_rate?: number;
  glucose?: number;
  oxygen?: number;
  temperature?: number;
  fall_detected?: boolean;
  user_id?: number;
}

interface UserProfile {
  id: number;
  age?: number;
  gender?: string;
  height?: number;
  weight?: number;
  medical_history?: string[];
}

/**
 * Emite um alerta com base nas leituras dos sensores
 */
export function emitAlert(
  title: string, 
  message: string, 
  priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
): Alert {
  const alert: Alert = {
    title,
    message,
    priority,
    timestamp: new Date()
  };
  
  console.log(`[ALERT - ${priority.toUpperCase()}] ${title}: ${message}`);
  return alert;
}

/**
 * Realiza triagem do paciente com base nos dados dos sensores e perfil do usuário
 */
export function patientTriage(sensorData: SensorData, userProfile: UserProfile): Alert[] {
  const alerts: Alert[] = [];
  
  // Hipertensão
  if (sensorData.systolic && sensorData.diastolic) {
    if (sensorData.systolic >= 140 || sensorData.diastolic >= 90) {
      alerts.push(emitAlert(
        "Possível crise hipertensiva",
        `PA: ${sensorData.systolic}/${sensorData.diastolic} mmHg`,
        "high"
      ));
    }
  }
  
  // Taquicardia
  if (sensorData.heart_rate && userProfile.age) {
    if (userProfile.age >= 18 && sensorData.heart_rate > 100) {
      alerts.push(emitAlert(
        "Taquicardia detectada",
        `Frequência Cardíaca: ${sensorData.heart_rate} bpm`,
        "medium"
      ));
    }
  }
  
  // Glicemia
  if (sensorData.glucose) {
    const history = userProfile.medical_history || [];
    const historyString = history.length > 0 ? `Paciente com histórico: ${history.join(', ')}` : '';
    
    if (sensorData.glucose < 70) {
      alerts.push(emitAlert(
        "Hipoglicemia detectada",
        `Glicose: ${sensorData.glucose} mg/dL. ${historyString}`,
        "high"
      ));
    } else if (sensorData.glucose > 180) {
      alerts.push(emitAlert(
        "Hiperglicemia detectada",
        `Glicose: ${sensorData.glucose} mg/dL. ${historyString}`,
        "medium"
      ));
    }
  }
  
  // Oxigenação baixa
  if (sensorData.oxygen && sensorData.oxygen < 95) {
    alerts.push(emitAlert(
      "Nível de oxigênio baixo",
      `SpO2: ${sensorData.oxygen}%`,
      sensorData.oxygen < 90 ? "high" : "medium"
    ));
  }
  
  // Temperatura
  if (sensorData.temperature) {
    if (sensorData.temperature > 37.5) {
      alerts.push(emitAlert(
        "Febre detectada",
        `Temperatura: ${sensorData.temperature.toFixed(1)}°C`,
        sensorData.temperature >= 38.5 ? "high" : "medium"
      ));
    } else if (sensorData.temperature < 35.5) {
      alerts.push(emitAlert(
        "Hipotermia detectada",
        `Temperatura: ${sensorData.temperature.toFixed(1)}°C`,
        "high"
      ));
    }
  }
  
  // Queda
  if (sensorData.fall_detected) {
    alerts.push(emitAlert(
      "Possível queda do paciente",
      "Movimentos bruscos e imobilidade detectados.",
      "critical"
    ));
  }
  
  return alerts;
}

// Exemplo de uso
// const sensorData = {
//   systolic: 150,
//   diastolic: 95,
//   heart_rate: 110,
//   glucose: 65,
//   fall_detected: true
// };
// 
// const userProfile = {
//   id: 1,
//   age: 58,
//   gender: "masculino",
//   height: 175,
//   medical_history: ["diabetes tipo 2", "hipertensão"]
// };
// 
// const alerts = patientTriage(sensorData, userProfile);