import React from 'react';
import { Link, useLocation } from 'wouter';
import { NAVIGATION_ITEMS } from '@/lib/constants';

interface BottomNavigationProps {
  currentRoute: string;
  setCurrentRoute: (route: string) => void;
}

const BottomNavigation: React.FC<BottomNavigationProps> = ({ currentRoute, setCurrentRoute }) => {
  const [location, navigate] = useLocation();

  const handleNavigation = (path: string) => {
    setCurrentRoute(path);
    navigate(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bottom-nav z-30 max-w-md mx-auto">
      <ul className="flex justify-between items-center py-1">
        {NAVIGATION_ITEMS.map(item => (
          <li className="flex-1" key={item.id}>
            <button
              className={`w-full flex flex-col items-center py-2 transition-all duration-200 
                ${location === item.path 
                  ? 'text-yellow-300 font-medium text-shadow-sm' 
                  : 'text-white text-opacity-70 hover:text-opacity-90'}`}
              onClick={() => handleNavigation(item.path)}
            >
              <span className="material-icons text-xl">{item.icon}</span>
              <span className="text-xs mt-1 font-medium">{item.label}</span>
              {location === item.path && (
                <span className="block w-8 h-1 mt-1 bg-yellow-300 rounded-full absolute bottom-0.5 opacity-70" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default BottomNavigation;
