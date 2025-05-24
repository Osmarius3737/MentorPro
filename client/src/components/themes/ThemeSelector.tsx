import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTheme } from './ThemeContext';

interface ThemeCardProps {
  id: string;
  name: string;
  selected: boolean;
  onSelect: (id: string) => void;
}

const ThemeCard: React.FC<ThemeCardProps> = ({ id, name, selected, onSelect }) => {
  return (
    <Card 
      className={`relative overflow-hidden cursor-pointer transition-all duration-300 ${
        selected 
          ? 'ring-2 ring-primary shadow-lg transform scale-105' 
          : 'hover:shadow-md hover:scale-102'
      }`}
      onClick={() => onSelect(id)}
    >
      <CardContent className="p-4">
        <div className="h-32 mb-3 flex items-center justify-center rounded-md overflow-hidden bg-gradient-to-br">
          {id === 'classic' && (
            <div className="bg-gradient-to-r from-gray-100 to-gray-200 w-full h-full flex items-center justify-center">
              <div className="grid grid-cols-3 gap-2">
                {[...Array(6)].map((_, i) => (
                  <div 
                    key={i} 
                    className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-xs font-medium"
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {id === 'galaxy' && (
            <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-800 w-full h-full flex items-center justify-center relative">
              <div className="absolute w-16 h-16 rounded-full bg-yellow-300 opacity-80 animate-pulse"></div>
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="absolute rounded-full border-2 border-purple-400 opacity-60"
                  style={{
                    width: `${(i + 2) * 30}px`,
                    height: `${(i + 2) * 30}px`,
                    animationDelay: `${i * 0.2}s`,
                    animation: 'orbit 8s linear infinite'
                  }}
                >
                  <div 
                    className="absolute w-6 h-6 rounded-full bg-blue-400"
                    style={{
                      top: '0',
                      transform: `rotate(${i * 72}deg) translateY(-${(i + 2) * 15 - 3}px)`
                    }}
                  ></div>
                </div>
              ))}
            </div>
          )}
          
          {id === 'pixel' && (
            <div className="bg-gradient-to-r from-green-900 to-green-700 w-full h-full grid grid-cols-4 grid-rows-3 p-2 gap-1">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i}
                  className={`border-2 border-white flex items-center justify-center text-white font-pixel text-xs ${
                    i === 0 ? 'bg-green-500' : 'bg-green-600'
                  }`}
                >
                  {i + 1}
                </div>
              ))}
              <div className="border-2 border-white bg-yellow-500 col-span-2 row-span-2"></div>
            </div>
          )}
          
          {id === 'dna' && (
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 w-full h-full flex items-center justify-center relative overflow-hidden">
              <div className="absolute h-full w-8 flex flex-col items-center">
                {[...Array(8)].map((_, i) => (
                  <React.Fragment key={i}>
                    <div className={`h-3 w-${i % 2 === 0 ? '6' : '3'} bg-blue-400 rounded-full`}></div>
                    <div className="h-2"></div>
                  </React.Fragment>
                ))}
              </div>
              <div 
                className="absolute h-full w-8 flex flex-col items-center"
                style={{ transform: 'rotateY(180deg)' }}
              >
                {[...Array(8)].map((_, i) => (
                  <React.Fragment key={i}>
                    <div className="h-2"></div>
                    <div className={`h-3 w-${i % 2 === 0 ? '3' : '6'} bg-indigo-500 rounded-full`}></div>
                  </React.Fragment>
                ))}
              </div>
              <div className="absolute h-full w-1 bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <h3 className="font-medium">{name}</h3>
          {selected && (
            <div className="text-primary text-sm font-semibold">Active</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const ThemeSelector: React.FC = () => {
  const { currentTheme, setCurrentTheme, availableThemes } = useTheme();
  
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Select Visualization Theme</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {availableThemes.map((theme) => (
          <ThemeCard
            key={theme.id}
            id={theme.id}
            name={theme.name}
            selected={currentTheme === theme.id}
            onSelect={setCurrentTheme}
          />
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;