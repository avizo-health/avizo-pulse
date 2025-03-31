import React, { useState, useEffect } from 'react';
import { HealthParameter, BodyPosition } from '@/lib/types';
import { statusToColorClass, statusToLabel, formatDate } from '@/lib/utils';
import CircularProgress from './CircularProgress';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Legend,
  Area
} from 'recharts';
import { useData } from '@/context/DataContext';
import { useWebSocket } from '@/lib/websocket';
import ECGInterpreter from './ECGInterpreter';

interface PrimaryParameterProps {
  parameter: HealthParameter;
}

const BloodPressureChart = ({ parameter }: { parameter: HealthParameter }) => {
  const { lastMessage } = useWebSocket();
  const [diastolicValue, setDiastolicValue] = useState<number | null>(null);
  const [bloodPressureData, setBloodPressureData] = useState<
    Array<{
      time: string;
      systolic: number;
      diastolic: number;
      timestamp: Date;
      hour: number;
    }>
  >([]);

  // Gerar dados de exemplo para um ciclo de 24 horas baseado na imagem de MAPA
  useEffect(() => {
    // Dados de exemplo baseados na imagem MAPA
    const generateMAPAData = () => {
      const now = new Date();
      const data = [];
      
      // Criar dados para 24 horas
      for (let i = 0; i < 24; i++) {
        const hour = i;
        const timestamp = new Date(now);
        timestamp.setHours(hour);
        timestamp.setMinutes(0);
        timestamp.setSeconds(0);
        
        // Padrão baseado no MAPA:
        // - Valores mais altos durante o dia (8h - 22h)
        // - Queda durante o sono (22h - 6h)
        // - Elevação matinal (6h - 8h)
        
        let systolic = 0;
        let diastolic = 0;
        
        if (hour >= 8 && hour < 22) {
          // Período diurno
          systolic = 145 + Math.floor(Math.random() * 20) - 10; // 135-165
          diastolic = 90 + Math.floor(Math.random() * 15) - 5; // 85-100
        } else if (hour >= 22 || hour < 4) {
          // Período de sono/queda noturna
          systolic = 125 + Math.floor(Math.random() * 10) - 5; // 120-130
          diastolic = 75 + Math.floor(Math.random() * 10) - 5; // 70-80
        } else {
          // Elevação matinal (4h-8h)
          systolic = 135 + Math.floor(Math.random() * 25) - 5; // 130-155
          diastolic = 85 + Math.floor(Math.random() * 15) - 5; // 80-95
        }
        
        data.push({
          time: `${hour}:00`,
          systolic: systolic,
          diastolic: diastolic,
          timestamp: timestamp,
          hour: hour
        });
      }
      
      return data;
    };
    
    setBloodPressureData(generateMAPAData());
  }, []);

  // Atualiza o valor diastólico com base em mensagens recebidas
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'healthData') {
      const data = lastMessage.data;
      if (data.diastolic) {
        setDiastolicValue(data.diastolic);
      }
    }
  }, [lastMessage]);

  return (
    <div className="mt-5 bg-white/5 rounded-lg p-3 border border-white/10 backdrop-blur-sm">
      <div className="text-center mb-2">
        <h3 className="text-white text-base font-semibold">Monitoração Ambulatorial da Pressão Arterial</h3>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart data={bloodPressureData}>
          <XAxis 
            dataKey="time" 
            axisLine={{stroke: "rgba(255, 255, 255, 0.2)"}}
            tickLine={false}
            tick={{fontSize: 10, fill: '#94A3B8'}}
            height={20}
          />
          <YAxis 
            domain={[60, 200]} 
            axisLine={{stroke: "rgba(255, 255, 255, 0.2)"}}
            tickLine={false}
            tick={{fontSize: 10, fill: '#94A3B8'}}
            label={{ value: 'Pressão Arterial (mmHg)', angle: -90, position: 'insideLeft', style: { fill: '#94A3B8', fontSize: 10, textAnchor: 'middle' } }}
          />
          <Tooltip 
            formatter={(value, name, props) => {
              if (name === 'Pressão de Pulso') {
                // Calcular a pressão de pulso com base nos dados do ponto
                const data = props.payload && props.payload[0]?.payload;
                if (data) {
                  const pulsePress = data.systolic - data.diastolic;
                  return [`${pulsePress} mmHg`, 'Pressão de Pulso'];
                }
                return ['-', 'Pressão de Pulso'];
              }
              return [`${value} mmHg`, name === 'systolic' ? 'Sistólica' : 'Diastólica'];
            }}
            labelFormatter={(label) => `Hora: ${label}`}
            contentStyle={{ 
              backgroundColor: 'rgba(0, 20, 50, 0.85)', 
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px', 
              color: 'white' 
            }}
          />
          
          {/* Limites normais da MAPA */}
          <ReferenceLine y={135} stroke="rgba(255, 255, 255, 0.3)" strokeDasharray="4" label={{ value: '135 mmHg', position: 'left', fill: '#94A3B8', fontSize: 9 }} />
          <ReferenceLine y={85} stroke="rgba(255, 255, 255, 0.3)" strokeDasharray="4" label={{ value: '85 mmHg', position: 'left', fill: '#94A3B8', fontSize: 9 }} />
          
          {/* Períodos */}
          <ReferenceLine x="22:00" stroke="rgba(255, 255, 255, 0.2)" strokeDasharray="3" />
          <ReferenceLine x="6:00" stroke="rgba(255, 255, 255, 0.2)" strokeDasharray="3" />
          
          {/* Área representando a diferença entre sistólica e diastólica (pressão de pulso) */}
          <Area
            type="monotone"
            dataKey="systolic"
            stroke="none"
            fillOpacity={0.25}
            fill="#ECC94B" // Amarelo
            activeDot={false}
            name="Pressão de Pulso"
            stackId="1"
          />
          <Area
            type="monotone"
            dataKey="diastolic"
            stroke="none"
            fill="transparent"
            stackId="1"
          />
          
          {/* Linhas de pressão */}
          <Line 
            type="monotone" 
            dataKey="systolic" 
            name="Sistólica"
            stroke="#E53E3E" // Vermelho 
            strokeWidth={2.5} 
            dot={false} 
            activeDot={{ r: 6, stroke: 'rgba(255, 255, 255, 0.5)', strokeWidth: 2 }}
          />
          <Line 
            type="monotone" 
            dataKey="diastolic" 
            name="Diastólica"
            stroke="#3182CE" // Azul
            strokeWidth={2.5} 
            dot={false} 
            activeDot={{ r: 6, stroke: 'rgba(255, 255, 255, 0.5)', strokeWidth: 2 }}
          />
          
          <Legend 
            verticalAlign="top" 
            height={30}
            wrapperStyle={{ fontSize: '10px', color: '#94A3B8' }}
          />
        </ComposedChart>
      </ResponsiveContainer>
      
      {/* Legenda adicional */}
      <div className="flex justify-between text-xs mt-2 px-2 text-gray-400">
        <div>Sono: 22h - 6h</div>
        <div>Média Diurna: 135/85 mmHg</div>
        <div>Elevação Matinal: 6h - 8h</div>
      </div>
    </div>
  );
};

