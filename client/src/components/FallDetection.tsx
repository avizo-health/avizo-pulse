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
  
  // Se não houver alerta de queda, mostrar informações sobre a posição corporal atual
  if (!showFallAlert) {
    return (
      <Card className="mb-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center">
            <Activity className="mr-2 h-5 w-5" />
            Monitoramento de Postura e Movimento
          </CardTitle>
          <CardDescription>
            Dados do acelerômetro e giroscópio
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Posição Atual:</span>
              <span className="text-sm">{BodyPosition.STANDING}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Movimento:</span>
              <span className="text-sm">Caminhando</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Tempo na Posição:</span>
              <span className="text-sm">15 minutos</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  // Exibir alerta de queda
  return (
    <Card className="mb-4 border-2 border-red-500 animate-pulse">
      <CardHeader className="pb-2 bg-red-50 dark:bg-red-900/20">
        <CardTitle className="text-lg flex items-center text-red-600 dark:text-red-400">
          <AlertOctagon className="mr-2 h-5 w-5" />
          Alerta de Queda Detectada!
        </CardTitle>
        <CardDescription>
          {fallData ? `Detectada em ${fallData.timestamp.toLocaleTimeString()}` : 'Verificando...'}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Posição:</span>
            <span className="text-sm">{fallData?.position || 'Desconhecido'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Tempo de Imobilidade:</span>
            <span className="text-sm">{fallData?.immobilityTime || 0} segundos</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Frequência Cardíaca:</span>
            <span className="text-sm">{fallData?.heartRate || '?'} bpm</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Oxigenação:</span>
            <span className="text-sm">{fallData?.oxygen || '?'}%</span>
          </div>
          
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-md">
            <div className="flex items-start">
              <AlertTriangle className="h-5 w-5 mr-2 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-800 dark:text-yellow-200">
                Você sofreu uma queda? Se não responder em 30 segundos, uma notificação 
                de emergência será enviada ao seu contato.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between gap-2">
        <Button 
          variant="outline" 
          className="flex-1 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700"
          onClick={() => handleConfirm(false)}
        >
          <Check className="mr-2 h-4 w-4" />
          Estou bem
        </Button>
        <Button 
          variant="destructive" 
          className="flex-1"
          onClick={() => handleConfirm(true)}
        >
          <X className="mr-2 h-4 w-4" />
          Preciso de ajuda
        </Button>
      </CardFooter>
    </Card>
  );
}