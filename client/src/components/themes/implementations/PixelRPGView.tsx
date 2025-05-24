import React, { useMemo } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

interface PixelRPGViewProps {
  lessons: any[];
  courseId: number;
  completedLessons?: number[];
  currentLessonId?: number;
}

const PixelRPGView: React.FC<PixelRPGViewProps> = ({
  lessons,
  courseId,
  completedLessons = [],
  currentLessonId
}) => {
  const { highContrast, animations } = useTheme();
  const sortedLessons = useMemo(() => [...lessons].sort((a, b) => a.id - b.id), [lessons]);
  
  // Calculate if a lesson is locked
  const isLessonLocked = (index: number) => {
    if (index === 0) return false; // First lesson is always unlocked
    
    // Previous lesson must be completed to unlock this one
    const prevLessonId = sortedLessons[index - 1]?.id;
    return prevLessonId && !completedLessons.includes(prevLessonId);
  };

  // Pixel art styling
  const pixelBorder = "border-2 border-black border-b-4 border-r-4";
  const pixelShadow = "shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]";
  
  return (
    <div 
      className={`relative w-full ${highContrast ? 'high-contrast' : ''} rounded-lg p-4 overflow-hidden`}
      style={{
        backgroundColor: '#5b6ee1', // Blue sky background
        backgroundImage: 'linear-gradient(rgba(91, 110, 225, 1) 80%, rgba(83, 201, 74, 1) 80%)', // Grass at bottom
        minHeight: '500px',
        imageRendering: 'pixelated',
        fontFamily: '"Press Start 2P", system-ui, sans-serif'
      }}
    >
      {/* Pixel art clouds */}
      <div className="absolute inset-0 pointer-events-none">
        {[1, 2, 3, 4].map((cloud, i) => (
          <motion.div 
            key={`cloud-${i}`}
            className="absolute bg-white rounded-lg" 
            style={{
              top: `${15 + (i * 10)}%`,
              left: `${10 + (i * 20)}%`,
              width: '60px',
              height: '30px',
              opacity: 0.9,
              boxShadow: '5px 5px 0 rgba(0, 0, 0, 0.1)'
            }}
            animate={{
              x: animations ? [0, 30, 0] : 0
            }}
            transition={{
              duration: 15 + i * 2,
              repeat: Infinity,
              ease: 'linear'
            }}
          />
        ))}
      </div>
      
      {/* Path connecting the lessons */}
      <div className="relative z-10 mx-auto max-w-3xl pt-8">
        {sortedLessons.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isCurrent = currentLessonId === lesson.id;
          const isLocked = isLessonLocked(index);
          
          // Alternate left/right for the path
          const isLeft = index % 2 === 0;
          
          // Card colors based on status
          let bgColor = 'bg-white';
          let textColor = 'text-gray-800';
          let statusIcon = null;
          let statusLabel = '';
          
          if (isCompleted) {
            bgColor = 'bg-green-200';
            statusIcon = '✓';
            statusLabel = 'Completed';
          } else if (isCurrent) {
            bgColor = 'bg-yellow-200';
            statusIcon = '▶';
            statusLabel = 'Current';
          } else if (isLocked) {
            bgColor = 'bg-gray-200';
            statusIcon = '🔒';
            statusLabel = 'Locked';
            textColor = 'text-gray-500';
          } else {
            statusIcon = '!';
            statusLabel = 'Ready';
          }
          
          return (
            <div key={lesson.id} className="relative mb-16">
              {/* Path line */}
              {index > 0 && (
                <div 
                  className="absolute bg-yellow-600 border-2 border-black"
                  style={{
                    top: '-40px',
                    left: isLeft ? '50%' : '50%',
                    transform: 'translateX(-50%)',
                    width: '10px',
                    height: '40px',
                    zIndex: 0
                  }}
                />
              )}
              
              <motion.div
                className={`relative ${isLeft ? 'ml-0 mr-auto' : 'ml-auto mr-0'} w-4/5`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
              >
                <Link 
                  href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
                  onClick={(e) => { if (isLocked) e.preventDefault(); }}
                  className={`
                    block relative p-3 
                    ${bgColor} ${textColor} ${pixelBorder} ${pixelShadow}
                    ${isLocked ? 'cursor-not-allowed' : 'hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] transition-all'}
                  `}
                >
                  {/* Level indicator */}
                  <div className={`absolute ${isLeft ? '-right-3' : '-left-3'} -top-3 w-8 h-8 flex items-center justify-center ${bgColor} ${pixelBorder} text-xs`}>
                    {index + 1}
                  </div>
                  
                  <div className="flex items-center mb-2 font-bold">
                    <span className="mr-2">{statusIcon}</span>
                    <h3 className="text-sm">{lesson.title}</h3>
                  </div>
                  
                  {lesson.description && (
                    <p className="text-xs opacity-75 leading-relaxed line-clamp-2 mt-2">{lesson.description}</p>
                  )}
                  
                  {/* Status label */}
                  <div className={`absolute -bottom-2 ${isLeft ? 'right-2' : 'left-2'} px-2 text-xs ${bgColor} ${pixelBorder}`}>
                    {statusLabel}
                  </div>
                </Link>
              </motion.div>
            </div>
          );
        })}
      </div>
      
      {/* Pixel art character */}
      <div className="absolute bottom-0 right-4 w-16 h-24 z-20 hidden md:block">
        <motion.div 
          className="w-full h-full bg-red-500 rounded-t-lg border-2 border-black relative"
          animate={{ y: animations ? [0, -5, 0] : 0 }}
          transition={{ duration: 0.6, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Character head */}
          <div className="w-10 h-10 bg-tan-300 rounded-full border-2 border-black absolute -top-8 left-1/2 transform -translate-x-1/2">
            <div className="absolute w-2 h-2 bg-black rounded-full top-2 left-2"></div>
            <div className="absolute w-2 h-2 bg-black rounded-full top-2 right-2"></div>
            <div className="absolute w-4 h-1 bg-black rounded-full bottom-2 left-1/2 transform -translate-x-1/2"></div>
          </div>
          
          {/* Arms */}
          <div className="absolute w-4 h-8 bg-red-500 border-2 border-black -left-3 top-2"></div>
          <div className="absolute w-4 h-8 bg-red-500 border-2 border-black -right-3 top-2"></div>
          
          {/* Legs */}
          <div className="absolute w-5 h-6 bg-blue-800 border-2 border-black left-0 bottom-0 transform translate-y-full"></div>
          <div className="absolute w-5 h-6 bg-blue-800 border-2 border-black right-0 bottom-0 transform translate-y-full"></div>
        </motion.div>
      </div>
      
      {/* Legend */}
      <div className={`absolute bottom-4 left-4 bg-white p-2 ${pixelBorder} text-xs z-30`}>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 bg-green-200 border border-black mr-2"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 bg-yellow-200 border border-black mr-2"></div>
          <span>Current</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-gray-200 border border-black mr-2"></div>
          <span>Locked</span>
        </div>
      </div>
    </div>
  );
};

export default PixelRPGView;