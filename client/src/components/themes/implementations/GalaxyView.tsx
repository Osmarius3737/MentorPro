import React, { useState, useEffect, useMemo } from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import { Card } from '@/components/ui/card';
import { Link } from 'wouter';
import { motion } from 'framer-motion';

interface GalaxyViewProps {
  lessons: any[];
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
  const { highContrast, animations } = useTheme();
  const [positions, setPositions] = useState<{[key: number]: {x: number, y: number, size: number}}>({}); 
  const sortedLessons = useMemo(() => [...lessons].sort((a, b) => a.id - b.id), [lessons]);
  
  // Generate lesson positions in a spiral pattern
  useEffect(() => {
    const newPositions: {[key: number]: {x: number, y: number, size: number}} = {};
    
    // Parameters for the spiral
    const a = 15; // Controls how tightly wound the spiral is
    const centerX = 50; 
    const centerY = 50;
    
    sortedLessons.forEach((lesson, index) => {
      // Spiral equation (r = a*theta)
      const theta = index * 0.8; // Angle in radians
      const r = a * theta; // Distance from center
      
      // Convert polar to cartesian coordinates
      const x = centerX + r * Math.cos(theta);
      const y = centerY + r * Math.sin(theta);
      
      // Size variation
      const completedSize = completedLessons.includes(lesson.id) ? 1.2 : 1;
      const currentSize = currentLessonId === lesson.id ? 1.4 : 1;
      let size = Math.max(completedSize, currentSize);
      
      // Decrease size slightly as we move outward (for aesthetic)
      size *= Math.max(0.8, 1 - (index * 0.05));
      
      newPositions[lesson.id] = { 
        x, 
        y, 
        size 
      };
    });
    
    setPositions(newPositions);
  }, [sortedLessons, completedLessons, currentLessonId]);

  // Calculate if a lesson is locked
  const isLessonLocked = (index: number) => {
    if (index === 0) return false; // First lesson is always unlocked
    
    // Previous lesson must be completed to unlock this one
    const prevLessonId = sortedLessons[index - 1]?.id;
    return prevLessonId && !completedLessons.includes(prevLessonId);
  };

  return (
    <div 
      className={`relative w-full bg-black ${highContrast ? 'high-contrast' : ''}`}
      style={{ 
        height: '500px',
        borderRadius: '1rem',
        background: 'radial-gradient(ellipse at center, rgba(15,23,42,1) 0%, rgba(2,6,23,1) 100%)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Stars background */}
      <div className="absolute inset-0" style={{ opacity: 0.5 }}>
        {Array.from({ length: 50 }).map((_, i) => (
          <div 
            key={`star-${i}`}
            className="absolute bg-white rounded-full"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 2 + 1}px`,
              height: `${Math.random() * 2 + 1}px`,
              opacity: Math.random() * 0.8 + 0.2,
              animation: animations ? `twinkle ${Math.random() * 4 + 2}s infinite ${Math.random() * 4}s` : 'none'
            }}
          />
        ))}
      </div>
      
      {/* Connection lines between lessons */}
      <svg 
        className="absolute inset-0 w-full h-full z-10 pointer-events-none" 
        style={{ overflow: 'visible' }}
      >
        {sortedLessons.map((lesson, index) => {
          if (index === 0) return null; // Skip first lesson
          
          const prevLesson = sortedLessons[index - 1];
          if (!prevLesson || !positions[lesson.id] || !positions[prevLesson.id]) return null;
          
          const start = positions[prevLesson.id];
          const end = positions[lesson.id];
          const isLocked = isLessonLocked(index);
          
          return (
            <line 
              key={`line-${lesson.id}`}
              x1={`${start.x}%`}
              y1={`${start.y}%`}
              x2={`${end.x}%`}
              y2={`${end.y}%`}
              stroke={isLocked ? "rgba(100, 116, 139, 0.4)" : "rgba(125, 211, 252, 0.6)"}
              strokeWidth={isLocked ? 1 : 2}
              strokeDasharray={isLocked ? "4 2" : "none"}
            />
          );
        })}
      </svg>
      
      {/* Lesson nodes */}
      {sortedLessons.map((lesson, index) => {
        const isCompleted = completedLessons.includes(lesson.id);
        const isCurrent = currentLessonId === lesson.id;
        const isLocked = isLessonLocked(index);
        
        if (!positions[lesson.id]) return null;
        const { x, y, size } = positions[lesson.id];
        
        // Determine the correct color/style based on status
        let nodeColor = "bg-slate-700";
        let nodeRing = "ring-slate-600";
        let textColor = "text-slate-200";
        let nodeContent = (index + 1).toString();
        
        if (isCompleted) {
          nodeColor = "bg-sky-600";
          nodeRing = "ring-sky-400";
          textColor = "text-white";
          nodeContent = "✓";
        } else if (isCurrent) {
          nodeColor = "bg-indigo-600";
          nodeRing = "ring-indigo-400 ring-offset-2 ring-offset-indigo-100";
          textColor = "text-white";
        } else if (isLocked) {
          nodeColor = "bg-slate-800";
          nodeRing = "ring-slate-700";
          textColor = "text-slate-400";
          nodeContent = "🔒";
        }
        
        return (
          <motion.div
            key={lesson.id}
            className={`absolute z-20 ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            initial={{ scale: 0 }}
            animate={{ scale: size }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <Link 
              href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
              onClick={(e) => { if (isLocked) e.preventDefault(); }}
            >
              <div
                className={`
                  ${nodeColor} ${nodeRing} ${textColor}
                  flex items-center justify-center rounded-full ring-2
                  ${isCompleted || isCurrent ? 'shadow-lg' : ''}
                  ${isCurrent ? 'animate-pulse' : ''}
                  transition-all duration-300
                `}
                style={{
                  width: `${Math.max(36, 48 * size)}px`,
                  height: `${Math.max(36, 48 * size)}px`,
                  fontSize: `${Math.max(14, 16 * size)}px`,
                  fontWeight: 'bold'
                }}
              >
                {nodeContent}
              </div>
              <div 
                className={`absolute mt-2 text-center w-20 -left-8 ${textColor} font-medium text-xs truncate`}
              >
                {lesson.title}
              </div>
            </Link>
          </motion.div>
        );
      })}
      
      {/* Legend */}
      <div className="absolute bottom-3 right-3 bg-slate-900/80 p-2 rounded-md text-xs text-slate-300 z-30">
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-sky-600 mr-2"></div>
          <span>Completed</span>
        </div>
        <div className="flex items-center mb-1">
          <div className="w-3 h-3 rounded-full bg-indigo-600 mr-2"></div>
          <span>Current</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-slate-800 mr-2"></div>
          <span>Locked</span>
        </div>
      </div>
    </div>
  );
};

export default GalaxyView;