import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useEffect, useState } from "react";
import Home from "@/pages/Home";
import Diary from "@/pages/Diary";
import Alarms from "@/pages/Alarms";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/not-found";
import { default as BottomNavigation } from "@/components/BottomNavigation";
import { default as Header } from "@/components/Header";
// Não precisamos importar AlertNotification aqui, ele é usado dentro dos componentes
import { default as FirstTimeTutorial } from "@/components/FirstTimeTutorial";
import { DataProvider } from "./context/DataContext";

function Router() {
  const [currentRoute, setCurrentRoute] = useState("/");
  
  return (
    <div className="max-w-md mx-auto bg-background min-h-screen flex flex-col relative">
      <Header />
      
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/diary" component={Diary} />
        <Route path="/alarms" component={Alarms} />
        <Route path="/reports" component={Reports} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
      
      <BottomNavigation currentRoute={currentRoute} setCurrentRoute={setCurrentRoute} />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DataProvider>
        <Router />
        <Toaster />
        <FirstTimeTutorial />
      </DataProvider>
    </QueryClientProvider>
  );
}

export default App;
