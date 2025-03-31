import React, { useState } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea
} from 'recharts';

interface ECGInterpreterProps {
  heartRate: number;
  ecgData?: number[];
}

// Função para calcular a FC a partir do intervalo entre complexos QRS
const calculateHeartRate = (intervalInMilliseconds: number): number => {
  return Math.round(60000 / intervalInMilliseconds);
};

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
  const [showGuide, setShowGuide] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'quadrados' | 'linhas'>('quadrados');
  
  // Gerar dados ECG baseados na frequência cardíaca
  const data = generateECGData(heartRate);
  
  // Categorização da FC
  const getCategoryInfo = (hr: number) => {
    if (hr < 60) return { 
      category: 'Bradicardia', 
      color: '#3B82F6', // azul
      description: 'Frequência cardíaca abaixo de 60 bpm. Pode ser normal em atletas ou indicar problemas de condução cardíaca.'
    };
    if (hr >= 60 && hr <= 100) return { 
      category: 'Normal', 
      color: '#10B981', // verde
      description: 'Frequência cardíaca entre 60-100 bpm, considerada dentro dos parâmetros de normalidade para adultos em repouso.'
    };
    if (hr > 100 && hr <= 150) return { 
      category: 'Taquicardia', 
      color: '#F59E0B', // amarelo
      description: 'Frequência cardíaca elevada (>100 bpm). Pode ser fisiológica (exercício, estresse) ou patológica.'
    };
    return { 
      category: 'Taquicardia severa', 
      color: '#EF4444',  // vermelho
      description: 'Frequência cardíaca muito elevada (>150 bpm). Requer avaliação médica imediata.'
    };
  };
  
  const categoryInfo = getCategoryInfo(heartRate);
  
  // Valores de referência para o método das linhas
  const lineReferenceValues = [300, 150, 100, 75, 60, 50];

  return (
    <div className="bg-white/5 rounded-lg overflow-hidden border border-white/10 p-4 m-2 backdrop-blur-md">
      <div className="flex justify-between items-center mb-3">
        <h2 className="font-bold text-lg text-white flex items-center">
          <span className="material-icons text-red-400 mr-2">favorite</span>
          Interpretação de ECG
        </h2>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setShowGuide(!showGuide)}
            className="flex items-center bg-indigo-900/50 hover:bg-indigo-800/50 text-white/90 rounded-md px-3 py-1 text-sm font-medium"
          >
            <span className="material-icons text-sm mr-1">{showGuide ? 'visibility_off' : 'visibility'}</span>
            {showGuide ? 'Ocultar Guia' : 'Mostrar Guia'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          {/* Display ECG */}
          <div className="bg-orange-50/10 rounded-lg border border-orange-100/20 p-3 mb-3">
            <div className="text-center mb-2">
              <div className="inline-flex items-center bg-black/30 rounded-full px-3 py-1">
                <span className="text-3xl font-bold text-white">{heartRate}</span>
                <span className="text-sm text-white/70 ml-1">bpm</span>
              </div>
              <div className={`mt-1 text-sm font-medium px-2 py-0.5 rounded-full inline-block mx-auto`}
                style={{backgroundColor: `${categoryInfo.color}30`, color: categoryInfo.color, borderColor: `${categoryInfo.color}30`, borderWidth: 1}}>
                {categoryInfo.category}
              </div>
            </div>
            
            <div className="relative" style={{height: "120px"}}>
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
                </LineChart>
              </ResponsiveContainer>
              
              {/* Marcações de medição semelhantes à imagem */}
              {selectedMethod === 'quadrados' && (
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center">
                  <div className="h-px w-20 bg-black"></div>
                  <div className="h-4 w-px bg-black mx-1"></div>
                  <div className="h-px w-20 bg-black"></div>
                  <div className="absolute -top-5 left-1/2 transform -translate-x-1/2 text-xs text-white whitespace-nowrap">
                    4 quadrados ~ 75 bpm
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Métodos de cálculo de FC */}
          <div className="bg-white/5 rounded-md p-3">
            <h3 className="text-white text-sm font-medium mb-2">Método de Interpretação</h3>
            <div className="flex space-x-2">
              <button 
                onClick={() => setSelectedMethod('quadrados')}
                className={`px-3 py-1 text-xs rounded-full ${selectedMethod === 'quadrados' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-400/30' : 'bg-black/20 text-white/70 border border-white/10'}`}
              >
                Método dos Quadrados
              </button>
              <button 
                onClick={() => setSelectedMethod('linhas')}
                className={`px-3 py-1 text-xs rounded-full ${selectedMethod === 'linhas' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-400/30' : 'bg-black/20 text-white/70 border border-white/10'}`}
              >
                Método das Linhas
              </button>
            </div>
            
            {selectedMethod === 'linhas' && (
              <div className="mt-2 flex items-center justify-center space-x-2 overflow-x-auto py-2">
                {lineReferenceValues.map((value) => (
                  <div key={value} className="flex flex-col items-center">
                    <div className="h-10 w-px bg-indigo-500/70"></div>
                    <span className="text-xs text-white/70 mt-1">{value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        {/* Guia de Interpretação */}
        {showGuide && (
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <h3 className="text-white font-medium mb-2 flex items-center">
              <span className="material-icons text-yellow-400 mr-1 text-sm">school</span>
              Guia de Interpretação
            </h3>
            
            <div className="text-sm text-white/80 space-y-3">
              <div>
                <h4 className="text-yellow-300 font-medium">Método dos Quadrados (300)</h4>
                <p className="mt-1">
                  Conte o número de quadrados grandes entre dois complexos QRS (picos R) consecutivos. 
                  Divida 300 pelo número de quadrados para obter a FC.
                </p>
                <div className="mt-1 px-2 py-1 bg-black/20 rounded border border-white/10">
                  <strong>Exemplo:</strong> 4 quadrados = 300 ÷ 4 = 75 bpm
                </div>
              </div>
              
              <div>
                <h4 className="text-yellow-300 font-medium">Método das Linhas</h4>
                <p className="mt-1">
                  Identifique um pico R que coincida com uma linha vertical grossa.
                  Observe onde o próximo pico R cai em relação às linhas verticais pré-marcadas.
                </p>
                <div className="mt-1 px-2 py-1 bg-black/20 rounded border border-white/10">
                  <strong>Valores:</strong> 300, 150, 100, 75, 60, 50 bpm
                </div>
              </div>
              
              <div className="border-t border-white/10 pt-2">
                <h4 className="text-yellow-300 font-medium">Classificação da FC</h4>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-blue-500 mr-1.5"></span>
                    <span>&lt; 60 bpm: Bradicardia</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-green-500 mr-1.5"></span>
                    <span>60-100 bpm: Normal</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-yellow-500 mr-1.5"></span>
                    <span>101-150 bpm: Taquicardia</span>
                  </div>
                  <div className="flex items-center">
                    <span className="w-3 h-3 rounded-full bg-red-500 mr-1.5"></span>
                    <span>&gt; 150 bpm: Taquicardia severa</span>
                  </div>
                </div>
              </div>
              
              <div className="border-t border-white/10 pt-2">
                <h4 className="text-yellow-300 font-medium">Protocolo de Ação</h4>
                <ul className="list-disc list-inside">
                  <li><span className="text-blue-400">Bradicardia:</span> Monitorar sinais vitais, avaliar medicações</li>
                  <li><span className="text-green-400">Normal:</span> Continuar monitoramento de rotina</li>
                  <li><span className="text-yellow-400">Taquicardia:</span> Avaliar sinais de descompensação</li>
                  <li><span className="text-red-400">Taquicardia severa:</span> Notificar médico imediatamente</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Descrição da categoria atual */}
      <div className={`mt-3 p-3 rounded-md text-sm`} style={{backgroundColor: `${categoryInfo.color}20`, borderLeft: `4px solid ${categoryInfo.color}`}}>
        <div className="font-medium" style={{color: categoryInfo.color}}>{categoryInfo.category}: {heartRate} bpm</div>
        <p className="text-white/80 mt-1">{categoryInfo.description}</p>
      </div>
    </div>
  );
};

export default ECGInterpreter;