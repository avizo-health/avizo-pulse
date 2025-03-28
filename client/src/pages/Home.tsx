import React, { useState } from 'react';
import ConnectionStatus from '@/components/ConnectionStatus';
import PrimaryParameter from '@/components/PrimaryParameter';
import ParameterCard from '@/components/ParameterCard';
import DailySummary from '@/components/DailySummary';
import { FallDetection } from '@/components/FallDetection';
import { MotionDisplay } from '@/components/MotionDisplay';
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
  
  try {
    const context = useData();
    healthParameters = context.healthParameters;
    primaryParameter = context.primaryParameter;
    setPrimaryParameterId = context.setPrimaryParameterId;
    scanForData = context.scanForData;
    registerEvent = context.registerEvent;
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
    <main className="flex-1 p-4 overflow-auto pb-20">
      <ConnectionStatus />
      
      {/* Primary Parameter Display */}
      {primaryParameter && <PrimaryParameter parameter={primaryParameter} />}
      
      {/* Secondary Parameters Grid */}
      <h2 className="font-semibold mb-2">Outros Parâmetros</h2>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {secondaryParameters.map(param => (
          <ParameterCard 
            key={param.id} 
            parameter={param}
            onClick={() => handleParameterClick(param.id)}
          />
        ))}
      </div>
      
      {/* Fall Detection Alert Box (will only appear when fall is detected) */}
      <FallDetection onConfirm={(confirmed) => {
        console.log(confirmed ? 'Usuário confirmou queda - enviando alerta' : 'Falso alarme confirmado pelo usuário');
      }} />
      
      {/* Motion and Position Monitoring */}
      <h2 className="font-semibold mt-4 mb-2">Monitoramento de Movimento</h2>
      <MotionDisplay />
      
      {/* Daily Summary */}
      <h2 className="font-semibold mt-4 mb-2">Resumo Diário</h2>
      <DailySummary />
      
      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <button 
          className="bg-primary hover:bg-yellow-500 text-secondary font-medium py-3 px-4 rounded-lg flex items-center justify-center transition-colors"
          onClick={handleScan}
        >
          <span className="material-icons mr-2">sync</span>
          Escanear Agora
        </button>
        <button 
          className="bg-secondary hover:bg-gray-800 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center transition-colors"
          onClick={() => setShowEventModal(true)}
        >
          <span className="material-icons mr-2">add_circle</span>
          Registrar Evento
        </button>
      </div>
      
      {/* Event Registration Modal */}
      <Dialog open={showEventModal} onOpenChange={setShowEventModal}>
        <DialogContent>
          <DialogTitle>Registrar Evento</DialogTitle>
          <DialogDescription>
            Informe os detalhes do evento que deseja registrar.
          </DialogDescription>
          
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="event-type">Tipo de Evento</Label>
              <select 
                id="event-type"
                className="w-full rounded-md border border-input bg-background px-3 py-2"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              >
                <option value="">Selecione um tipo</option>
                <option value="refeicao">Refeição</option>
                <option value="insulina">Insulina</option>
                <option value="exercicio">Exercício</option>
                <option value="medicacao">Medicação</option>
                <option value="outro">Outro</option>
              </select>
            </div>
            
            <div>
              <Label htmlFor="event-value">Valor (opcional)</Label>
              <Input 
                id="event-value"
                placeholder="Ex: 15g de carboidratos"
                value={eventValue}
                onChange={(e) => setEventValue(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="event-notes">Observações (opcional)</Label>
              <Textarea 
                id="event-notes"
                placeholder="Observações adicionais sobre o evento"
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
              />
            </div>
          </div>
          
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button onClick={handleRegisterEvent} disabled={!eventType}>Registrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default Home;
