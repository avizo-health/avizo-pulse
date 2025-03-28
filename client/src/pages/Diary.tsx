import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

const Diary: React.FC = () => {
  // Sample diary entries (would be dynamic in a real app)
  const entries = [
    {
      id: 1,
      date: new Date(),
      events: [
        { time: '08:30', type: 'Refeição', value: 'Café da manhã', notes: '30g de carboidratos' },
        { time: '08:45', type: 'Insulina', value: '5U', notes: 'Insulina rápida' },
        { time: '13:00', type: 'Refeição', value: 'Almoço', notes: '45g de carboidratos' },
        { time: '13:15', type: 'Insulina', value: '8U', notes: 'Insulina rápida' },
        { time: '16:00', type: 'Exercício', value: 'Caminhada', notes: '30 minutos' }
      ]
    }
  ];

  return (
    <main className="flex-1 p-4 overflow-auto pb-20">
      <h1 className="text-xl font-bold mb-4">Diário de Eventos</h1>
      
      {entries.map(entry => (
        <Card key={entry.id} className="mb-4">
          <CardHeader className="py-3">
            <CardTitle className="text-base">
              {new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' }).format(entry.date)}
            </CardTitle>
          </CardHeader>
          <CardContent className="py-2">
            {entry.events.map((event, index) => (
              <React.Fragment key={index}>
                <div className="flex py-2">
                  <div className="w-16 text-sm text-gray-500">{event.time}</div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div className="font-medium">{event.type}</div>
                      <div className="text-sm">{event.value}</div>
                    </div>
                    {event.notes && (
                      <div className="text-sm text-gray-500 mt-1">{event.notes}</div>
                    )}
                  </div>
                </div>
                {index < entry.events.length - 1 && <Separator className="my-1" />}
              </React.Fragment>
            ))}
          </CardContent>
        </Card>
      ))}
      
      <div className="text-center text-gray-500 p-4">
        Toque no botão "Registrar Evento" na tela inicial para adicionar novos eventos ao diário.
      </div>
    </main>
  );
};

export default Diary;
