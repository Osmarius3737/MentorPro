
import React from 'react';
import { 
  Play, 
  FileText, 
  CheckCircle, 
  Lock, 
  Star,
  Video,
  BookOpen,
  Trophy,
  Zap
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Lesson } from '@/types';

export interface LessonCircleProps {
  lesson: Lesson;
  index: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  isPreview: boolean;
  isActive?: boolean;
  size?: 'sm' | 'md' | 'lg';
  theme?: 'default' | 'galaxy' | 'pixel' | 'dna';
  showConnector?: boolean;
  onClick?: () => void;
  onHover?: (lesson: Lesson) => void;
}

const LessonCircle: React.FC<LessonCircleProps> = ({ 
  lesson, 
  index, 
  isUnlocked, 
  isCompleted, 
  isPreview,
  isActive = false,
  size = 'md',
  theme = 'default',
  showConnector = true,
  onClick,
  onHover
}) => {
  
  const getIcon = () => {
    if (isCompleted) return <CheckCircle className="h-6 w-6 text-white" />;
    if (!isUnlocked && !isPreview) return <Lock className="h-4 w-4 text-gray-400" />;
    
    // Icon based on lesson type or content
    switch (lesson.contentType || 'text') {
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'quiz':
        return <Trophy className="h-5 w-5" />;
      case 'reading':
        return <BookOpen className="h-5 w-5" />;
      case 'interactive':
        return <Zap className="h-5 w-5" />;
      default:
        // Cycle through icons for variety
        const icons = [
          <Play className="h-5 w-5" />,
          <FileText className="h-5 w-5" />,
          <Star className="h-5 w-5" />,
        ];
        return icons[index % icons.length];
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-12 h-12';
      case 'lg':
        return 'w-20 h-20';
      default:
        return 'w-16 h-16';
    }
  };

  const getThemeStyles = () => {
    switch (theme) {
      case 'galaxy':
        return {
          completed: "bg-gradient-to-br from-purple-500 to-blue-600 border-purple-400 shadow-purple-300",
          unlocked: "bg-gradient-to-br from-blue-500 to-indigo-600 border-blue-500 shadow-blue-300 hover:from-blue-600 hover:to-indigo-700",
          locked: "bg-gray-300 border-gray-400"
        };
      case 'pixel':
        return {
          completed: "bg-green-500 border-green-700 shadow-green-300 border-4",
          unlocked: "bg-yellow-500 border-yellow-700 shadow-yellow-300 hover:bg-yellow-600 border-4",
          locked: "bg-gray-400 border-gray-600 border-4"
        };
      case 'dna':
        return {
          completed: "bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400 shadow-emerald-200",
          unlocked: "bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-400 shadow-cyan-200 hover:from-cyan-600 hover:to-blue-700",
          locked: "bg-gray-300 border-gray-400"
        };
      default:
        return {
          completed: "bg-green-500 border-green-600 shadow-green-200",
          unlocked: "bg-blue-500 border-blue-600 shadow-blue-200 hover:bg-blue-600",
          locked: "bg-gray-300 border-gray-400"
        };
    }
  };

  const getCircleStyle = () => {
    const themeStyles = getThemeStyles();
    
    if (isCompleted) return themeStyles.completed;
    if (isUnlocked || isPreview) return themeStyles.unlocked;
    return themeStyles.locked;
  };

  const getConnectorStyle = () => {
    if (isCompleted || (isUnlocked && index > 0)) {
      return "bg-green-400";
    }
    return "bg-gray-300";
  };

  return (
    <div 
      className="flex flex-col items-center group relative"
      onMouseEnter={() => onHover?.(lesson)}
    >
      {/* Lesson Circle */}
      <div
        className={cn(
          "rounded-full border-4 flex items-center justify-center cursor-pointer transition-all duration-300 shadow-lg relative",
          getSizeClasses(),
          getCircleStyle(),
          isActive && "ring-4 ring-yellow-400 ring-opacity-50",
          (isUnlocked || isPreview) ? 'hover:scale-110 hover:shadow-xl' : 'cursor-not-allowed'
        )}
        onClick={(isUnlocked || isPreview) ? onClick : undefined}
      >
        {getIcon()}
        
        {/* Lesson Number Badge */}
        <div className="absolute -top-2 -right-2 bg-white border-2 border-gray-200 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold text-gray-700">
          {index + 1}
        </div>

        {/* Preview Badge */}
        {isPreview && (
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
            <Badge variant="secondary" className="text-xs px-2 py-0">
              Preview
            </Badge>
          </div>
        )}
      </div>
      
      {/* Lesson Info Tooltip */}
      <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute top-full z-10">
        <div className="bg-black/90 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap shadow-lg">
          <div className="font-medium">{lesson.title}</div>
          {lesson.estimatedTime && (
            <div className="text-xs text-gray-300 mt-1">
              ⏱️ {lesson.estimatedTime}
            </div>
          )}
          {lesson.difficulty && (
            <div className="text-xs text-gray-300">
              📊 {lesson.difficulty}
            </div>
          )}
        </div>
      </div>
      
      {/* Connection Line to Next Lesson */}
      {showConnector && (
        <div 
          className={cn(
            "w-1 h-12 mt-3 transition-colors duration-300",
            getConnectorStyle(),
            "last:hidden"
          )} 
        />
      )}
    </div>
  );
};

export default LessonCircle;
