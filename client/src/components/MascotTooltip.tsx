import { useState, useEffect } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface MascotCharacter {
  id: string;
  name: string;
  emoji: string;
  color: string;
  personality: string;
  tips: string[];
}

const mascotCharacters: MascotCharacter[] = [
  {
    id: 'spark',
    name: 'Spark',
    emoji: '✨',
    color: 'from-yellow-400 to-orange-500',
    personality: 'energetic',
    tips: [
      "Click here to unlock new possibilities!",
      "This button holds magical powers!",
      "Ready for some learning magic?",
      "Your next adventure starts here!",
      "Discover something amazing!"
    ]
  },
  {
    id: 'wisdom',
    name: 'Wisdom',
    emoji: '🦉',
    color: 'from-blue-500 to-indigo-600',
    personality: 'wise',
    tips: [
      "Here lies valuable knowledge...",
      "A wise choice awaits within.",
      "This will expand your understanding.",
      "Knowledge is power - use it wisely.",
      "The path to wisdom begins here."
    ]
  },
  {
    id: 'buddy',
    name: 'Buddy',
    emoji: '🐱',
    color: 'from-green-400 to-emerald-500',
    personality: 'friendly',
    tips: [
      "I'm here to help you succeed!",
      "Let's learn together, friend!",
      "You've got this! Click away!",
      "I believe in you!",
      "We're in this together!"
    ]
  },
  {
    id: 'rocket',
    name: 'Rocket',
    emoji: '🚀',
    color: 'from-purple-500 to-pink-500',
    personality: 'ambitious',
    tips: [
      "Ready to launch your skills?",
      "Blast off to new heights!",
      "Your mission starts here!",
      "Prepare for takeoff!",
      "Let's reach for the stars!"
    ]
  },
  {
    id: 'crystal',
    name: 'Crystal',
    emoji: '💎',
    color: 'from-cyan-400 to-blue-500',
    personality: 'precious',
    tips: [
      "Discover hidden gems of knowledge!",
      "This feature is a real treasure!",
      "Unlock valuable insights here.",
      "A diamond in the rough awaits!",
      "Precious learning moments ahead!"
    ]
  }
];

interface MascotTooltipProps {
  children: React.ReactNode;
  content?: string;
  mascot?: string;
  trigger?: 'hover' | 'click' | 'auto';
  delay?: number;
  side?: 'top' | 'right' | 'bottom' | 'left';
  className?: string;
}

export function MascotTooltip({ 
  children, 
  content, 
  mascot = 'spark', 
  trigger = 'hover',
  delay = 0,
  side = 'top',
  className = ''
}: MascotTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentTip, setCurrentTip] = useState('');
  
  const selectedMascot = mascotCharacters.find(m => m.id === mascot) || mascotCharacters[0];
  
  useEffect(() => {
    if (content) {
      setCurrentTip(content);
    } else {
      const randomTip = selectedMascot.tips[Math.floor(Math.random() * selectedMascot.tips.length)];
      setCurrentTip(randomTip);
    }
  }, [content, selectedMascot]);

  useEffect(() => {
    if (trigger === 'auto') {
      const timer = setTimeout(() => {
        setIsVisible(true);
        setTimeout(() => setIsVisible(false), 3000);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [trigger, delay]);

  const tooltipContent = (
    <div className={`max-w-xs p-3 bg-gradient-to-r ${selectedMascot.color} text-white rounded-xl shadow-lg border-2 border-white`}>
      <div className="flex items-start space-x-2">
        <div className="text-2xl animate-bounce">{selectedMascot.emoji}</div>
        <div className="flex-1">
          <div className="font-semibold text-sm mb-1">{selectedMascot.name} says:</div>
          <div className="text-sm leading-relaxed">{currentTip}</div>
        </div>
      </div>
      <div className="mt-2 flex justify-end">
        <div className="text-xs bg-white bg-opacity-20 rounded-full px-2 py-1">
          💡 Tip
        </div>
      </div>
    </div>
  );

  if (trigger === 'auto') {
    return (
      <div className="relative">
        {children}
        {isVisible && (
          <div className={`absolute z-50 animate-in fade-in-0 zoom-in-95 ${
            side === 'top' ? 'bottom-full mb-2' :
            side === 'bottom' ? 'top-full mt-2' :
            side === 'left' ? 'right-full mr-2' :
            'left-full ml-2'
          } ${className}`}>
            {tooltipContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild className={className}>
          {children}
        </TooltipTrigger>
        <TooltipContent side={side} className="p-0 border-0 bg-transparent shadow-none">
          {tooltipContent}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// Preset components for common use cases
export function SparkTooltip({ children, content, ...props }: Omit<MascotTooltipProps, 'mascot'>) {
  return <MascotTooltip mascot="spark" content={content} {...props}>{children}</MascotTooltip>;
}

export function WisdomTooltip({ children, content, ...props }: Omit<MascotTooltipProps, 'mascot'>) {
  return <MascotTooltip mascot="wisdom" content={content} {...props}>{children}</MascotTooltip>;
}

export function BuddyTooltip({ children, content, ...props }: Omit<MascotTooltipProps, 'mascot'>) {
  return <MascotTooltip mascot="buddy" content={content} {...props}>{children}</MascotTooltip>;
}

export function RocketTooltip({ children, content, ...props }: Omit<MascotTooltipProps, 'mascot'>) {
  return <MascotTooltip mascot="rocket" content={content} {...props}>{children}</MascotTooltip>;
}

export function CrystalTooltip({ children, content, ...props }: Omit<MascotTooltipProps, 'mascot'>) {
  return <MascotTooltip mascot="crystal" content={content} {...props}>{children}</MascotTooltip>;
}

// Floating mascot helper that appears periodically
export function FloatingMascot() {
  const [isVisible, setIsVisible] = useState(false);
  const [currentMascot, setCurrentMascot] = useState(mascotCharacters[0]);
  const [currentTip, setCurrentTip] = useState('');

  useEffect(() => {
    const showMascot = () => {
      const randomMascot = mascotCharacters[Math.floor(Math.random() * mascotCharacters.length)];
      const randomTip = randomMascot.tips[Math.floor(Math.random() * randomMascot.tips.length)];
      
      setCurrentMascot(randomMascot);
      setCurrentTip(randomTip);
      setIsVisible(true);
      
      setTimeout(() => setIsVisible(false), 4000);
    };

    // Show mascot after 10 seconds, then every 30 seconds
    const initialTimer = setTimeout(showMascot, 10000);
    const interval = setInterval(showMascot, 30000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 left-6 z-40 animate-in slide-in-from-left-5 fade-in-0 duration-500">
      <div className={`max-w-sm p-4 bg-gradient-to-r ${currentMascot.color} text-white rounded-2xl shadow-xl border-2 border-white`}>
        <div className="flex items-start space-x-3">
          <div className="text-3xl animate-bounce">{currentMascot.emoji}</div>
          <div className="flex-1">
            <div className="font-bold text-sm mb-1">{currentMascot.name}</div>
            <div className="text-sm leading-relaxed">{currentTip}</div>
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="text-white hover:text-gray-200 transition-colors ml-2"
          >
            ×
          </button>
        </div>
        <div className="mt-3 flex justify-between items-center">
          <div className="text-xs bg-white bg-opacity-20 rounded-full px-2 py-1">
            💫 Helper
          </div>
          <div className="text-xs opacity-75">
            Click × to dismiss
          </div>
        </div>
      </div>
    </div>
  );
}