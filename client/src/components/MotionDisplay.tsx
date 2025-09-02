import { useData } from "@/context/DataContext";
import { Activity, Box, ArrowUp, ArrowRight, BarChart3 } from "lucide-react";
import { useState, useEffect } from "react";
import { BodyPosition } from "@/lib/types";
import { useWebSocket } from "@/lib/websocket";

export function MotionDisplay() {
  const { healthParameters } = useData();
  const { lastMessage } = useWebSocket();
  
  // Estado para armazenar os dados de movimento processados
  const [motionData, setMotionData] = useState({
    acceleration: {
      x: 0,
      y: 0,
      z: 0,
      total: 0
    },
    gyroscope: {
      x: 0,
      y: 0,
      z: 0,
      total: 0
    },
    angle: 0,
    bodyPosition: BodyPosition.UNKNOWN
  });
  
  // Atualizar dados de movimento com base nos dados do WebSocket
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'healthData') {
      const data = lastMessage.data;
      
      // Verificar se temos os dados do acelerômetro e giroscópio
      if (data.accel_x !== undefined && data.accel_y !== undefined && data.accel_z !== undefined) {
        const accelX = data.accel_x;
        const accelY = data.accel_y;
        const accelZ = data.accel_z;
        const totalAccel = Math.sqrt(accelX * accelX + accelY * accelY + accelZ * accelZ);
        
        const gyroX = data.gyro_x || 0;
        const gyroY = data.gyro_y || 0;
        const gyroZ = data.gyro_z || 0;
        const totalGyro = Math.sqrt(gyroX * gyroX + gyroY * gyroY + gyroZ * gyroZ);
        
        // Calcular o ângulo de inclinação (simplificado)
        const angle = Math.abs(Math.atan2(accelY, Math.sqrt(accelX * accelX + accelZ * accelZ)) * (180 / Math.PI));
        
        // Usar a posição corporal calculada pelo servidor, se disponível
        const bodyPosition = data.body_position || calculateBodyPosition(angle);
        
        setMotionData({
          acceleration: {
            x: parseFloat(accelX.toFixed(2)),
            y: parseFloat(accelY.toFixed(2)),
            z: parseFloat(accelZ.toFixed(2)),
            total: parseFloat(totalAccel.toFixed(2))
          },
          gyroscope: {
            x: parseFloat(gyroX.toFixed(2)),
            y: parseFloat(gyroY.toFixed(2)),
            z: parseFloat(gyroZ.toFixed(2)),
            total: parseFloat(totalGyro.toFixed(2))
          },
          angle: parseFloat(angle.toFixed(1)),
          bodyPosition
        });
      }
    }
  }, [lastMessage]);
  
  // Função para calcular a posição do corpo com base no ângulo
  const calculateBodyPosition = (angle: number): BodyPosition => {
    if (angle <= 30) {
      return BodyPosition.STANDING;
    } else if (angle <= 65) {
      return BodyPosition.SITTING;
    } else {
      return BodyPosition.LYING;
    }
  };
  
  // Fallback para simulação caso WebSocket não esteja disponível
  useEffect(() => {
    // Verificar se temos dados recentes
    if (motionData.acceleration.total === 0) {
      const updateMotionData = () => {
        // Em uma implementação real, esses dados viriam do endpoint ou WebSocket
        const accelX = (Math.random() * 2) - 1; // -1g a 1g
        const accelY = (Math.random() * 2) - 1;
        const accelZ = (Math.random() * 2) - 1;
        const totalAccel = Math.sqrt(accelX * accelX + accelY * accelY + accelZ * accelZ);
        
        const gyroX = (Math.random() * 20) - 10; // -10 a 10 graus/s
        const gyroY = (Math.random() * 20) - 10;
        const gyroZ = (Math.random() * 20) - 10;
        const totalGyro = Math.sqrt(gyroX * gyroX + gyroY * gyroY + gyroZ * gyroZ);
        
        // Calcular o ângulo de inclinação (simplificado)
        const angle = Math.abs(Math.atan2(accelY, Math.sqrt(accelX * accelX + accelZ * accelZ)) * (180 / Math.PI));
        
        // Determinar a posição do corpo com base no ângulo
        const bodyPosition = calculateBodyPosition(angle);
        
        setMotionData({
          acceleration: {
            x: parseFloat(accelX.toFixed(2)),
            y: parseFloat(accelY.toFixed(2)),
            z: parseFloat(accelZ.toFixed(2)),
            total: parseFloat(totalAccel.toFixed(2))
          },
          gyroscope: {
            x: parseFloat(gyroX.toFixed(2)),
            y: parseFloat(gyroY.toFixed(2)),
            z: parseFloat(gyroZ.toFixed(2)),
            total: parseFloat(totalGyro.toFixed(2))
          },
          angle: parseFloat(angle.toFixed(1)),
          bodyPosition
        });
      };
      
      const interval = setInterval(updateMotionData, 2000); // Atualizar a cada 2 segundos
      updateMotionData(); // Atualização inicial
      
      return () => clearInterval(interval);
    }
  }, [motionData.acceleration.total]);
  
  // Função para obter a classe de cor com base na intensidade
  const getIntensityClass = (value: number, isAccel = true) => {
    const threshold = isAccel ? 0.8 : 8; // Thresholds diferentes para acelerômetro e giroscópio
    
    if (Math.abs(value) < threshold * 0.3) return "text-green-500";
    if (Math.abs(value) < threshold * 0.6) return "text-yellow-500";
    if (Math.abs(value) < threshold) return "text-orange-500";
    return "text-red-500";
  };
  
  // Função para obter ícone de acordo com a posição corporal
  const getBodyPositionIcon = () => {
    switch (motionData.bodyPosition) {
      case BodyPosition.STANDING:
        return <Box className="h-5 w-5 transform rotate-90" />;
      case BodyPosition.SITTING:
        return <Box className="h-5 w-5 transform rotate-45" />;
      case BodyPosition.LYING:
        return <Box className="h-5 w-5" />;
      default:
        return <Box className="h-5 w-5" />;
    }
  };
  
  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
      {/* Postura Corporal Card */}
      <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
        <div className="flex items-center justify-center mb-3">
          <h3 className="font-semibold text-white flex items-center whitespace-nowrap">
            <Activity className="mr-2 h-4 w-4 text-yellow-300" />
            Postura Corporal
          </h3>
        </div>
        <div className="text-center mb-3">
          <p className="text-xs text-white/60 mb-2">Posição determinada pelo acelerômetro</p>
        </div>
        
        <div className="flex items-center justify-center mb-4">
          <div className="flex items-center">
            {getBodyPositionIcon()}
            <div className="ml-3 text-center">
              <p className="font-medium text-lg text-white">{motionData.bodyPosition}</p>
              <p className="text-sm text-white/70">
                Ângulo: {motionData.angle}° 
              </p>
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-white/80 flex items-center">
              <ArrowUp className="h-4 w-4 mr-1" /> Eixo Y:
            </span>
            <span className={`text-sm font-semibold ${getIntensityClass(motionData.acceleration.y)}`}>
              {motionData.acceleration.y} g
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-white/80 flex items-center">
              <ArrowRight className="h-4 w-4 mr-1" /> Eixo X:
            </span>
            <span className={`text-sm font-semibold ${getIntensityClass(motionData.acceleration.x)}`}>
              {motionData.acceleration.x} g
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-white/80">Eixo Z:</span>
            <span className={`text-sm font-semibold ${getIntensityClass(motionData.acceleration.z)}`}>
              {motionData.acceleration.z} g
            </span>
          </div>
        </div>
      </div>
      
      {/* Movimento Card */}
      <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
        <div className="flex items-center justify-center mb-3">
          <h3 className="font-semibold text-white flex items-center">
            <BarChart3 className="mr-2 h-4 w-4 text-yellow-300" />
            Movimento
          </h3>
        </div>
        <div className="text-center mb-3">
          <p className="text-xs text-white/60 mb-2">Dados do giroscópio (graus/segundo)</p>
        </div>
        
        <div className="flex items-center justify-center mb-4">
          <div className="text-center">
            <p className="font-medium text-white/80 mb-1">Intensidade Total</p>
            <p className={`text-xl font-bold ${
              motionData.gyroscope.total < 5 ? "text-green-500" :
              motionData.gyroscope.total < 10 ? "text-yellow-500" : 
              "text-red-500"
            }`}>
              {motionData.gyroscope.total.toFixed(1)}°/s
            </p>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-white/80">Rotação X:</span>
            <span className={`text-sm font-semibold ${getIntensityClass(motionData.gyroscope.x, false)}`}>
              {motionData.gyroscope.x} °/s
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-white/80">Rotação Y:</span>
            <span className={`text-sm font-semibold ${getIntensityClass(motionData.gyroscope.y, false)}`}>
              {motionData.gyroscope.y} °/s
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-white/80">Rotação Z:</span>
            <span className={`text-sm font-semibold ${getIntensityClass(motionData.gyroscope.z, false)}`}>
              {motionData.gyroscope.z} °/s
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}