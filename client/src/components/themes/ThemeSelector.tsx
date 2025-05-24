import React from 'react';
import { useTheme, ThemeType } from './ThemeContext';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Check, Globe, Gamepad2, Dna } from 'lucide-react';

// Theme card props
interface ThemeCardProps {
  id: string;
  name: string;
  selected: boolean;
  onSelect: (id: string) => void;
}

// Individual theme card component
const ThemeCard: React.FC<ThemeCardProps> = ({ id, name, selected, onSelect }) => {
  // Theme-specific icons and colors
  const getThemeIcon = (themeId: string) => {
    switch (themeId) {
      case 'galaxy':
        return <Globe className="h-6 w-6" />;
      case 'pixel':
        return <Gamepad2 className="h-6 w-6" />;
      case 'dna':
        return <Dna className="h-6 w-6" />;
      default:
        return <div className="h-6 w-6 rounded-md border-2 border-current grid grid-cols-2 gap-0.5 p-0.5">
          <div className="bg-current rounded-sm"></div>
          <div className="bg-current rounded-sm"></div>
          <div className="bg-current rounded-sm"></div>
          <div className="bg-current rounded-sm"></div>
        </div>;
    }
  };

  const getBgColor = (themeId: string) => {
    switch (themeId) {
      case 'galaxy':
        return 'bg-gradient-to-br from-indigo-50 via-purple-50 to-blue-50';
      case 'pixel':
        return 'bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50';
      case 'dna':
        return 'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50';
      default:
        return 'bg-white';
    }
  };

  const getPreviewClass = (themeId: string) => {
    switch (themeId) {
      case 'galaxy':
        return 'flex items-center justify-center space-x-2';
      case 'pixel':
        return 'grid grid-cols-4 gap-1';
      case 'dna':
        return 'flex flex-col space-y-1';
      default:
        return 'grid grid-cols-2 gap-2';
    }
  };

  return (
    <Card 
      className={`border cursor-pointer transition-all ${
        selected 
          ? 'ring-2 ring-primary border-primary shadow-md' 
          : 'hover:border-primary/50 hover:shadow-sm'
      }`}
      onClick={() => onSelect(id)}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center">
            <div className={`mr-3 text-${id === 'classic' ? 'primary' : id}`}>
              {getThemeIcon(id)}
            </div>
            <div>
              <h3 className="font-medium">{name}</h3>
              {id === 'galaxy' && <Badge variant="outline" className="mt-1 text-xs">Default</Badge>}
            </div>
          </div>
          {selected && <Check className="h-5 w-5 text-primary" />}
        </div>

        <div 
          className={`${getBgColor(id)} rounded-lg p-3 h-28 border border-border/40 ${getPreviewClass(id)}`}
        >
          {/* Theme preview visualization */}
          {id === 'galaxy' && (
            <>
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-yellow-300 to-yellow-500 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white"></div>
              </div>
              <div className="flex space-x-2">
                <div className="w-6 h-6 rounded-full bg-blue-500"></div>
                <div className="w-6 h-6 rounded-full bg-purple-500"></div>
                <div className="w-6 h-6 rounded-full bg-pink-500"></div>
              </div>
            </>
          )}
          
          {id === 'pixel' && (
            <>
              {[...Array(8)].map((_, i) => (
                <div 
                  key={i} 
                  className={`w-full aspect-square rounded-sm ${
                    [0, 3, 5].includes(i) 
                      ? 'bg-emerald-500' 
                      : [1, 7].includes(i) 
                        ? 'bg-teal-600' 
                        : 'bg-cyan-400'
                  }`}
                ></div>
              ))}
            </>
          )}
          
          {id === 'dna' && (
            <>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-center space-x-2">
                  <div className="w-12 h-3 bg-amber-500 rounded-full"></div>
                  <div className="w-12 h-3 bg-orange-500 rounded-full"></div>
                </div>
              ))}
            </>
          )}
          
          {id === 'classic' && (
            <>
              {[...Array(4)].map((_, i) => (
                <div 
                  key={i} 
                  className="border border-border rounded-md p-2 flex items-center justify-center"
                >
                  <div className="w-4 h-4 rounded-full bg-primary/20 flex items-center justify-center text-[8px] text-primary">
                    {i+1}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Main theme selector component
const ThemeSelector: React.FC = () => {
  const { currentTheme, updateTheme, userPreferences, updatePreferences } = useTheme();
  
  const handleSelectTheme = (themeId: string) => {
    updateTheme(themeId as ThemeType);
  };
  
  const handleToggleAnimations = (enabled: boolean) => {
    updatePreferences({ animationEnabled: enabled });
  };
  
  const handleToggleHighContrast = (enabled: boolean) => {
    updatePreferences({ highContrast: enabled });
  };
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ThemeCard
          id="galaxy"
          name="Galaxy View"
          selected={currentTheme === 'galaxy'}
          onSelect={handleSelectTheme}
        />
        <ThemeCard
          id="pixel"
          name="Pixel RPG"
          selected={currentTheme === 'pixel'}
          onSelect={handleSelectTheme}
        />
        <ThemeCard
          id="dna"
          name="DNA Helix"
          selected={currentTheme === 'dna'}
          onSelect={handleSelectTheme}
        />
        <ThemeCard
          id="classic"
          name="Classic Grid"
          selected={currentTheme === 'classic'}
          onSelect={handleSelectTheme}
        />
      </div>
      
      <div className="pt-4 border-t space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="animations">Enable Animations</Label>
            <p className="text-sm text-muted-foreground">
              Shows animations in lesson visualizations
            </p>
          </div>
          <Switch
            id="animations"
            checked={userPreferences.animationEnabled}
            onCheckedChange={handleToggleAnimations}
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label htmlFor="contrast">High Contrast Mode</Label>
            <p className="text-sm text-muted-foreground">
              Improves visibility and accessibility
            </p>
          </div>
          <Switch
            id="contrast"
            checked={userPreferences.highContrast}
            onCheckedChange={handleToggleHighContrast}
          />
        </div>
      </div>
    </div>
  );
};

export default ThemeSelector;