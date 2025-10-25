import { Switch, Route, useLocation, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { useEffect, useState } from "react";
import Home from "@/pages/Home";
import Diary from "@/pages/Diary";
import Alarms from "@/pages/Alarms";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Login from "@/pages/Login";
import NotFound from "@/pages/not-found";
import { default as BottomNavigation } from "@/components/BottomNavigation";
import { default as Header } from "@/components/Header";
import { default as FirstTimeTutorial } from "@/components/FirstTimeTutorial";
import { DataProvider } from "./context/DataContext";
import { AuthProvider, useAuth } from "./context/AuthContext";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function Router() {
  const [currentRoute, setCurrentRoute] = useState("/");
  const { isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    setCurrentRoute(location);
  }, [location]);
  
  useEffect(() => {
    if (!isAuthenticated && location !== "/login") {
      setLocation("/login");
    } else if (isAuthenticated && location === "/login") {
      setLocation("/");
    }
  }, [isAuthenticated, location, setLocation]);

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen flex flex-col relative">
      {isAuthenticated && <Header />}
      
      <Switch>
        <Route path="/login" component={Login} />
        <Route path="/">
          {() => <ProtectedRoute component={Home} />}
        </Route>
        <Route path="/diary">
          {() => <ProtectedRoute component={Diary} />}
        </Route>
        <Route path="/alarms">
          {() => <ProtectedRoute component={Alarms} />}
        </Route>
        <Route path="/reports">
          {() => <ProtectedRoute component={Reports} />}
        </Route>
        <Route path="/settings">
          {() => <ProtectedRoute component={Settings} />}
        </Route>
        <Route component={NotFound} />
      </Switch>
      
      {isAuthenticated && <BottomNavigation currentRoute={currentRoute} setCurrentRoute={setCurrentRoute} />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <DataProvider>
          <Router />
          <Toaster />
          <FirstTimeTutorial />
        </DataProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
