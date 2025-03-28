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
    <nav className="fixed bottom-0 left-0 right-0 bg-surface shadow-lg z-10 border-t border-gray-200 max-w-md mx-auto">
      <ul className="flex justify-between items-center py-1">
        {NAVIGATION_ITEMS.map(item => (
          <li className="flex-1" key={item.id}>
            <button
              className={`w-full flex flex-col items-center py-2 ${location === item.path ? 'text-primary' : 'text-gray-500'}`}
              onClick={() => handleNavigation(item.path)}
            >
              <span className="material-icons">{item.icon}</span>
              <span className="text-xs mt-1">{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default BottomNavigation;
