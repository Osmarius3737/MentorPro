import React, { useMemo } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

interface DNAViewProps {
  lessons: any[];
  courseId: number;
  completedLessons?: number[];
  currentLessonId?: number;
}

const DNAView: React.FC<DNAViewProps> = ({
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

  return (
    <div 
      className={`relative w-full ${highContrast ? 'high-contrast' : ''}`}
      style={{ 
        height: 'auto',
        minHeight: '500px',
        borderRadius: '1rem',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #e4edf5 100%)',
        overflow: 'hidden',
        position: 'relative',
        padding: '2rem 1rem'
      }}
    >
      {/* DNA backbone */}
      <div className="absolute inset-0 flex flex-col items-center justify-center opacity-10">
        <svg 
          width="100%" 
          height="100%" 
          viewBox="0 0 100 500" 
          preserveAspectRatio="none" 
          className="absolute"
        >
          {/* Left strand */}
          <path 
            d="M30,0 Q10,125 30,250 Q50,375 30,500" 
            fill="none" 
            stroke="#3b82f6" 
            strokeWidth="3"
          />
          
          {/* Right strand */}
          <path 
            d="M70,0 Q90,125 70,250 Q50,375 70,500" 
            fill="none" 
            stroke="#3b82f6" 
            strokeWidth="3"
          />
        </svg>
      </div>
      
      {/* Lesson nodes */}
      <div className="relative z-10">
        {sortedLessons.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isCurrent = currentLessonId === lesson.id;
          const isLocked = isLessonLocked(index);
          
          // Alternate sides for DNA effect
          const isLeftSide = index % 2 === 0;
          
          // Determine the correct color/style based on status
          let nodeColor = "bg-slate-100 border-slate-300";
          let textColor = "text-slate-800";
          let statusIcon = null;
          
          if (isCompleted) {
            nodeColor = "bg-emerald-100 border-emerald-400";
            textColor = "text-emerald-800";
            statusIcon = (
              <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            );
          } else if (isCurrent) {
            nodeColor = "bg-blue-100 border-blue-400";
            textColor = "text-blue-800";
            statusIcon = (
              <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-blue-500 flex items-center justify-center text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
              </div>
            );
          } else if (isLocked) {
            nodeColor = "bg-slate-100 border-slate-300";
            textColor = "text-slate-400";
            statusIcon = (
              <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-slate-400 flex items-center justify-center text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
            );
          }
          
          // DNA base pair connections
          const basePairLine = (
            <div 
              className="absolute w-16 border-t-2 border-dashed border-slate-300 z-0"
              style={{
                top: '50%',
                left: isLeftSide ? '100%' : 'auto',
                right: isLeftSide ? 'auto' : '100%',
                transform: 'translateY(-50%)'
              }}
            />
          );
          
          return (
            <motion.div
              key={lesson.id}
              className={`relative mb-6 flex ${isLeftSide ? 'justify-start' : 'justify-end'}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Link 
                href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
                onClick={(e) => { if (isLocked) e.preventDefault(); }}
                className={`
                  relative
                  w-64 p-4 rounded-lg border-2 shadow-sm
                  ${nodeColor} ${textColor}
                  ${isLocked ? 'cursor-not-allowed' : 'hover:shadow-md transition-shadow'}
                  ${isCompleted || isCurrent ? 'shadow-md' : ''}
                `}
                style={{ maxWidth: '45%' }}
              >
                {statusIcon}
                
                <div className="flex items-center mb-2">
                  <div className="h-7 w-7 rounded-full flex items-center justify-center mr-2 bg-white">
                    <span className="font-bold">{index + 1}</span>
                  </div>
                  <h3 className="font-medium text-sm truncate">{lesson.title}</h3>
                </div>
                
                {lesson.description && (
                  <p className="text-xs opacity-75 line-clamp-2">{lesson.description}</p>
                )}
                
                {/* DNA connection line */}
                {basePairLine}
              </Link>
            </motion.div>
          );
        })}
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white p-2 rounded-md text-xs shadow-sm border border-slate-200 z-30">
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-emerald-500 mr-2"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
          <span>Current</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-slate-400 mr-2"></div>
          <span>Locked</span>
        </div>
      </div>
    </div>
  );
};

export default DNAView;