import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Activity } from "lucide-react";

const loginSchema = insertUserSchema.pick({ username: true, password: true });
const registerSchema = insertUserSchema;

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  
  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: ""
    }
  });
  
  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      name: "",
      email: ""
    }
  });

  const currentForm = isLogin ? loginForm : registerForm;

  const handleSubmit = async (data: LoginFormData | RegisterFormData) => {
    setIsLoading(true);

    try {
      const endpoint = isLogin ? "/api/login" : "/api/register";

      const result = await fetch(endpoint, {
        method: "POST",
        body: JSON.stringify(data),
        headers: { "Content-Type": "application/json" }
      });

      if (result.ok) {
        const response = await result.json();
        login(response.user);
        
        toast({
          title: isLogin ? "Login realizado!" : "Cadastro realizado!",
          description: response.message,
        });

        setLocation("/");
      } else {
        const error = await result.json();
        toast({
          title: "Erro",
          description: error.message,
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Erro",
        description: "Ocorreu um erro. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900 p-4">
      <div className="w-full max-w-md">
        <div className="glass-card p-8 backdrop-blur-lg">
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mb-4">
              <Activity className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              avizo Pulse
            </h1>
            <p className="text-gray-600 dark:text-gray-300 text-center">
              Monitoramento de Saúde em Tempo Real
            </p>
          </div>

          <div className="flex gap-2 mb-6">
            <Button
              type="button"
              onClick={() => {
                setIsLogin(true);
                registerForm.reset();
              }}
              variant={isLogin ? "default" : "outline"}
              className="flex-1"
              data-testid="button-toggle-login"
            >
              Entrar
            </Button>
            <Button
              type="button"
              onClick={() => {
                setIsLogin(false);
                loginForm.reset();
              }}
              variant={!isLogin ? "default" : "outline"}
              className="flex-1"
              data-testid="button-toggle-register"
            >
              Cadastrar
            </Button>
          </div>

          <Form {...currentForm}>
            <form onSubmit={currentForm.handleSubmit(handleSubmit)} className="space-y-4">
              {!isLogin && (
                <>
                  <FormField
                    control={registerForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 dark:text-gray-200">
                          Nome completo
                        </FormLabel>
                        <FormControl>
                          <Input {...field} value={field.value ?? ""} data-testid="input-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={registerForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-gray-700 dark:text-gray-200">
                          Email
                        </FormLabel>
                        <FormControl>
                          <Input type="email" {...field} value={field.value ?? ""} data-testid="input-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              <FormField
                control={currentForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 dark:text-gray-200">
                      Usuário
                    </FormLabel>
                    <FormControl>
                      <Input {...field} data-testid="input-username" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={currentForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-gray-700 dark:text-gray-200">
                      Senha
                    </FormLabel>
                    <FormControl>
                      <Input type="password" {...field} data-testid="input-password" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
                data-testid="button-submit"
              >
                {isLoading ? "Carregando..." : isLogin ? "Entrar" : "Cadastrar"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
          Sistema de Monitoramento de Saúde
        </p>
      </div>
    </div>
  );
}
