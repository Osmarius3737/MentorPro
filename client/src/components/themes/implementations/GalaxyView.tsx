import React from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Lesson } from '@/types';
import { Link } from 'wouter';
import { Sparkles, Check, Lock } from 'lucide-react';

interface GalaxyViewProps {
  lessons: Lesson[];
  courseId: number;
  completedLessons?: number[];
  currentLessonId?: number;
}

const GalaxyView: React.FC<GalaxyViewProps> = ({ 
  lessons, 
  courseId, 
  completedLessons = [], 
  currentLessonId 
}) => {
  const { animations, highContrast, density } = useTheme();
  
  // Sort lessons by their ID to ensure proper order
  const sortedLessons = [...lessons].sort((a, b) => a.id - b.id);
  
  // Determine spacing based on density setting
  const getSpacingClass = () => {
    switch(density) {
      case 'compact': return 'gap-3';
      case 'comfortable': return 'gap-5';
      case 'spacious': return 'gap-8';
      default: return 'gap-5';
    }
  };
  
  return (
    <div className={`relative w-full max-w-5xl mx-auto py-6 ${highContrast ? 'high-contrast' : ''}`}>
      {/* Background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/30 via-purple-900/20 to-blue-950/30 rounded-xl overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          {[...Array(20)].map((_, i) => (
            <div 
              key={i}
              className={`absolute rounded-full bg-white ${animations ? 'animate-twinkle' : ''}`}
              style={{
                width: `${Math.random() * 2 + 1}px`,
                height: `${Math.random() * 2 + 1}px`,
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${Math.random() * 3 + 2}s`
              }}
            />
          ))}
        </div>
      </div>
      
      {/* Path connecting lesson nodes */}
      <div className="relative z-10 w-full max-w-4xl mx-auto">
        <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent top-1/2 -translate-y-1/2"></div>
        
        {/* Lesson nodes */}
        <div className={`grid grid-cols-1 md:grid-cols-${Math.min(sortedLessons.length, 6)} ${getSpacingClass()} py-8 relative z-20`}>
          {sortedLessons.map((lesson, index) => {
            const isCompleted = completedLessons.includes(lesson.id);
            const isCurrent = lesson.id === currentLessonId;
            const isLocked = index > 0 && !completedLessons.includes(sortedLessons[index - 1].id);
            
            // Determine node appearance based on status
            let nodeClasses = 'flex items-center justify-center rounded-full transition-all duration-300 relative';
            let iconColor = 'text-indigo-200';
            
            if (isCompleted) {
              nodeClasses += ' bg-indigo-700 border-2 border-indigo-400';
            } else if (isCurrent) {
              nodeClasses += ' bg-indigo-600 border-2 border-indigo-400 shadow-lg shadow-indigo-900/50';
              if (animations) nodeClasses += ' animate-pulse';
            } else if (isLocked) {
              nodeClasses += ' bg-indigo-950 border border-indigo-700/30';
              iconColor = 'text-indigo-400/50';
            } else {
              nodeClasses += ' bg-indigo-800 border border-indigo-600/70';
            }
            
            // Size based on status
            if (isCurrent) {
              nodeClasses += ' w-16 h-16 md:w-20 md:h-20';
            } else {
              nodeClasses += ' w-14 h-14 md:w-16 md:h-16';
            }
            
            // Hover effect if not locked and animations enabled
            if (!isLocked && animations) {
              nodeClasses += ' hover:scale-110';
            }
            
            return (
              <div key={lesson.id} className="flex flex-col items-center">
                {isLocked ? (
                  <div className={nodeClasses}>
                    <Lock className={`${iconColor} w-5 h-5 md:w-6 md:h-6`} />
                  </div>
                ) : (
                  <Link 
                    href={`/courses/${courseId}/lessons/${lesson.id}`} 
                    className={nodeClasses}
                  >
                    {isCompleted ? (
                      <Check className={`${iconColor} w-5 h-5 md:w-6 md:h-6`} />
                    ) : (
                      <Sparkles className={`${iconColor} w-5 h-5 md:w-6 md:h-6`} />
                    )}
                    
                    {isCurrent && (
                      <div className="absolute -inset-1 rounded-full bg-indigo-500/20 animate-ping"></div>
                    )}
                  </Link>
                )}
                
                <div className={`mt-3 text-center ${isLocked ? 'opacity-50' : ''}`}>
                  <h3 className={`text-sm font-medium ${highContrast ? 'text-white' : 'text-indigo-200'} line-clamp-2`}>
                    {lesson.title}
                  </h3>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GalaxyView;