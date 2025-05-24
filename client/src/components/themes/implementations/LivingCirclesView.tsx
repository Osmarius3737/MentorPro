import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

interface LivingCirclesViewProps {
  lessons: any[];
  courseId: number;
  completedLessons?: number[];
  currentLessonId?: number;
}

const LivingCirclesView: React.FC<LivingCirclesViewProps> = ({
  lessons,
  courseId,
  completedLessons = [],
  currentLessonId
}) => {
  const { highContrast, animations } = useTheme();
  const sortedLessons = useMemo(() => [...lessons].sort((a, b) => a.id - b.id), [lessons]);
  
  // Assign emotional reactions to lessons based on their status
  const getLessonEmotionData = (lesson: any, index: number) => {
    const isCompleted = completedLessons.includes(lesson.id);
    const isCurrent = currentLessonId === lesson.id;
    const isFirst = index === 0;
    const isLast = index === sortedLessons.length - 1;
    
    // Generate a random completion status for the emotional reactions
    // In a real app, this would be based on actual user performance data
    const randomCompletionStatus = Math.floor(Math.random() * 4);
    
    if (isCompleted) {
      // For completed lessons, show different reactions based on simulated performance
      switch (randomCompletionStatus) {
        case 0: // Passed on first try
          return {
            emoji: '😊',
            color: 'bg-green-500',
            animation: 'bounce',
            tooltip: 'Completed on first try!'
          };
        case 1: // Multiple attempts
          return {
            emoji: '🧐',
            color: 'bg-yellow-500',
            animation: 'pulse',
            tooltip: 'Completed after multiple attempts'
          };
        case 2: // AI assistance used
          return {
            emoji: '🤯',
            color: 'bg-purple-500',
            animation: 'wiggle',
            tooltip: 'Used AI assistance to complete'
          };
        default: // Generic completion
          return {
            emoji: '😎',
            color: 'bg-blue-500',
            animation: 'pulse',
            tooltip: 'Lesson completed!'
          };
      }
    } else if (isCurrent) {
      return {
        emoji: '🤔',
        color: 'bg-indigo-500',
        animation: 'pulse',
        tooltip: 'Currently working on this'
      };
    } else if (index > 0 && !completedLessons.includes(sortedLessons[index - 1].id)) {
      return {
        emoji: '🔒',
        color: 'bg-gray-500',
        animation: 'none',
        tooltip: 'Locked - complete previous lessons first'
      };
    } else if (isFirst && !isCompleted) {
      return {
        emoji: '👋',
        color: 'bg-teal-500',
        animation: 'wave',
        tooltip: 'Start here!'
      };
    } else if (isLast) {
      return {
        emoji: '🏆',
        color: 'bg-amber-500',
        animation: 'rotate',
        tooltip: 'Final lesson'
      };
    } else {
      // Regular unlocked lessons
      return {
        emoji: '👀',
        color: 'bg-blue-400',
        animation: 'none',
        tooltip: 'Ready to start'
      };
    }
  };
  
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
        minHeight: '500px',
        borderRadius: '1rem',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        padding: '2rem',
        overflow: 'hidden'
      }}
    >
      {/* Abstract background elements */}
      <div className="absolute inset-0 overflow-hidden opacity-20">
        {Array.from({ length: 8 }).map((_, i) => (
          <div 
            key={`shape-${i}`}
            className="absolute rounded-full"
            style={{
              width: `${Math.random() * 300 + 100}px`,
              height: `${Math.random() * 300 + 100}px`,
              backgroundColor: `hsl(${Math.random() * 360}, 70%, 80%)`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              transform: 'translate(-50%, -50%)',
              opacity: 0.3,
            }}
          />
        ))}
      </div>
      
      {/* Lesson circles */}
      <div className="relative z-10">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-wrap justify-center">
            {sortedLessons.map((lesson, index) => {
              const emotionData = getLessonEmotionData(lesson, index);
              const isLocked = isLessonLocked(index);
              
              // CSS animations
              let animationClass = '';
              if (animations) {
                switch (emotionData.animation) {
                  case 'bounce':
                    animationClass = 'animate-bounce';
                    break;
                  case 'pulse':
                    animationClass = 'animate-pulse';
                    break;
                  case 'wiggle':
                    animationClass = 'animate-wiggle';
                    break;
                  case 'wave':
                    animationClass = 'animate-wave';
                    break;
                  case 'rotate':
                    animationClass = 'animate-spin-slow';
                    break;
                }
              }
              
              return (
                <div key={lesson.id} className="m-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="relative"
                  >
                    <Link
                      href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
                      onClick={(e) => { if (isLocked) e.preventDefault(); }}
                      className={`block relative ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                    >
                      <div 
                        className={`
                          w-24 h-24 rounded-full flex items-center justify-center
                          text-white font-bold text-xl relative
                          transition-all duration-300 
                          ${emotionData.color} 
                          ${animationClass}
                          hover:shadow-lg
                          group
                        `}
                      >
                        <span>{index + 1}</span>
                        
                        {/* Emotion reaction that appears on hover */}
                        <div 
                          className="
                            absolute w-full h-full rounded-full
                            flex items-center justify-center
                            bg-black bg-opacity-40 backdrop-blur-sm
                            opacity-0 group-hover:opacity-100
                            transition-opacity duration-300
                            text-4xl
                          "
                        >
                          {emotionData.emoji}
                        </div>
                      </div>
                      
                      {/* Tooltip */}
                      <div className="
                        absolute left-1/2 -bottom-12 transform -translate-x-1/2
                        bg-white p-2 rounded shadow-md text-xs
                        w-40 text-center
                        opacity-0 group-hover:opacity-100
                        transition-opacity duration-300
                        pointer-events-none
                        z-30
                      ">
                        <div className="font-medium mb-1 truncate">{lesson.title}</div>
                        <div className="text-gray-600">{emotionData.tooltip}</div>
                      </div>
                      
                      {/* Lesson title below the circle */}
                      <div className="mt-2 text-center w-24 text-xs font-medium truncate">
                        {lesson.title}
                      </div>
                    </Link>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white p-3 rounded-lg shadow-md text-xs z-20">
        <h4 className="font-bold mb-2">Lesson Emotions</h4>
        <div className="space-y-2">
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white mr-2">😊</div>
            <span>Completed on first try</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-yellow-500 flex items-center justify-center text-white mr-2">🧐</div>
            <span>Multiple attempts needed</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center text-white mr-2">🤯</div>
            <span>AI assistance used</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 h-6 rounded-full bg-gray-500 flex items-center justify-center text-white mr-2">🔒</div>
            <span>Locked lesson</span>
          </div>
        </div>
      </div>
      
      {/* Add CSS keyframes animations */}
      <style jsx global>{`
        @keyframes wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-10deg); }
          75% { transform: rotate(10deg); }
        }
        
        @keyframes wave {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-15deg); }
          75% { transform: rotate(15deg); }
        }
        
        .animate-wiggle {
          animation: wiggle 1s ease-in-out infinite;
        }
        
        .animate-wave {
          animation: wave 1.5s ease-in-out infinite;
          transform-origin: bottom center;
        }
        
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default LivingCirclesView;