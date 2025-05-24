import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

interface GardenViewProps {
  lessons: any[];
  courseId: number;
  completedLessons?: number[];
  currentLessonId?: number;
}

const GardenView: React.FC<GardenViewProps> = ({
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
  
  // Calculate a flower's growth stage
  const getFlowerStage = (lesson: any, index: number) => {
    const isCompleted = completedLessons.includes(lesson.id);
    const isCurrent = currentLessonId === lesson.id;
    const isLocked = isLessonLocked(index);
    
    // Calculate a time-based value for review (in a real app, this would use actual review date)
    const needsReview = isCompleted && Math.random() > 0.7; // 30% chance of needing review
    
    if (isLocked) {
      return {
        stage: 'seed',
        element: '🌱',
        size: 'text-2xl',
        color: 'text-green-700',
        tooltip: 'New lesson (locked)',
        animation: 'none'
      };
    } else if (isCompleted && needsReview) {
      return {
        stage: 'needs-review',
        element: '🥀', // Wilting flower
        size: 'text-4xl',
        color: 'text-amber-700',
        tooltip: 'Needs review',
        animation: animations ? 'animate-bounce-slow' : 'none'
      };
    } else if (isCompleted) {
      return {
        stage: 'bloomed',
        element: '🌸', // Bloomed flower
        size: 'text-4xl',
        color: 'text-pink-600',
        tooltip: 'Completed',
        animation: animations ? 'animate-sway' : 'none'
      };
    } else if (isCurrent) {
      return {
        stage: 'growing',
        element: '🌿', // Growing plant
        size: 'text-3xl',
        color: 'text-green-600',
        tooltip: 'In progress',
        animation: animations ? 'animate-pulse' : 'none'
      };
    } else {
      return {
        stage: 'sprout',
        element: '🌱', // Seed/sprout
        size: 'text-2xl',
        color: 'text-green-500',
        tooltip: 'Ready to start',
        animation: 'none'
      };
    }
  };

  // Calculate spaced repetition watering needs (simulated)
  const calculateWaterNeeds = (lesson: any, index: number) => {
    const isCompleted = completedLessons.includes(lesson.id);
    if (!isCompleted) return 0;
    
    // Simulate time since last review (0-14 days)
    const daysSinceReview = Math.floor(Math.random() * 14);
    
    // Simulate difficulty (1-5)
    const difficulty = Math.floor(Math.random() * 5) + 1;
    
    // Water calculation formula from concept: (time_since_last_review * difficulty) ** 2
    return Math.pow(daysSinceReview * difficulty, 2);
  };

  return (
    <div 
      className={`relative w-full ${highContrast ? 'high-contrast' : ''}`}
      style={{ 
        minHeight: '500px',
        borderRadius: '1rem',
        background: 'linear-gradient(to bottom, #e8f5e9 0%, #c8e6c9 100%)',
        padding: '2rem 1rem',
        overflow: 'hidden'
      }}
    >
      {/* Garden background elements */}
      <div className="absolute inset-0 z-0">
        {/* Sun */}
        <div className="absolute top-4 right-4 w-16 h-16 rounded-full bg-yellow-300 opacity-80"></div>
        
        {/* Ground/soil */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-amber-800 via-amber-700 to-transparent"></div>
        
        {/* Clouds */}
        {animations && (
          <>
            {[1, 2, 3].map((cloud) => (
              <motion.div 
                key={`cloud-${cloud}`}
                className="absolute bg-white rounded-full opacity-60"
                style={{
                  width: `${50 + cloud * 20}px`,
                  height: `${30 + cloud * 10}px`,
                  top: `${10 + cloud * 5}%`,
                  left: '-10%'
                }}
                animate={{ x: ['0%', '120%'] }}
                transition={{
                  duration: 60 + cloud * 10,
                  repeat: Infinity,
                  ease: 'linear'
                }}
              />
            ))}
          </>
        )}
      </div>
      
      {/* Garden plot - lessons as plants */}
      <div className="relative z-10 max-w-4xl mx-auto mt-12">
        <div className="flex flex-wrap justify-center">
          {sortedLessons.map((lesson, index) => {
            const flowerData = getFlowerStage(lesson, index);
            const waterNeeds = calculateWaterNeeds(lesson, index);
            const isLocked = isLessonLocked(index);
            
            // Determine if AI is watering this plant (based on water needs)
            const isBeingWatered = waterNeeds > 100 && animations;
            
            return (
              <div key={lesson.id} className="relative m-6">
                <motion.div
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative ${flowerData.animation}`}
                >
                  <Link
                    href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
                    onClick={(e) => { if (isLocked) e.preventDefault(); }}
                    className={`block relative ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'} group`}
                  >
                    {/* Plant pot */}
                    <div className="w-16 h-10 bg-gradient-to-r from-orange-600 to-orange-400 mx-auto rounded-t-3xl relative z-10">
                      {/* Soil */}
                      <div className="absolute top-2 left-1 right-1 h-3 bg-amber-900 rounded-t-lg"></div>
                    </div>
                    
                    {/* Plant/flower */}
                    <div className={`
                      absolute bottom-8 left-1/2 transform -translate-x-1/2
                      ${flowerData.size} ${flowerData.color} 
                      transition-all duration-300
                      z-20
                    `}>
                      {flowerData.element}
                    </div>
                    
                    {/* AI Watering animation */}
                    {isBeingWatered && (
                      <motion.div 
                        className="absolute -top-16 left-1/2 transform -translate-x-1/2 z-30"
                        animate={{ y: [0, 30] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'linear'
                        }}
                      >
                        <div className="text-blue-500 text-xl">💧</div>
                      </motion.div>
                    )}
                    
                    {/* AI gardener occasionally appears */}
                    {waterNeeds > 150 && animations && (
                      <motion.div 
                        className="absolute -top-10 -right-10 z-40"
                        initial={{ scale: 0, rotate: -20 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.5 }}
                      >
                        <div className="text-lg">🤖</div>
                        <div className="bg-white text-xs p-1 rounded-md shadow-md">
                          Time to review!
                        </div>
                      </motion.div>
                    )}
                    
                    {/* Lesson number and title */}
                    <div className="mt-4 text-center">
                      <div className="bg-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold mx-auto">
                        {index + 1}
                      </div>
                      <div className="mt-1 text-xs font-medium max-w-[80px] truncate mx-auto">
                        {lesson.title}
                      </div>
                    </div>
                    
                    {/* Hover tooltip */}
                    <div className="
                      absolute left-1/2 -top-16 transform -translate-x-1/2
                      bg-white p-2 rounded shadow-md text-xs
                      w-40 text-center
                      opacity-0 group-hover:opacity-100
                      transition-opacity duration-300
                      pointer-events-none
                      z-50
                    ">
                      <div className="font-medium mb-1">{lesson.title}</div>
                      <div className="text-gray-600">{flowerData.tooltip}</div>
                    </div>
                  </Link>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Legend */}
      <div className="absolute bottom-4 right-4 bg-white/90 p-3 rounded-lg shadow-md text-xs z-30">
        <h4 className="font-bold mb-2">Garden Legend</h4>
        <div className="space-y-2">
          <div className="flex items-center">
            <div className="w-6 text-xl mr-2">🌱</div>
            <span>New lesson</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 text-xl mr-2">🌿</div>
            <span>In progress</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 text-xl mr-2">🌸</div>
            <span>Completed</span>
          </div>
          <div className="flex items-center">
            <div className="w-6 text-xl mr-2">🥀</div>
            <span>Needs review</span>
          </div>
        </div>
      </div>
      
      {/* Add CSS keyframes animations */}
      <style jsx global>{`
        @keyframes sway {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-5deg); }
          75% { transform: rotate(5deg); }
        }
        
        .animate-sway {
          animation: sway 3s ease-in-out infinite;
          transform-origin: bottom center;
        }
        
        .animate-bounce-slow {
          animation: bounce 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default GardenView;