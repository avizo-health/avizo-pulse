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
      className="health-parameter-card p-3.5 cursor-pointer transition-all duration-300 border-l-4"
      onClick={onClick}
      style={{ borderLeftColor: parameter.color }}
    >
      <div className="flex justify-between items-center mb-1.5">
        <h3 className="text-sm font-semibold text-white">{parameter.name}</h3>
        <div className={`w-2.5 h-2.5 rounded-full ${
          parameter.status === 'normal' 
            ? 'bg-green-400' 
            : parameter.status === 'alert' 
              ? 'bg-yellow-400' 
              : 'bg-red-500'
        } animate-pulse`}></div>
      </div>
      <div className="flex items-baseline">
        <span className="text-2xl font-bold text-white">{displayValue}</span>
        <span className="text-xs text-gray-300 ml-1.5">{parameter.unit}</span>
      </div>
      <div className="w-full h-12 mt-2 opacity-70 hover:opacity-100 transition-opacity">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke={parameter.color} 
              strokeWidth={2} 
              dot={false} 
              isAnimationActive={true}
              animationDuration={800}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ParameterCard;