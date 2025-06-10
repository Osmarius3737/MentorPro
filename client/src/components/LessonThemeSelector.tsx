import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Palette, CheckCircle2 } from 'lucide-react';

export type LessonThemeType = 'standard' | 'galaxy' | 'pixelrpg' | 'dna' | 'modern' | 'language';

interface LessonThemeOption {
  id: LessonThemeType;
  name: string;
  description: string;
  previewColor: string;
  secondaryColor?: string;
}

interface LessonThemeSelectorProps {
  selectedTheme: LessonThemeType;
  onChange: (theme: LessonThemeType) => void;
}

const themeOptions: LessonThemeOption[] = [
  {
    id: 'standard',
    name: 'Standard',
    description: 'Classic layout with clean design',
    previewColor: 'bg-blue-500',
  },
  {
    id: 'galaxy',
    name: 'Galaxy',
    description: 'Space-themed with stars and gradients',
    previewColor: 'bg-indigo-700',
    secondaryColor: 'bg-purple-500'
  },
  {
    id: 'pixelrpg',
    name: 'Pixel RPG',
    description: 'Retro gaming inspired visuals',
    previewColor: 'bg-green-600',
    secondaryColor: 'bg-yellow-500'
  },
  {
    id: 'dna',
    name: 'DNA',
    description: 'Science and biology theme',
    previewColor: 'bg-cyan-600',
    secondaryColor: 'bg-teal-400'
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Contemporary design with bold colors',
    previewColor: 'bg-rose-500',
    secondaryColor: 'bg-orange-400'
  },
  {
    id: 'language',
    name: 'Language Course',
    description: 'Optimized for language learning with vocabulary focus',
    previewColor: 'bg-emerald-600',
    secondaryColor: 'bg-blue-500'
  }
];

const LessonThemeSelector = ({ selectedTheme, onChange }: LessonThemeSelectorProps) => {
  const [hoverTheme, setHoverTheme] = useState<LessonThemeType | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <Palette className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-medium">Lesson Visual Theme</h3>
      </div>
      
      <p className="text-sm text-muted-foreground">
        Choose a visual theme for your lessons. This will determine how lesson content is displayed to students.
      </p>
      
      <RadioGroup
        value={selectedTheme}
        onValueChange={(value) => onChange(value as LessonThemeType)}
        className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4"
      >
        {themeOptions.map((theme) => (
          <Label
            key={theme.id}
            htmlFor={theme.id}
            className="cursor-pointer"
            onMouseEnter={() => setHoverTheme(theme.id)}
            onMouseLeave={() => setHoverTheme(null)}
          >
            <Card className={`border overflow-hidden transition-all duration-300 ${
              selectedTheme === theme.id 
                ? 'border-primary ring-2 ring-primary/20 shadow-lg' 
                : hoverTheme === theme.id 
                  ? 'border-primary/40 shadow-md' 
                  : 'border-border hover:border-primary/30'
            }`}>
              <div className="relative">
                {/* Theme preview */}
                <div className={`h-24 w-full ${theme.previewColor}`}>
                  {theme.secondaryColor && (
                    <>
                      <div className={`absolute top-6 left-4 h-8 w-8 rounded-full ${theme.secondaryColor} opacity-70`}></div>
                      <div className={`absolute top-12 right-8 h-6 w-16 rounded-md ${theme.secondaryColor} opacity-60`}></div>
                    </>
                  )}
                  <div className="absolute bottom-2 left-3 h-3 w-20 bg-white/30 rounded-sm"></div>
                  <div className="absolute bottom-6 left-3 h-2 w-12 bg-white/20 rounded-sm"></div>
                </div>
                
                {/* Selection indicator */}
                {selectedTheme === theme.id && (
                  <div className="absolute top-2 right-2 h-6 w-6 bg-primary rounded-full flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  </div>
                )}
              </div>
              
              <div className="p-3">
                <div className="flex items-center gap-2">
                  <RadioGroupItem value={theme.id} id={theme.id} className="mt-0" />
                  <div>
                    <p className="font-medium">{theme.name}</p>
                    <p className="text-xs text-muted-foreground">{theme.description}</p>
                  </div>
                </div>
              </div>
            </Card>
          </Label>
        ))}
      </RadioGroup>
    </div>
  );
};

export default LessonThemeSelector;