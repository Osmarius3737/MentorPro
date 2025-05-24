import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

interface RiverOfCirclesViewProps {
  lessons: any[];
  courseId: number;
  completedLessons?: number[];
  currentLessonId?: number;
}

const RiverOfCirclesView: React.FC<RiverOfCirclesViewProps> = ({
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
        background: 'linear-gradient(to bottom, #e0f7fa, #80deea, #4dd0e1)',
        overflow: 'hidden',
        position: 'relative',
        padding: '2rem 1rem'
      }}
    >
      {/* River background */}
      <div className="absolute inset-0 z-0">
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path 
            d="M0,40 Q30,35 50,45 Q70,55 100,50 L100,100 L0,100 Z" 
            fill="#039be5" 
            opacity="0.6"
          />
          <path 
            d="M0,50 Q40,60 60,50 Q80,40 100,60 L100,100 L0,100 Z" 
            fill="#0288d1" 
            opacity="0.4"
          />
        </svg>
        
        {/* Animated waves for river flow */}
        {animations && (
          <>
            {[1, 2, 3].map((wave) => (
              <motion.div 
                key={`wave-${wave}`}
                className="absolute left-0 right-0 h-1 bg-white opacity-30"
                style={{
                  bottom: `${40 + wave * 8}%`,
                  left: '-10%',
                  width: '120%'
                }}
                animate={{
                  x: ['0%', '5%', '0%'],
                  y: [0, 3, 0]
                }}
                transition={{
                  duration: 3 + wave,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
              />
            ))}
          </>
        )}
      </div>

      {/* Lesson "stones" in the river */}
      <div className="relative z-10 mx-auto max-w-4xl flex flex-wrap justify-center">
        {sortedLessons.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isCurrent = currentLessonId === lesson.id;
          const isLocked = isLessonLocked(index);
          
          // Size variations for different types of lessons (key vs. optional)
          const isKeyLesson = index % 3 === 0; // Every third lesson is a key lesson
          const size = isKeyLesson ? 'large' : 'medium';
          
          // Visual properties based on lesson state
          let stoneColor = '';
          let textColor = 'text-slate-800';
          let stoneStyle = {};
          let waveAnimation = {};
          let nodeContent = (index + 1).toString();
          
          if (isCompleted) {
            stoneColor = 'bg-gradient-to-br from-slate-300 to-slate-400';
            stoneStyle = { boxShadow: '0 4px 12px rgba(0,0,0,0.1)' };
            nodeContent = "✓";
          } else if (isCurrent) {
            stoneColor = 'bg-gradient-to-br from-amber-200 to-amber-300';
            stoneStyle = { boxShadow: '0 4px 12px rgba(255,193,7,0.3)' };
            waveAnimation = animations ? {
              y: [0, -5, 0],
              scale: [1, 1.05, 1]
            } : {};
          } else if (isLocked) {
            stoneColor = 'bg-gradient-to-br from-slate-600 to-slate-700 opacity-70';
            textColor = 'text-slate-300';
            nodeContent = "🔒";
          } else {
            stoneColor = 'bg-gradient-to-br from-slate-100 to-slate-200';
          }
          
          // Fish motivational tutor (appears every 5 lessons)
          const showFish = (index + 1) % 5 === 0 && !isLocked;
          
          return (
            <div 
              key={lesson.id} 
              className="relative m-2"
              style={{
                zIndex: isKeyLesson ? 2 : 1
              }}
            >
              <motion.div
                animate={waveAnimation}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
              >
                <Link 
                  href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
                  onClick={(e) => { if (isLocked) e.preventDefault(); }}
                >
                  <div
                    className={`
                      ${stoneColor} ${textColor} 
                      rounded-full flex items-center justify-center
                      ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer hover:shadow-lg transition-all'}
                    `}
                    style={{
                      width: size === 'large' ? '76px' : '60px',
                      height: size === 'large' ? '76px' : '60px',
                      fontSize: size === 'large' ? '20px' : '16px',
                      fontWeight: 'bold',
                      ...stoneStyle
                    }}
                  >
                    {nodeContent}
                  </div>
                  <div 
                    className={`absolute mt-2 text-center w-20 -left-6 font-medium text-xs truncate ${textColor}`}
                    style={{
                      textShadow: '0px 1px 2px rgba(255,255,255,0.8)'
                    }}
                  >
                    {lesson.title}
                  </div>
                </Link>
              </motion.div>
              
              {/* Motivational fish tutor */}
              {showFish && (
                <motion.div 
                  className="absolute -top-10 -right-8 z-20"
                  animate={animations ? {
                    y: [0, 5, 0],
                    rotate: [0, 5, 0]
                  } : {}}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: 'easeInOut'
                  }}
                >
                  <div className="bg-gradient-to-br from-cyan-400 to-blue-500 p-2 rounded-lg text-white text-xs max-w-[120px] relative">
                    <div className="absolute bottom-0 left-4 w-3 h-3 bg-cyan-400 rotate-45 transform translate-y-1/2"></div>
                    Keep going!
                  </div>
                  <svg width="36" height="24" viewBox="0 0 36 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1">
                    <path d="M36 12C36 12 27 24 18 24C9 24 0 12 0 12C0 12 9 0 18 0C27 0 36 12 36 12Z" fill="#2196F3"/>
                    <path d="M30 12C30 12 24 20 18 20C12 20 6 12 6 12C6 12 12 4 18 4C24 4 30 12 30 12Z" fill="#BBDEFB"/>
                    <circle cx="18" cy="12" r="4" fill="#0D47A1"/>
                    <circle cx="20" cy="10" r="1.5" fill="white"/>
                  </svg>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
      
      {/* River "banks" */}
      <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-amber-700 to-amber-600 z-5"></div>
      
      {/* Legend */}
      <div className="absolute top-4 right-4 bg-white/90 p-2 rounded-md text-xs shadow-sm border border-slate-200 z-30">
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-slate-400 mr-2"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-amber-300 mr-2"></div>
          <span>Current</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-slate-600 mr-2"></div>
          <span>Locked</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 mr-2 text-xs">🪨</div>
          <span>Key Lesson</span>
        </div>
      </div>
    </div>
  );
};

export default RiverOfCirclesView;