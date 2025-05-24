import React from 'react';
import { useTheme } from '../theme/ThemeContext';
import { themes } from '../theme/courseThemes';
import { Check, Palette } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const ThemeSwitcher = () => {
  const { currentThemeId, setTheme } = useTheme();
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="flex items-center gap-2">
          <Palette className="h-4 w-4" />
          <span className="hidden md:inline">Theme</span>
          <Badge variant="secondary" className="ml-1 px-1.5 py-0 h-5">
            {themes.find(t => t.id === currentThemeId)?.name || 'Classic'}
          </Badge>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[200px]">
        {themes.map((theme) => (
          <DropdownMenuItem
            key={theme.id}
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setTheme(theme.id)}
          >
            <div className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded" 
                style={{ backgroundColor: theme.colors.accent.background }}
              />
              <span>{theme.name}</span>
            </div>
            {currentThemeId === theme.id && (
              <Check className="w-4 h-4" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ThemeSwitcher;