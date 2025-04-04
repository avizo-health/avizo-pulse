import React, { useState } from 'react';
import { default as ConnectionStatus } from '@/components/ConnectionStatus';
import { default as PrimaryParameter } from '@/components/PrimaryParameter';
import { default as ParameterCard } from '@/components/ParameterCard';
import { default as DailySummary } from '@/components/DailySummary';
import { FallDetection } from '@/components/FallDetection';
import { MotionDisplay } from '@/components/MotionDisplay';
import { AlertList } from '@/components/AlertNotification';
import { useData } from '@/context/DataContext';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Home: React.FC = () => {
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventType, setEventType] = useState('');
  const [eventValue, setEventValue] = useState('');
  const [eventNotes, setEventNotes] = useState('');
  
  // Safely accessing context with fallbacks
  let healthParameters: Record<string, any> = {};
  let primaryParameter = null;
  let setPrimaryParameterId = (id: string) => console.log('Context not ready, setPrimaryParameterId:', id);
  let scanForData = async () => console.log('Context not ready, scanForData');
  let registerEvent = async (type: string, value?: string, notes?: string) => {
    console.log('Context not ready, registerEvent:', type, value, notes);
  };
  let triageAlerts: any[] = [];
  let dismissTriageAlert = (index: number) => console.log('Context not ready, dismissTriageAlert:', index);
  
  try {
    const context = useData();
    healthParameters = context.healthParameters;
    primaryParameter = context.primaryParameter;
    setPrimaryParameterId = context.setPrimaryParameterId;
    scanForData = context.scanForData;
    registerEvent = context.registerEvent;
    triageAlerts = context.triageAlerts;
    dismissTriageAlert = context.dismissTriageAlert;
  } catch (error) {
    console.log('Data context not yet available in Home component');
  }
  
  // Filter out the primary parameter to not show it twice
  const secondaryParameters = Object.values(healthParameters).filter(
    param => primaryParameter && param.id !== primaryParameter.id
  );
  
  const handleParameterClick = (parameterId: string) => {
    setPrimaryParameterId(parameterId);
  };
  
  const handleScan = async () => {
    await scanForData();
  };
  
  const handleRegisterEvent = async () => {
    if (!eventType) return;
    
    await registerEvent(eventType, eventValue, eventNotes);
    setShowEventModal(false);
    
    // Reset form
    setEventType('');
    setEventValue('');
    setEventNotes('');
  };
  
  return (
    <main className="flex-1 p-4 overflow-auto pb-20 relative">
      <div className="max-w-md mx-auto">
        <ConnectionStatus />
        
        {/* Mostrar alertas de triagem, se houver */}
        {triageAlerts.length > 0 && (
          <div className="mb-4 mt-2">
            <AlertList 
              alerts={triageAlerts} 
              onDismiss={dismissTriageAlert}
              maxAlerts={3}
            />
          </div>
        )}
        
        {/* Primary Parameter Display */}
        <div className="mt-2 mb-4">
          {primaryParameter && <PrimaryParameter parameter={primaryParameter} />}
        </div>
        
        {/* Secondary Parameters Grid */}
        <div className="glass-card p-5 mb-6 backdrop-blur-md">
          <div className="text-center w-full mb-3">
            <h2 className="font-bold text-lg text-white inline-flex items-center justify-center">
              <span className="material-icons text-yellow-300 mr-2">monitor_heart</span>
              <span>Outros Parâmetros</span>
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {secondaryParameters.map(param => (
              <ParameterCard 
                key={param.id} 
                parameter={param}
                onClick={() => handleParameterClick(param.id)}
              />
            ))}
          </div>
        </div>
        
        {/* Fall Detection Alert Box (will only appear when fall is detected) */}
        <FallDetection onConfirm={(confirmed) => {
          console.log(confirmed ? 'Usuário confirmou queda - enviando alerta' : 'Falso alarme confirmado pelo usuário');
        }} />
        
        {/* Motion and Position Monitoring */}
        <div className="glass-card p-5 mb-6 backdrop-blur-md">
          <div className="text-center w-full mb-3">
            <h2 className="font-bold text-lg text-white inline-flex items-center justify-center">
              <span className="material-icons text-yellow-300 mr-2">direction_walk</span>
              <span>Monitoramento de Movimento</span>
            </h2>
          </div>
          <MotionDisplay />
        </div>
        
        {/* Daily Summary */}
        <div className="glass-card p-5 mb-6 backdrop-blur-md">
          <div className="text-center w-full mb-3">
            <h2 className="font-bold text-lg text-white inline-flex items-center justify-center">
              <span className="material-icons text-yellow-300 mr-2">summarize</span>
              <span>Resumo Diário</span>
            </h2>
          </div>
          <DailySummary />
        </div>
        
        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <button 
            className="btn-glass-primary flex items-center justify-center rounded-xl py-3.5 px-4 shadow-lg"
            onClick={handleScan}
          >
            <span className="material-icons mr-2">sync</span>
            Escanear Agora
          </button>
          <button 
            className="btn-glass flex items-center justify-center rounded-xl py-3.5 px-4 shadow-lg"
            onClick={() => setShowEventModal(true)}
          >
            <span className="material-icons mr-2">add_circle</span>
            Registrar Evento
          </button>
        </div>
      </div>
      
      {/* Event Registration Modal */}
      <Dialog open={showEventModal} onOpenChange={setShowEventModal}>
        <DialogContent className="glass-card border-2 border-yellow-400/20 backdrop-blur-xl bg-opacity-90 bg-[#001A3A] text-white shadow-xl">
          <DialogTitle className="text-xl font-bold text-yellow-300">Registrar Evento</DialogTitle>
          <DialogDescription className="text-white/70">
            Informe os detalhes do evento que deseja registrar.
          </DialogDescription>
          
          <div className="space-y-4 py-3">
            <div>
              <Label htmlFor="event-type" className="text-white font-medium">Tipo de Evento</Label>
              <select 
                id="event-type"
                className="w-full mt-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-white backdrop-blur-sm focus:border-yellow-400/50 focus:ring-0 focus:outline-none transition-colors"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              >
                <option value="" className="bg-[#001A3A] text-white">Selecione um tipo</option>
                <option value="refeicao" className="bg-[#001A3A] text-white">Refeição</option>
                <option value="insulina" className="bg-[#001A3A] text-white">Insulina</option>
                <option value="exercicio" className="bg-[#001A3A] text-white">Exercício</option>
                <option value="medicacao" className="bg-[#001A3A] text-white">Medicação</option>
                <option value="outro" className="bg-[#001A3A] text-white">Outro</option>
              </select>
            </div>
            
            <div>
              <Label htmlFor="event-value" className="text-white font-medium">Valor (opcional)</Label>
              <Input 
                id="event-value"
                placeholder="Ex: 15g de carboidratos"
                value={eventValue}
                onChange={(e) => setEventValue(e.target.value)}
                className="mt-1.5 bg-white/5 border-white/10 text-white placeholder-white/40 focus:border-yellow-400/50 focus:ring-0 focus:outline-none"
              />
            </div>
            
            <div>
              <Label htmlFor="event-notes" className="text-white font-medium">Observações (opcional)</Label>
              <Textarea 
                id="event-notes"
                placeholder="Observações adicionais sobre o evento"
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                className="mt-1.5 bg-white/5 border-white/10 text-white placeholder-white/40 focus:border-yellow-400/50 focus:ring-0 focus:outline-none resize-none h-24"
              />
            </div>
          </div>
          
          <DialogFooter className="mt-2">
            <DialogClose asChild>
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 hover:text-white">
                Cancelar
              </Button>
            </DialogClose>
            <Button 
              onClick={handleRegisterEvent} 
              disabled={!eventType}
              className="bg-yellow-400/20 text-yellow-300 hover:bg-yellow-400/30 border border-yellow-400/30"
            >
              Registrar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default Home;
