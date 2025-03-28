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
  
  return (
    <div className="bg-surface rounded-xl shadow p-4 mb-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="font-semibold">{parameter.name}</h2>
        <div className="flex items-center">
          <span className="reading-dot bg-primary mr-1"></span>
          <span className="text-xs text-gray-500">Atualizado há 1 min</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-center">
          <div className="text-4xl font-bold">{parameter.value !== null ? Math.round(parameter.value) : '--'}</div>
          <div className="text-sm text-gray-500">{parameter.unit}</div>
          <div className={`mt-1 text-sm font-medium px-2 py-0.5 rounded-full inline-block ${statusToColorClass(parameter.status)}`}>
            {statusToLabel(parameter.status)}
          </div>
        </div>
        
        <CircularProgress 
          value={normalizedValue}
          min={parameter.minValue}
          max={parameter.maxValue}
          color={parameter.color}
        >
          <div className="flex items-center">
            <span className="material-icons text-primary text-sm">
              {parameter.trend && parameter.trend > 0 ? 'arrow_upward' : parameter.trend && parameter.trend < 0 ? 'arrow_downward' : 'remove'}
            </span>
            <span className="text-sm">{parameter.trend ? (parameter.trend > 0 ? `+${parameter.trend}` : parameter.trend) : '0'}</span>
          </div>
          <div className="text-xs text-gray-500">Tendência</div>
        </CircularProgress>
      </div>

      {/* Chart */}
      <div className="chart-container mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis 
              dataKey="time" 
              axisLine={false}
              tickLine={false}
              tick={{fontSize: 10, fill: '#94A3B8'}}
            />
            <YAxis 
              domain={[parameter.minValue * 0.8, parameter.maxValue * 1.2]} 
              hide 
            />
            <Tooltip 
              formatter={(value) => [`${value} ${parameter.unit}`, parameter.name]}
              labelFormatter={(label) => `Horário: ${label}`}
            />
            <ReferenceLine y={parameter.minValue} stroke="#E2E8F0" strokeDasharray="4" />
            <ReferenceLine y={parameter.maxValue} stroke="#E2E8F0" strokeDasharray="4" />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={parameter.color} 
              strokeWidth={2} 
              dot={false} 
              activeDot={{ r: 6 }} 
            />
          </LineChart>
        </ResponsiveContainer>
        
        {/* Time labels for X-axis */}
        <div className="flex justify-between text-xs text-gray-500 mt-1">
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
      <div className="flex justify-between text-xs mt-2">
        <div>
          <span className="reading-dot bg-critical mr-1"></span>
          <span>Baixo: &lt;{parameter.minValue}</span>
        </div>
        <div>
          <span className="reading-dot bg-success mr-1"></span>
          <span>Ideal: {parameter.minValue}-{parameter.maxValue}</span>
        </div>
        <div>
          <span className="reading-dot bg-critical mr-1"></span>
          <span>Alto: &gt;{parameter.maxValue}</span>
        </div>
      </div>
    </div>
  );
};

export default PrimaryParameter;
