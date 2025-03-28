import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';

const Alarms: React.FC = () => {
  // Sample alerts (would be dynamic in a real app)
  const recentAlerts = [
    { id: 1, parameter: 'Glicose', value: 210, status: 'high', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), isRead: false },
    { id: 2, parameter: 'Freq. Cardíaca', value: 110, status: 'high', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000), isRead: true },
    { id: 3, parameter: 'Glicose', value: 65, status: 'low', timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), isRead: true }
  ];
  
  return (
    <main className="flex-1 p-4 overflow-auto pb-20">
      <h1 className="text-xl font-bold mb-4">Alarmes e Notificações</h1>
      
      {/* Alarm Settings */}
      <Card className="mb-6">
        <CardHeader className="py-3">
          <CardTitle className="text-base">Configurações de Alarme</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="glucose-alarm">Glicose</Label>
              <div className="text-sm text-gray-500">Notificar quando fora do intervalo</div>
            </div>
            <Switch id="glucose-alarm" defaultChecked />
          </div>
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="heartrate-alarm">Frequência Cardíaca</Label>
              <div className="text-sm text-gray-500">Notificar quando fora do intervalo</div>
            </div>
            <Switch id="heartrate-alarm" defaultChecked />
          </div>
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="oxygen-alarm">SpO₂</Label>
              <div className="text-sm text-gray-500">Notificar quando abaixo do limiar</div>
            </div>
            <Switch id="oxygen-alarm" defaultChecked />
          </div>
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="temp-alarm">Temperatura</Label>
              <div className="text-sm text-gray-500">Notificar quando fora do intervalo</div>
            </div>
            <Switch id="temp-alarm" defaultChecked />
          </div>
          <Separator />
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="bp-alarm">Pressão Arterial</Label>
              <div className="text-sm text-gray-500">Notificar quando fora do intervalo</div>
            </div>
            <Switch id="bp-alarm" defaultChecked />
          </div>
        </CardContent>
      </Card>
      
      {/* Recent Alerts */}
      <h2 className="font-semibold mb-2">Alertas Recentes</h2>
      <Card>
        <CardContent className="py-4">
          {recentAlerts.length > 0 ? (
            <div className="space-y-3">
              {recentAlerts.map(alert => (
                <div key={alert.id} className="flex items-start p-2 rounded-lg bg-gray-50">
                  <span className={`material-icons ${alert.status === 'high' ? 'text-alert' : 'text-critical'} mr-3`}>
                    {alert.status === 'high' ? 'arrow_upward' : 'arrow_downward'}
                  </span>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <div>
                        <span className="font-medium">{alert.parameter} {alert.status === 'high' ? 'alto' : 'baixo'}: </span>
                        <span>{alert.value} {alert.parameter === 'Glicose' ? 'mg/dL' : alert.parameter === 'Freq. Cardíaca' ? 'bpm' : ''}</span>
                      </div>
                      {!alert.isRead && <Badge className="bg-primary text-secondary">Novo</Badge>}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      {new Intl.DateTimeFormat('pt-BR', {
                        dateStyle: 'short',
                        timeStyle: 'short'
                      }).format(alert.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-6">
              Nenhum alerta recente.
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
};

export default Alarms;
