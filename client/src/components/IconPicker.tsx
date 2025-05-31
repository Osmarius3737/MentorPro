import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent } from '@/components/ui/card';
import { 
  BookOpen, Brain, Calculator, Globe, Palette, Music, Heart,
  Camera, Code, Gamepad2, Dumbbell, Wrench, Lightbulb, Trophy, Star,
  Target, Zap, Rocket, Crown, Diamond, Shield, Sword, Wand2,
  Atom, Microscope, TestTube, Beaker, Telescope, Cpu, Database,
  Paintbrush, Brush, Image, Video, Film, Headphones, Guitar
} from 'lucide-react';

const iconGroups = {
  education: {
    label: 'Education',
    icons: [
      { icon: BookOpen, name: 'book' },
      { icon: Brain, name: 'brain' },
      { icon: Calculator, name: 'calculator' },
      { icon: Globe, name: 'globe' },
      { icon: Lightbulb, name: 'lightbulb' },
      { icon: Target, name: 'target' }
    ]
  },
  science: {
    label: 'Science',
    icons: [
      { icon: TestTube, name: 'test-tube' },
      { icon: Atom, name: 'atom' },
      { icon: Microscope, name: 'microscope' },
      { icon: Beaker, name: 'beaker' },
      { icon: Telescope, name: 'telescope' },
      { icon: Brain, name: 'brain-science' }
    ]
  },
  technology: {
    label: 'Technology',
    icons: [
      { icon: Code, name: 'code' },
      { icon: Cpu, name: 'cpu' },
      { icon: Database, name: 'database' },
      { icon: Rocket, name: 'rocket' },
      { icon: Zap, name: 'zap' },
      { icon: Wrench, name: 'wrench' }
    ]
  },
  creative: {
    label: 'Creative',
    icons: [
      { icon: Palette, name: 'palette' },
      { icon: Paintbrush, name: 'paintbrush' },
      { icon: Brush, name: 'brush' },
      { icon: Image, name: 'image' },
      { icon: Video, name: 'video' },
      { icon: Film, name: 'film' }
    ]
  },
  music: {
    label: 'Music',
    icons: [
      { icon: Music, name: 'music' },
      { icon: Headphones, name: 'headphones' },
      { icon: Guitar, name: 'guitar' }
    ]
  },
  gaming: {
    label: 'Gaming',
    icons: [
      { icon: Gamepad2, name: 'gamepad' },
      { icon: Trophy, name: 'trophy' },
      { icon: Crown, name: 'crown' },
      { icon: Diamond, name: 'diamond' },
      { icon: Shield, name: 'shield' },
      { icon: Sword, name: 'sword' },
      { icon: Wand2, name: 'wand' }
    ]
  },
  other: {
    label: 'Other',
    icons: [
      { icon: Heart, name: 'heart' },
      { icon: Camera, name: 'camera' },
      { icon: Dumbbell, name: 'dumbbell' },
      { icon: Star, name: 'star' }
    ]
  }
};

interface IconPickerProps {
  selectedIcon?: string;
  onIconSelect: (iconName: string) => void;
  children: React.ReactNode;
}

export function IconPicker({ selectedIcon, onIconSelect, children }: IconPickerProps) {
  const [open, setOpen] = useState(false);

  const handleIconSelect = (iconName: string) => {
    onIconSelect(iconName);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="start">
        <Card>
          <CardContent className="p-4">
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {Object.entries(iconGroups).map(([groupKey, group]) => (
                <div key={groupKey}>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">{group.label}</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {group.icons.map(({ icon: Icon, name }) => (
                      <Button
                        key={name}
                        variant={selectedIcon === name ? "default" : "ghost"}
                        size="sm"
                        className={`w-10 h-10 p-0 ${
                          selectedIcon === name 
                            ? 'bg-blue-500 text-white' 
                            : 'hover:bg-gray-100'
                        }`}
                        onClick={() => handleIconSelect(name)}
                      >
                        <Icon className="w-4 h-4" />
                      </Button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}

export function getIconByName(iconName: string) {
  const allIcons = Object.values(iconGroups).flatMap(group => group.icons);
  const iconData = allIcons.find(item => item.name === iconName);
  return iconData?.icon || BookOpen;
}