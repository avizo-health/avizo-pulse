import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
 } from 'recharts';

const Reports: React.FC = () => {
  const [period, setPeriod] = useState('7d');
  
  // Sample data for reports
  const glucoseData = [
    { day: 'Dom', avg: 118, min: 80, max: 165 },
    { day: 'Seg', avg: 132, min: 75, max: 190 },
    { day: 'Ter', avg: 127, min: 85, max: 175 },
    { day: 'Qua', avg: 124, min: 90, max: 160 },
    { day: 'Qui', avg: 135, min: 95, max: 180 },
    { day: 'Sex', avg: 122, min: 82, max: 170 },
    { day: 'Sáb', avg: 128, min: 88, max: 175 }
  ];
  
  const timeInRangeData = [
    { name: 'No alvo', value: 87, color: '#38A169' },
    { name: 'Baixo', value: 7, color: '#E53E3E' },
    { name: 'Alto', value: 6, color: '#FFA500' }
  ];
  
  const dailyPatternData = Array(24).fill(0).map((_, i) => ({
    hour: i,
    value: 120 + Math.sin((i / 24) * Math.PI * 2) * 35 + (Math.random() * 20 - 10)
  }));
  
  return (
    <main className="flex-1 p-4 overflow-auto pb-20">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Relatórios</h1>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1d">1 dia</SelectItem>
            <SelectItem value="7d">7 dias</SelectItem>
            <SelectItem value="14d">14 dias</SelectItem>
            <SelectItem value="30d">30 dias</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <Tabs defaultValue="overview">
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="patterns">Padrões</TabsTrigger>
          <TabsTrigger value="trends">Tendências</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          {/* Time in Range */}
          <Card className="mb-4">
            <CardHeader className="py-3">
              <CardTitle className="text-base">Tempo no Intervalo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={timeInRangeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {timeInRangeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => [`${value}%`, 'Tempo']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-around text-sm mt-2">
                <div className="text-center">
                  <div className="text-2xl font-bold text-success">87%</div>
                  <div className="text-xs text-gray-500">No alvo</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-critical">7%</div>
                  <div className="text-xs text-gray-500">Baixo</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-alert">6%</div>
                  <div className="text-xs text-gray-500">Alto</div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Average Glucose */}
          <Card className="mb-4">
            <CardHeader className="py-3">
              <CardTitle className="text-base">Média de Glicose por Dia</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={glucoseData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="day" 
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      domain={[60, 200]}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(value) => [`${value} mg/dL`, 'Glicose']}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="min" 
                      stroke="#E2E8F0" 
                      strokeWidth={1} 
                      dot={false}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="max" 
                      stroke="#E2E8F0" 
                      strokeWidth={1} 
                      dot={false}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="avg" 
                      stroke="#FFD600" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="patterns">
          {/* Daily Pattern */}
          <Card className="mb-4">
            <CardHeader className="py-3">
              <CardTitle className="text-base">Padrão Diário de Glicose</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyPatternData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="hour" 
                      tick={{ fontSize: 12 }}
                      tickFormatter={(hour) => `${hour}h`}
                    />
                    <YAxis 
                      domain={[60, 200]}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      formatter={(value) => [`${Math.round(value)} mg/dL`, 'Glicose']}
                      labelFormatter={(hour) => `${hour}:00`}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#FFD600" 
                      fill="#FFF0A0"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="text-sm text-gray-500 mt-2 text-center">
                Baseado na média dos últimos {period === '1d' ? '1 dia' : period === '7d' ? '7 dias' : period === '14d' ? '14 dias' : '30 dias'}
              </div>
            </CardContent>
          </Card>
          
          {/* Meal Impact */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-base">Impacto das Refeições</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500">Registre refeições no diário para ver o impacto na sua glicose.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="trends">
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-base">Tendências de Longo Prazo</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <p className="text-gray-500">Continue usando o avizo Pulse para ver tendências de longo prazo.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </main>
  );
};

export default Reports;
