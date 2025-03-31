import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';

interface ECGInterpreterProps {
  heartRate: number;
  ecgData?: number[];
}

// Dados para o ECG (simulando uma forma de onda de ECG normal)
const generateECGData = (heartRate: number) => {
  // Intervalo RR em milissegundos baseado na FC
  const rrInterval = 60000 / heartRate;
  
  // Tempo total de 10 segundos
  const totalTime = 10000;
  // Pontos por batimento
  const pointsPerBeat = 100;
  
  // Calcular quantos batimentos devem ocorrer no período de 10s
  const beatsInPeriod = totalTime / rrInterval;
  
  // Gerar dados para cada batimento
  let data: {time: number; value: number}[] = [];
  
  for (let i = 0; i < beatsInPeriod; i++) {
    // Tempo base para este batimento
    const baseTime = i * rrInterval;
    
    // Adicionar pontos para um ciclo cardíaco completo (PQRST)
    for (let j = 0; j < pointsPerBeat; j++) {
      const time = baseTime + (j * (rrInterval / pointsPerBeat));
      const progress = j / pointsPerBeat;
      
      // Gerar forma de onda PQRST aproximada
      let value = 0;
      
      if (progress < 0.1) {
        // Onda P
        value = 0.2 * Math.sin(progress * Math.PI * 10);
      } else if (progress >= 0.1 && progress < 0.2) {
        // Segmento PR
        value = 0;
      } else if (progress >= 0.2 && progress < 0.25) {
        // Onda Q
        value = -0.3 * Math.sin((progress - 0.2) * Math.PI * 20);
      } else if (progress >= 0.25 && progress < 0.3) {
        // Onda R
        value = 1.5 * Math.sin((progress - 0.25) * Math.PI * 20);
      } else if (progress >= 0.3 && progress < 0.35) {
        // Onda S
        value = -0.5 * Math.sin((progress - 0.3) * Math.PI * 20);
      } else if (progress >= 0.35 && progress < 0.45) {
        // Segmento ST
        value = 0;
      } else if (progress >= 0.45 && progress < 0.6) {
        // Onda T
        value = 0.3 * Math.sin((progress - 0.45) * Math.PI * 6.67);
      } else {
        // Linha de base até o próximo batimento
        value = 0;
      }
      
      data.push({ time, value });
    }
  }
  
  return data;
};

export const ECGInterpreter: React.FC<ECGInterpreterProps> = ({ heartRate, ecgData }) => {
  // Gerar dados ECG baseados na frequência cardíaca
  const data = generateECGData(heartRate);
  
  // Categorização da FC
  const getCategoryInfo = (hr: number) => {
    if (hr < 60) return { 
      category: 'Bradicardia', 
      color: '#3B82F6' // azul
    };
    if (hr >= 60 && hr <= 100) return { 
      category: 'Normal', 
      color: '#10B981' // verde
    };
    if (hr > 100 && hr <= 150) return { 
      category: 'Taquicardia', 
      color: '#F59E0B' // amarelo
    };
    return { 
      category: 'Taquicardia severa', 
      color: '#EF4444'  // vermelho
    };
  };
  
  const categoryInfo = getCategoryInfo(heartRate);

  return (
    <div className="chart-container mt-5 bg-white/5 rounded-lg p-3 border border-white/10 backdrop-blur-sm">
      <div className="text-center mb-2 flex justify-center items-center space-x-3">
        <span className={`text-sm font-semibold px-3 py-1 rounded-full inline-block`}
          style={{backgroundColor: `${categoryInfo.color}30`, color: categoryInfo.color, borderColor: `${categoryInfo.color}30`, borderWidth: 1}}>
          {categoryInfo.category}
        </span>
        
        <div className="inline-flex items-center">
          <span className="material-icons text-red-500 animate-pulse mr-1">monitor_heart</span>
          <span className="text-lg font-semibold text-white">{heartRate}</span>
          <span className="text-xs text-white/70 ml-1">bpm</span>
        </div>
      </div>
      
      <div className="relative">
        <div className="absolute inset-0 grid" style={{
          backgroundImage: "linear-gradient(rgba(255, 0, 0, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 0, 0, 0.1) 1px, transparent 1px)",
          backgroundSize: "5px 5px"
        }}></div>
        
        <ResponsiveContainer width="100%" height={120}>
          <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
            <Line 
              type="linear" 
              dataKey="value" 
              stroke="#000000" 
              strokeWidth={1.5} 
              dot={false} 
              isAnimationActive={false} 
            />
            <YAxis domain={[-0.8, 1.8]} hide={true} />
            <XAxis dataKey="time" hide={true} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(0, 20, 50, 0.85)', 
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '8px', 
                color: 'white' 
              }}
            />
            <ReferenceLine y={0} stroke="rgba(255, 255, 255, 0.1)" strokeDasharray="3" />
          </LineChart>
        </ResponsiveContainer>
        
        {/* Marcação do método dos quadrados para facilitar interpretação */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center">
          <div className="h-px w-20 bg-black"></div>
          <div className="h-4 w-px bg-black mx-1"></div>
          <div className="h-px w-20 bg-black"></div>
          <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-xs text-white whitespace-nowrap">
            4 quadrados ~ 75 bpm
          </div>
        </div>
      </div>
      
      {/* Time labels for X-axis */}
      <div className="flex justify-between text-xs text-gray-400 mt-2 px-2">
        <span>0s</span>
        <span>2.5s</span>
        <span>5s</span>
        <span>7.5s</span>
        <span>10s</span>
      </div>
    </div>
  );
};

export default ECGInterpreter;