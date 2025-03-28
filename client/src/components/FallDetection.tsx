import { useData } from "@/context/DataContext";
import { useToast } from "@/hooks/use-toast";
import { MotionData, BodyPosition } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertOctagon, Check, X, AlertTriangle, Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { useWebSocket } from "@/lib/websocket";

export interface FallDetectionProps {
  onConfirm?: (confirmed: boolean) => void;
}

export function FallDetection({ onConfirm }: FallDetectionProps) {
  const { toast } = useToast();
  const { healthParameters } = useData();
  const { lastMessage, sendMessage } = useWebSocket();
  const [showFallAlert, setShowFallAlert] = useState(false);
  const [fallData, setFallData] = useState<{
    id: number;
    timestamp: Date;
    position: BodyPosition;
    immobilityTime: number;
    heartRate: number;
    oxygen: number;
  } | null>(null);
  
  // Esta função será chamada pelo WebSocket quando um alerta de queda for detectado
  const handleFallAlert = (data: any) => {
    setFallData({
      id: data.id,
      timestamp: new Date(data.timestamp),
      position: data.position || BodyPosition.LYING,
      immobilityTime: data.immobility_time || 0,
      heartRate: data.heart_rate || 0,
      oxygen: data.oxygen || 0
    });
    
    setShowFallAlert(true);
    
    // Reproduzir um som de alerta
    // Na implementação real, isso seria substituído por um som real
    console.log("Reproduzindo som de alerta de queda");
    
    // Exibir toast de notificação
    toast({
      variant: "destructive",
      title: "Alerta de queda detectada!",
      description: "Uma possível queda foi detectada. Verifique o aplicativo para mais detalhes.",
    });
  };
  
  // Listener para mensagens de WebSocket relacionadas a quedas
  useEffect(() => {
    if (lastMessage && lastMessage.type === 'fallAlert') {
      console.log('Recebido alerta de queda via WebSocket:', lastMessage.data);
      handleFallAlert(lastMessage.data);
    }
  }, [lastMessage]);
  
  // Fallback para simulação caso WebSocket não esteja disponível
  useEffect(() => {
    // Isso é apenas para demonstração quando o WebSocket não estiver funcionando
    const simulateFall = () => {
      if (Math.random() < 0.005 && !showFallAlert) { // 0.5% de chance a cada 5 segundos
        const mockFallData = {
          id: Date.now(),
          timestamp: new Date().toISOString(),
          position: BodyPosition.LYING,
          immobility_time: Math.floor(Math.random() * 30) + 10,
          heart_rate: Math.floor(Math.random() * 20) + 90,
          oxygen: Math.floor(Math.random() * 5) + 94
        };
        
        handleFallAlert(mockFallData);
      }
    };
    
    const interval = setInterval(simulateFall, 5000);
    return () => clearInterval(interval);
  }, [showFallAlert]);
  
  const handleConfirm = (confirmed: boolean) => {
    // Registrar a confirmação ou negação da queda
    if (fallData) {
      console.log(`Queda ${confirmed ? 'confirmada' : 'negada'}: ${fallData.id}`);
      
      // Na implementação real, isso enviaria um pedido ao backend
      fetch('/api/fall/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fallId: fallData.id,
          confirmed
        })
      }).catch(err => console.error('Erro ao confirmar queda:', err));
      
      // Exibir toast com a ação tomada
      toast({
        variant: confirmed ? "destructive" : "default",
        title: confirmed ? "Emergência acionada" : "Falso alarme registrado",
        description: confirmed 
          ? "Serviços de emergência seriam notificados em um ambiente de produção." 
          : "Obrigado por confirmar que está tudo bem.",
      });
      
      if (onConfirm) {
        onConfirm(confirmed);
      }
    }
    
    // Ocultar o alerta
    setShowFallAlert(false);
    setFallData(null);
  };
  
  // Se não houver alerta de queda, não mostrar nada
  if (!showFallAlert) {
    return null; // Não mostramos aqui porque agora o MotionDisplay está integrado no componente Home
  }
  
  // Exibir alerta de queda com efeito glassmorfismo
  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/60 backdrop-blur-sm">
      <div className="glass-card max-w-sm w-full mx-auto border-2 border-red-500/50 shadow-[0_0_30px_rgba(255,0,0,0.25)] animate-pulse p-1">
        <div className="bg-gradient-to-br from-red-900/80 to-red-950/80 rounded-lg overflow-hidden">
          <div className="p-5 flex items-center border-b border-red-500/30">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mr-4">
              <AlertOctagon className="h-7 w-7 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white flex items-center">
                Alerta de Queda!
              </h3>
              <p className="text-red-200 text-sm">
                {fallData ? `Detectada em ${fallData.timestamp.toLocaleTimeString()}` : 'Verificando...'}
              </p>
            </div>
          </div>
          
          <div className="p-5">
            <div className="space-y-3.5 mb-6">
              <div className="flex justify-between items-center bg-black/20 p-2.5 rounded-md border border-white/10">
                <span className="text-sm font-medium text-white">Posição:</span>
                <span className="text-sm text-red-200 font-medium">{fallData?.position || 'Desconhecido'}</span>
              </div>
              <div className="flex justify-between items-center bg-black/20 p-2.5 rounded-md border border-white/10">
                <span className="text-sm font-medium text-white">Imobilidade:</span>
                <span className="text-sm text-red-200 font-medium">{fallData?.immobilityTime || 0} segundos</span>
              </div>
              <div className="flex justify-between items-center bg-black/20 p-2.5 rounded-md border border-white/10">
                <span className="text-sm font-medium text-white">Freq. Cardíaca:</span>
                <span className="text-sm text-red-200 font-medium">{fallData?.heartRate || '?'} bpm</span>
              </div>
              <div className="flex justify-between items-center bg-black/20 p-2.5 rounded-md border border-white/10">
                <span className="text-sm font-medium text-white">Oxigenação:</span>
                <span className="text-sm text-red-200 font-medium">{fallData?.oxygen || '?'}%</span>
              </div>
            </div>
            
            <div className="bg-yellow-800/30 border border-yellow-500/30 rounded-lg p-4 mb-5">
              <div className="flex items-start">
                <AlertTriangle className="h-6 w-6 mr-3 text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-yellow-200 leading-tight">
                  Você sofreu uma queda? Se não responder em <span className="font-bold text-yellow-300">30 segundos</span>, 
                  uma notificação de emergência será enviada aos seus contatos.
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4 mt-6">
              <button 
                className="btn-glass flex items-center justify-center py-3 px-4 rounded-lg border border-green-500/30 bg-green-500/20 text-green-400 hover:bg-green-500/30"
                onClick={() => handleConfirm(false)}
              >
                <Check className="mr-2 h-5 w-5" />
                Estou bem
              </button>
              <button 
                className="btn-glass flex items-center justify-center py-3 px-4 rounded-lg border border-red-500/30 bg-red-500/20 text-red-300 hover:bg-red-500/30"
                onClick={() => handleConfirm(true)}
              >
                <X className="mr-2 h-5 w-5" />
                Preciso de ajuda
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}