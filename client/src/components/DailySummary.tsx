import React, { useState } from 'react';
import { useData } from '@/context/DataContext';
import { DailySummary as DailySummaryType } from '@/lib/types';

const DailySummary: React.FC = () => {
  // Default summary data
  const defaultSummary: DailySummaryType = {
    inRange: 75, 
    low: 10,
    high: 15,
    average: 120,
    events: 0
  };
  
  const [summary, setSummary] = useState<DailySummaryType>(defaultSummary);
  
  // Try to get actual data from context
  try {
    const { dailySummary } = useData();
    if (dailySummary) {
      // Only update if values are different
      if (
        summary.inRange !== dailySummary.inRange ||
        summary.low !== dailySummary.low ||
        summary.high !== dailySummary.high ||
        summary.average !== dailySummary.average ||
        summary.events !== dailySummary.events
      ) {
        setSummary(dailySummary);
      }
    }
  } catch (error) {
    // Context not available yet, use default
  }
  
  return (
    <div className="bg-surface rounded-lg shadow p-4 mb-4">
      <h2 className="font-semibold mb-3">Resumo do Dia</h2>
      <div className="flex justify-between mb-3">
        <div className="text-center">
          <div className="text-2xl font-bold text-success">{summary.inRange}%</div>
          <div className="text-xs text-gray-500">Tempo no Alvo</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{summary.average}</div>
          <div className="text-xs text-gray-500">Média</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-secondary">{summary.events}</div>
          <div className="text-xs text-gray-500">Eventos</div>
        </div>
      </div>
      
      {/* Progress bar showing time in range */}
      <div className="h-4 bg-gray-100 rounded-full overflow-hidden flex">
        <div className="h-full bg-critical" style={{ width: `${summary.low}%` }}></div>
        <div className="h-full bg-success" style={{ width: `${summary.inRange}%` }}></div>
        <div className="h-full bg-alert" style={{ width: `${summary.high}%` }}></div>
      </div>
      <div className="flex justify-between text-xs mt-1 text-gray-500">
        <span>Baixo: {summary.low}%</span>
        <span>No alvo: {summary.inRange}%</span>
        <span>Alto: {summary.high}%</span>
      </div>
    </div>
  );
};

export default DailySummary;
