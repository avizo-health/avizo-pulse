import React, { useState, useEffect } from 'react';
import { useData } from '@/context/DataContext';

const FirstTimeTutorial: React.FC = () => {
  const [showTutorial, setShowTutorial] = useState<boolean>(false);
  const context = useContext();
  
  useEffect(() => {
    const hasVisitedBefore = localStorage.getItem('hasVisitedBefore');
    if (!hasVisitedBefore) {
      setShowTutorial(true);
      localStorage.setItem('hasVisitedBefore', 'true');
    }
  }, []);
  
  const dismissTutorial = () => {
    setShowTutorial(false);
    if (context) {
      context.dismissTutorial();
    }
  };
  
  if (!showTutorial) return null;
  
  return (
    <div className="tutorial-modal fixed inset-0 z-50 flex items-center justify-center px-4 bg-black bg-opacity-70">
      <div className="bg-white rounded-xl max-w-sm w-full p-5 relative">
        <button 
          className="absolute top-3 right-3"
          onClick={dismissTutorial}
        >
          <span className="material-icons">close</span>
        </button>
        <div className="text-center mb-4">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="material-icons text-3xl">favorite</span>
          </div>
          <h2 className="text-xl font-bold text-black mb-2">Bem-vindo ao avizo Pulse!</h2>
          <p className="text-black font-medium">Seu aplicativo de monitoramento de saúde em tempo real.</p>
        </div>
        <div className="space-y-4 mb-4">
          <div className="flex items-start">
            <span className="material-icons text-primary mr-2 mt-0.5">check_circle</span>
            <p className="text-sm text-black font-medium"><span className="font-bold">Monitore</span> sua glicose, frequência cardíaca, oxigenação e mais em um só lugar.</p>
          </div>
          <div className="flex items-start">
            <span className="material-icons text-primary mr-2 mt-0.5">check_circle</span>
            <p className="text-sm text-black font-medium"><span className="font-bold">Receba</span> alertas personalizados quando seus valores saírem do intervalo ideal.</p>
          </div>
          <div className="flex items-start">
            <span className="material-icons text-primary mr-2 mt-0.5">check_circle</span>
            <p className="text-sm text-black font-medium"><span className="font-bold">Visualize</span> relatórios detalhados para entender melhor sua saúde.</p>
          </div>
        </div>
        <button 
          className="w-full bg-primary hover:bg-yellow-500 text-black font-medium py-3 px-4 rounded-lg flex items-center justify-center"
          onClick={dismissTutorial}
        >
          Começar a usar
        </button>
      </div>
    </div>
  );
};

// Helper function to safely access context
function useContext() {
  try {
    return useData();
  } catch (error) {
    return null;
  }
}

export default FirstTimeTutorial;
