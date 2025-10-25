import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { DEFAULT_SETTINGS } from '@/lib/constants';
import { useAuth } from '@/context/AuthContext';
import { useLocation } from 'wouter';
import { LogOut } from 'lucide-react';

const Settings: React.FC = () => {
  const [settings, setSettings] = React.useState(DEFAULT_SETTINGS);
  const { logout, user } = useAuth();
  const [, setLocation] = useLocation();
  
  const handleChange = (path: string, value: number) => {
    const newSettings = { ...settings };
    const parts = path.split('.');
    if (parts.length === 2) {
      (newSettings as any)[parts[0]][parts[1]] = value;
    }
    setSettings(newSettings);
  };
  
  return (
    <main className="flex-1 p-4 overflow-auto pb-20">
      <h1 className="text-xl font-bold mb-4">Configurações</h1>
      
      {/* User Profile */}
      <Card className="mb-4">
        <CardHeader className="py-3">
          <CardTitle className="text-base">Perfil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 rounded-full bg-primary text-secondary flex items-center justify-center mr-4 text-xl font-bold">
                {user?.name?.charAt(0).toUpperCase() || user?.username.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <div className="font-medium">{user?.name || user?.username || 'Usuário'}</div>
                <div className="text-sm text-gray-500">{user?.email || 'Sem email'}</div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout();
                setLocation('/login');
              }}
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
          <Separator />
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Nome</Label>
              <Input id="name" defaultValue="Usuário Demo" />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" defaultValue="usuario@demo.com" />
            </div>
            <div>
              <Label htmlFor="birthdate">Data de Nascimento</Label>
              <Input id="birthdate" type="date" defaultValue="1990-01-01" />
            </div>
            <div>
              <Label htmlFor="gender">Gênero</Label>
              <select id="gender" className="w-full rounded-md border border-input bg-background px-3 py-2">
                <option value="male">Masculino</option>
                <option value="female">Feminino</option>
                <option value="other">Outro</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Health Parameters Settings */}
      <Card className="mb-4">
        <CardHeader className="py-3">
          <CardTitle className="text-base">Parâmetros de Saúde</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="font-medium">Glicose (mg/dL)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="glucose-low">Mínimo</Label>
                <Input 
                  id="glucose-low" 
                  type="number" 
                  value={settings.glucose.low}
                  onChange={(e) => handleChange('glucose.low', parseInt(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="glucose-high">Máximo</Label>
                <Input 
                  id="glucose-high" 
                  type="number" 
                  value={settings.glucose.high}
                  onChange={(e) => handleChange('glucose.high', parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
          <Separator />
          
          <div className="space-y-2">
            <Label className="font-medium">Frequência Cardíaca (bpm)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="heartrate-low">Mínimo</Label>
                <Input 
                  id="heartrate-low" 
                  type="number" 
                  value={settings.heartRate.low}
                  onChange={(e) => handleChange('heartRate.low', parseInt(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="heartrate-high">Máximo</Label>
                <Input 
                  id="heartrate-high" 
                  type="number" 
                  value={settings.heartRate.high}
                  onChange={(e) => handleChange('heartRate.high', parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
          <Separator />
          
          <div className="space-y-2">
            <Label className="font-medium">SpO₂ (%)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="oxygen-low">Mínimo</Label>
                <Input 
                  id="oxygen-low" 
                  type="number" 
                  value={settings.oxygen.low}
                  onChange={(e) => handleChange('oxygen.low', parseInt(e.target.value))}
                />
              </div>
            </div>
          </div>
          <Separator />
          
          <div className="space-y-2">
            <Label className="font-medium">Temperatura (°C)</Label>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="temp-low">Mínimo</Label>
                <Input 
                  id="temp-low" 
                  type="number" 
                  value={settings.temperature.low}
                  onChange={(e) => handleChange('temperature.low', parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label htmlFor="temp-high">Máximo</Label>
                <Input 
                  id="temp-high" 
                  type="number" 
                  value={settings.temperature.high}
                  onChange={(e) => handleChange('temperature.high', parseFloat(e.target.value))}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* App Settings */}
      <Card className="mb-4">
        <CardHeader className="py-3">
          <CardTitle className="text-base">Configurações do Aplicativo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <Label htmlFor="language">Idioma</Label>
            <select id="language" className="w-40 rounded-md border border-input bg-background px-3 py-2">
              <option value="pt-BR">Português (BR)</option>
              <option value="en-US">English (US)</option>
              <option value="es">Español</option>
            </select>
          </div>
          <Separator />
          
          <div className="flex justify-between items-center">
            <Label htmlFor="units">Unidades</Label>
            <select id="units" className="w-40 rounded-md border border-input bg-background px-3 py-2">
              <option value="mgdl">mg/dL</option>
              <option value="mmol">mmol/L</option>
            </select>
          </div>
          <Separator />
          
          <div className="flex justify-between items-center">
            <div>
              <Label>Modo Alto Contraste</Label>
              <div className="text-sm text-gray-500">Melhor visualização em luz forte</div>
            </div>
            <input type="checkbox" className="w-4 h-4" />
          </div>
          <Separator />
          
          <div className="flex justify-between items-center">
            <div>
              <Label>Mostrar Tutorial</Label>
              <div className="text-sm text-gray-500">Mostrar tela de ajuda para novos usuários</div>
            </div>
            <input type="checkbox" className="w-4 h-4" defaultChecked />
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-center mb-6">
        <Button className="bg-primary text-secondary hover:bg-yellow-500">
          Salvar Configurações
        </Button>
      </div>
    </main>
  );
};

export default Settings;
