import React from 'react';
import { HealthParameter } from '@/lib/types';
import { statusToColorClass, statusToLabel, formatDate } from '@/lib/utils';
import CircularProgress from './CircularProgress';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine 
} from 'recharts';

interface PrimaryParameterProps {
  parameter: HealthParameter;
}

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
  
  // Determinar a classe correta com base no tipo de parâmetro
  const parameterClass = parameter.id === 'glucose' ? 'glucose' :
                        parameter.id === 'heartRate' ? 'heart-rate' :
                        parameter.id === 'oxygen' ? 'oxygen' :
                        parameter.id === 'temperature' ? 'temperature' :
                        parameter.id === 'bloodPressure' ? 'blood-pressure' : '';
  
  return (
    <div className={`primary-parameter-card ${parameterClass} p-5 mb-5 backdrop-blur-md`}>
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-bold text-lg text-white flex items-center">
          <span className="material-icons text-blue-300 mr-2">
            {parameter.id === 'glucose' ? 'bloodtype' : 
             parameter.id === 'heartRate' ? 'favorite' :
             parameter.id === 'oxygen' ? 'air' :
             parameter.id === 'temperature' ? 'thermostat' :
             parameter.id === 'bloodPressure' ? 'show_chart' : 'monitor_heart'}
          </span>
          {parameter.name}
        </h2>
        <div className="flex items-center bg-black/20 rounded-full px-2.5 py-1 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-blue-300 animate-pulse mr-1.5"></span>
          <span className="text-xs text-white/70">Atualizado há 1 min</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-center">
          <div className="text-5xl font-extrabold text-white tracking-wide">
            {parameter.value !== null ? Math.round(parameter.value) : '--'}
          </div>
          <div className="text-sm text-white/60 mt-1">{parameter.unit}</div>
          <div className={`mt-2 text-sm font-semibold px-3 py-1 rounded-full inline-block ${
            parameter.status === 'normal' 
              ? 'status-normal' 
              : parameter.status === 'alert' 
                ? 'status-alert' 
                : 'status-critical'
          }`}>
            {statusToLabel(parameter.status)}
          </div>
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
            <span className="material-icons text-blue-300 text-base">
              {parameter.trend && parameter.trend > 0 ? 'arrow_upward' : parameter.trend && parameter.trend < 0 ? 'arrow_downward' : 'remove'}
            </span>
            <span className="text-base text-white ml-0.5">{parameter.trend ? (parameter.trend > 0 ? `+${parameter.trend}` : parameter.trend) : '0'}</span>
          </div>
          <div className="text-xs text-white/60 mt-1">Tendência</div>
        </CircularProgress>
      </div>

      {/* Chart */}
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

      {/* Range Legend */}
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
    </div>
  );
};

export default PrimaryParameter;
