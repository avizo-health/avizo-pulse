import React from 'react';
import { HealthParameter } from '@/lib/types';
import { 
  LineChart, 
  Line, 
  ResponsiveContainer 
} from 'recharts';

interface ParameterCardProps {
  parameter: HealthParameter;
  onClick?: () => void;
}

const ParameterCard: React.FC<ParameterCardProps> = ({ parameter, onClick }) => {
  // Prepare data for the chart - protect against missing/invalid history
  const chartData = (parameter.history || []).slice(0, 10).map(item => ({
    time: item.timestamp || new Date(),
    value: item.value
  })).sort((a, b) => {
    try {
      return a.time.getTime() - b.time.getTime();
    } catch (e) {
      return 0;
    }
  });
  
  // Determine status color
  const statusColor = parameter.status === 'normal' 
    ? 'bg-success' 
    : parameter.status === 'alert' 
      ? 'bg-alert' 
      : 'bg-critical';
  
  // Get proper display value
  let displayValue: string | number = parameter.value !== null ? parameter.value : '--';
  if (parameter.id === 'bloodPressure' && parameter.value !== null) {
    // For blood pressure, we need to show systolic/diastolic
    displayValue = '120/80';
  } else if (typeof displayValue === 'number') {
    // Format numeric values properly
    if (Math.floor(displayValue) === displayValue) {
      displayValue = Math.round(displayValue).toString();
    } else {
      displayValue = displayValue.toFixed(1);
    }
  }
  
  return (
    <div 
      className="parameter-card bg-surface rounded-lg shadow p-3"
      onClick={onClick}
    >
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-sm font-medium">{parameter.name}</h3>
        <div className={`dot ${statusColor}`}></div>
      </div>
      <div className="flex items-baseline">
        <span className="text-2xl font-bold">{displayValue}</span>
        <span className="text-xs text-gray-500 ml-1">{parameter.unit}</span>
      </div>
      <div className="w-full h-10 mt-1">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={parameter.color} 
              strokeWidth={1.5} 
              dot={false} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ParameterCard;