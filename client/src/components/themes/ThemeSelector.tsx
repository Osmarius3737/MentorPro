import React from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { Settings, Palette, Sparkles, Wand2, Settings2, Layers } from 'lucide-react';
import { Link } from 'wouter';

interface ThemeSelectorProps {
  minimal?: boolean;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ minimal = false }) => {
  const { theme, setTheme, animations, setAnimations } = useTheme();
  
  const getThemeIcon = () => {
    switch (theme) {
      case 'galaxy':
        return <Sparkles className="h-4 w-4" />;
      case 'pixelrpg':
        return <Wand2 className="h-4 w-4" />;
      case 'dna':
        return <Settings2 className="h-4 w-4" />;
      case 'standard':
        return <Layers className="h-4 w-4" />;
      default:
        return <Palette className="h-4 w-4" />;
    }
  };

  const getThemeName = () => {
    switch (theme) {
      case 'galaxy':
        return 'Galaxy';
      case 'pixelrpg':
        return 'Pixel RPG';
      case 'dna':
        return 'DNA Helix';
      case 'standard':
        return 'Standard';
      default:
        return 'Theme';
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size={minimal ? "sm" : "default"}
          className={`flex items-center gap-2 ${minimal ? 'h-8 px-2 text-xs' : ''}`}
        >
          {getThemeIcon()}
          {!minimal && <span>{getThemeName()}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Visualization Theme</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          className="flex items-center cursor-pointer" 
          onClick={() => setTheme('galaxy')}
        >
          <div className="flex items-center gap-2 w-full">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-900">
              <Sparkles className="h-3 w-3 text-indigo-300" />
            </span>
            <span>Galaxy</span>
            {theme === 'galaxy' && (
              <span className="ml-auto flex h-4 w-4 items-center justify-center">✓</span>
            )}
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="flex items-center cursor-pointer" 
          onClick={() => setTheme('pixelrpg')}
        >
          <div className="flex items-center gap-2 w-full">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-900">
              <Wand2 className="h-3 w-3 text-emerald-300" />
            </span>
            <span>Pixel RPG</span>
            {theme === 'pixelrpg' && (
              <span className="ml-auto flex h-4 w-4 items-center justify-center">✓</span>
            )}
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="flex items-center cursor-pointer" 
          onClick={() => setTheme('dna')}
        >
          <div className="flex items-center gap-2 w-full">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-900">
              <Settings2 className="h-3 w-3 text-blue-300" />
            </span>
            <span>DNA Helix</span>
            {theme === 'dna' && (
              <span className="ml-auto flex h-4 w-4 items-center justify-center">✓</span>
            )}
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          className="flex items-center cursor-pointer" 
          onClick={() => setTheme('standard')}
        >
          <div className="flex items-center gap-2 w-full">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gray-200">
              <Layers className="h-3 w-3 text-gray-700" />
            </span>
            <span>Standard List</span>
            {theme === 'standard' && (
              <span className="ml-auto flex h-4 w-4 items-center justify-center">✓</span>
            )}
          </div>
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem asChild>
          <Link href="/theme-settings" className="flex items-center cursor-pointer w-full">
            <Settings className="mr-2 h-4 w-4" />
            <span>More Settings</span>
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ThemeSelector;