const PrimaryParameter: React.FC<PrimaryParameterProps> = ({ parameter }) => {
  // Safely handle history data, with fallbacks for invalid/missing data
  const safeHistory = Array.isArray(parameter.history) ? parameter.history : [];
  
  // Prepare data for the chart
  const chartData = safeHistory.map(item => {
    // Make sure timestamp is a Date object
    let timestamp = item.timestamp;
    if (!(timestamp instanceof Date)) {
      try {
        timestamp = new Date(timestamp);
      } catch (e) {
        timestamp = new Date(); // Fallback to current time if conversion fails
      }
    }
    
    return {
      time: formatDate(timestamp),
      value: item.value,
      timestamp: timestamp
    };
  }).sort((a, b) => {
    try {
      return a.timestamp.getTime() - b.timestamp.getTime();
    } catch (e) {
      return 0;
    }
  });
  
  // Determine percentage for circular progress
  const rangeSize = parameter.maxValue - parameter.minValue;
  const normalizedValue = parameter.value ? Math.max(parameter.minValue, Math.min(parameter.maxValue, parameter.value)) : parameter.minValue;
  
  // Para pressão arterial, obter o valor diastólico
  const { lastMessage } = useWebSocket();
  const [diastolicValue, setDiastolicValue] = useState<number | null>(80);
  
  // Atualiza o valor diastólico com base em mensagens recebidas
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'healthData') {
      const data = lastMessage.data;
      if (data.diastolic) {
        setDiastolicValue(data.diastolic);
      }
    }
  }, [lastMessage]);
  
  return (
    <div className="primary-parameter-card p-5 mb-5 backdrop-blur-md">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-bold text-lg text-white flex items-center">
          <span className="material-icons text-yellow-300 mr-2">
            {parameter.id === 'glucose' ? 'bloodtype' : 
             parameter.id === 'heartRate' ? 'favorite' :
             parameter.id === 'oxygen' ? 'air' :
             parameter.id === 'temperature' ? 'thermostat' :
             parameter.id === 'bloodPressure' ? 'show_chart' : 'monitor_heart'}
          </span>
          {parameter.name}
        </h2>
        <div className="flex items-center bg-black/20 rounded-full px-2.5 py-1 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-yellow-300 animate-pulse mr-1.5"></span>
          <span className="text-xs text-white/70">Atualizado há 1 min</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-center">
          {parameter.id === 'bloodPressure' ? (
            <>
              <div className="text-4xl font-extrabold text-white tracking-wide flex items-center justify-center">
                <span className="text-red-400">{parameter.value !== null ? Math.round(parameter.value) : '--'}</span>
                <span className="text-gray-400 mx-1">/</span>
                <span className="text-blue-400">{diastolicValue !== null ? Math.round(diastolicValue) : '--'}</span>
              </div>
              <div className="text-sm text-white/60 mt-1">{parameter.unit}</div>
              <div className="flex mt-2 justify-center space-x-2">
                <div className="text-xs font-semibold px-2 py-0.5 rounded-full inline-block bg-red-500/30 text-red-300 border border-red-400/30">
                  Sistólica
                </div>
                <div className="text-xs font-semibold px-2 py-0.5 rounded-full inline-block bg-blue-500/30 text-blue-300 border border-blue-400/30">
                  Diastólica
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="text-5xl font-extrabold text-white tracking-wide">
                {parameter.value !== null ? Math.round(parameter.value) : '--'}
              </div>
              <div className="text-sm text-white/60 mt-1">{parameter.unit}</div>
              <div className={`mt-2 text-sm font-semibold px-3 py-1 rounded-full inline-block ${
                parameter.status === 'normal' 
                  ? 'bg-green-500/30 text-green-300 border border-green-400/30' 
                  : parameter.status === 'alert' 
                    ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-400/30' 
                    : 'bg-red-500/30 text-red-300 border border-red-400/30'
              }`}>
                {statusToLabel(parameter.status)}
              </div>
            </>
          )}
        </div>
        
        <CircularProgress 
          value={normalizedValue}
          min={parameter.minValue}
          max={parameter.maxValue}
          color={parameter.color}
          size={94}
          strokeWidth={8}
        >
          <div className="flex items-center justify-center">
            <span className="material-icons text-yellow-300 text-base">
              {parameter.trend && parameter.trend > 0 ? 'arrow_upward' : parameter.trend && parameter.trend < 0 ? 'arrow_downward' : 'remove'}
            </span>
            <span className="text-base text-white ml-0.5">{parameter.trend ? (parameter.trend > 0 ? `+${parameter.trend}` : parameter.trend) : '0'}</span>
          </div>
          <div className="text-xs text-white/60 mt-1">Tendência</div>
        </CircularProgress>
      </div>

      {/* Chart */}
      {parameter.id === 'bloodPressure' ? (
        <BloodPressureChart parameter={parameter} />
      ) : parameter.id === 'heartRate' ? (
        <ECGInterpreter heartRate={parameter.value || 75} />
      ) : (
        <div className="chart-container mt-5 bg-white/5 rounded-lg p-3 border border-white/10 backdrop-blur-sm">
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={chartData}>
              <XAxis 
                dataKey="time" 
                axisLine={false}
                tickLine={false}
                tick={{fontSize: 10, fill: '#94A3B8'}}
                height={20}
              />
              <YAxis 
                domain={[parameter.minValue * 0.8, parameter.maxValue * 1.2]} 
                hide 
              />
              <Tooltip 
                formatter={(value) => [`${value} ${parameter.unit}`, parameter.name]}
                labelFormatter={(label) => `Horário: ${label}`}
                contentStyle={{ 
                  backgroundColor: 'rgba(0, 20, 50, 0.85)', 
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px', 
                  color: 'white' 
                }}
              />
              <ReferenceLine y={parameter.minValue} stroke="rgba(255, 255, 255, 0.1)" strokeDasharray="4" />
              <ReferenceLine y={parameter.maxValue} stroke="rgba(255, 255, 255, 0.1)" strokeDasharray="4" />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={parameter.color} 
                strokeWidth={2.5} 
                dot={false} 
                activeDot={{ r: 6, stroke: 'rgba(255, 255, 255, 0.5)', strokeWidth: 2 }}
                isAnimationActive={true}
                animationDuration={1000} 
              />
            </LineChart>
          </ResponsiveContainer>
          
          {/* Time labels for X-axis */}
          <div className="flex justify-between text-xs text-gray-400 mt-2 px-2">
            {chartData.length >= 5 ? (
              <>
                <span>{chartData[0]?.time || '10:00'}</span>
                <span>{chartData[Math.floor(chartData.length / 4)]?.time || '12:00'}</span>
                <span>{chartData[Math.floor(chartData.length / 2)]?.time || '14:00'}</span>
                <span>{chartData[Math.floor(3 * chartData.length / 4)]?.time || '16:00'}</span>
                <span>Agora</span>
              </>
            ) : (
              <>
                <span>10:00</span>
                <span>12:00</span>
                <span>14:00</span>
                <span>16:00</span>
                <span>Agora</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Range Legend */}
      {parameter.id === 'bloodPressure' ? (
        <div className="flex justify-between text-xs mt-3 bg-black/10 p-2 rounded-md border border-white/5">
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5"></span>
            <span className="text-white/70">Diastólica: 85 mmHg</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5"></span>
            <span className="text-white/70">Sistólica: 135 mmHg</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 mr-1.5"></span>
            <span className="text-white/70">Pressão de Pulso</span>
          </div>
        </div>
      ) : parameter.id === 'heartRate' ? (
        <div className="flex justify-between text-xs mt-3 bg-black/10 p-2 rounded-md border border-white/5">
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1.5"></span>
            <span className="text-white/70">Bradicardia: &lt;60 bpm</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-1.5"></span>
            <span className="text-white/70">Normal: 60-100 bpm</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 mr-1.5"></span>
            <span className="text-white/70">Taquicardia: &gt;100 bpm</span>
          </div>
        </div>
      ) : (
        <div className="flex justify-between text-xs mt-3 bg-black/10 p-2 rounded-md border border-white/5">
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5"></span>
            <span className="text-white/70">Baixo: &lt;{parameter.minValue}</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500 mr-1.5"></span>
            <span className="text-white/70">Ideal: {parameter.minValue}-{parameter.maxValue}</span>
          </div>
          <div className="flex items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-1.5"></span>
            <span className="text-white/70">Alto: &gt;{parameter.maxValue}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrimaryParameter;
