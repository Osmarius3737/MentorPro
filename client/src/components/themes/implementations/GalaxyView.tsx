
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
  const [positions, setPositions] = useState<{[key: number]: {x: number, y: number, size: number, type: string, planetId?: number}}>({}); 
  const [comets, setComets] = useState<Array<{id: string, x: number, y: number, angle: number}>>([]);
  const sortedLessons = useMemo(() => [...lessons].sort((a, b) => a.id - b.id), [lessons]);
  
  // Group lessons into modules (planets) - every 4-5 lessons form a planet
  const planetGroups = useMemo(() => {
    const groups: any[][] = [];
    const lessonsPerPlanet = 4;
    
    for (let i = 0; i < sortedLessons.length; i += lessonsPerPlanet) {
      groups.push(sortedLessons.slice(i, i + lessonsPerPlanet));
    }
    return groups;
  }, [sortedLessons]);

  // Generate cosmic positions
  useEffect(() => {
    const newPositions: {[key: number]: {x: number, y: number, size: number, type: string, planetId?: number}} = {};
    
    // Center of the galaxy
    const centerX = 50;
    const centerY = 50;
    
    planetGroups.forEach((planetLessons, planetIndex) => {
      // Planet position - arranged in a loose spiral
      const planetAngle = (planetIndex * Math.PI * 2) / planetGroups.length + (planetIndex * 0.5);
      const planetDistance = 15 + (planetIndex * 8); // Increasing distance from center
      const planetX = centerX + planetDistance * Math.cos(planetAngle);
      const planetY = centerY + planetDistance * Math.sin(planetAngle);
      
      // First lesson in group becomes the planet
      if (planetLessons.length > 0) {
        const planetLesson = planetLessons[0];
        const isCompleted = completedLessons.includes(planetLesson.id);
        const isCurrent = currentLessonId === planetLesson.id;
        
        newPositions[planetLesson.id] = {
          x: planetX,
          y: planetY,
          size: isCurrent ? 2.2 : isCompleted ? 1.8 : 1.5,
          type: 'planet',
          planetId: planetIndex
        };
        
        // Remaining lessons in group become moons orbiting the planet
        planetLessons.slice(1).forEach((moonLesson, moonIndex) => {
          const moonAngle = (moonIndex * Math.PI * 2) / (planetLessons.length - 1);
          const moonDistance = 8 + (moonIndex * 2); // Distance from planet
          const moonX = planetX + moonDistance * Math.cos(moonAngle);
          const moonY = planetY + moonDistance * Math.sin(moonAngle);
          
          const moonCompleted = completedLessons.includes(moonLesson.id);
          const moonCurrent = currentLessonId === moonLesson.id;
          
          newPositions[moonLesson.id] = {
            x: Math.max(5, Math.min(95, moonX)), // Keep within bounds
            y: Math.max(5, Math.min(95, moonY)),
            size: moonCurrent ? 1.3 : moonCompleted ? 1.1 : 0.8,
            type: 'moon',
            planetId: planetIndex
          };
        });
      }
    });
    
    setPositions(newPositions);
    
    // Generate comets (bonus challenges) - moving elements
    const newComets = Array.from({ length: 3 }, (_, i) => ({
      id: `comet-${i}`,
      x: Math.random() * 100,
      y: Math.random() * 100,
      angle: Math.random() * Math.PI * 2
    }));
    setComets(newComets);
  }, [planetGroups, completedLessons, currentLessonId]);

  // Animate comets
  useEffect(() => {
    if (!animations) return;
    
    const interval = setInterval(() => {
      setComets(prev => prev.map(comet => ({
        ...comet,
        x: (comet.x + Math.cos(comet.angle) * 0.5) % 100,
        y: (comet.y + Math.sin(comet.angle) * 0.3) % 100,
        angle: comet.angle + 0.01
      })));
    }, 100);
    
    return () => clearInterval(interval);
  }, [animations]);

  // Calculate if a lesson is locked
  const isLessonLocked = (lessonId: number) => {
    const lessonIndex = sortedLessons.findIndex(l => l.id === lessonId);
    if (lessonIndex === 0) return false; // First lesson is always unlocked
    
    // Previous lesson must be completed to unlock this one
    const prevLessonId = sortedLessons[lessonIndex - 1]?.id;
    return prevLessonId && !completedLessons.includes(prevLessonId);
  };

  const getPlanetColor = (planetId: number) => {
    const colors = [
      'from-blue-500 to-blue-700',
      'from-purple-500 to-purple-700', 
      'from-green-500 to-green-700',
      'from-orange-500 to-orange-700',
      'from-pink-500 to-pink-700',
      'from-cyan-500 to-cyan-700'
    ];
    return colors[planetId % colors.length];
  };

  return (
    <div 
      className={`relative w-full bg-black ${highContrast ? 'high-contrast' : ''}`}
      style={{ 
        height: '600px',
        borderRadius: '1rem',
        background: 'radial-gradient(ellipse at center, rgba(15,23,42,1) 0%, rgba(2,6,23,1) 100%)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Enhanced starfield background */}
      <div className="absolute inset-0" style={{ opacity: 0.7 }}>
        {Array.from({ length: 80 }).map((_, i) => (
          <div 
            key={`star-${i}`}
            className="absolute bg-white rounded-full"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              opacity: Math.random() * 0.9 + 0.1,
              animation: animations ? `twinkle ${Math.random() * 6 + 3}s infinite ${Math.random() * 6}s` : 'none',
              boxShadow: `0 0 ${Math.random() * 4 + 2}px rgba(255,255,255,0.5)`
            }}
          />
        ))}
      </div>

      {/* Nebula effects */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          background: `
            radial-gradient(ellipse 200px 100px at 20% 30%, rgba(123, 97, 255, 0.3), transparent),
            radial-gradient(ellipse 150px 200px at 80% 70%, rgba(255, 97, 123, 0.2), transparent),
            radial-gradient(ellipse 100px 150px at 60% 20%, rgba(97, 255, 123, 0.2), transparent)
          `
        }}
      />
      
      {/* Connection lines between planets and moons */}
      <svg 
        className="absolute inset-0 w-full h-full z-10 pointer-events-none" 
        style={{ overflow: 'visible' }}
      >
        {sortedLessons.map((lesson) => {
          const lessonPos = positions[lesson.id];
          if (!lessonPos || lessonPos.type !== 'moon') return null;
          
          // Find the planet this moon orbits
          const planetLesson = planetGroups[lessonPos.planetId!]?.[0];
          if (!planetLesson) return null;
          
          const planetPos = positions[planetLesson.id];
          if (!planetPos) return null;
          
          const isLocked = isLessonLocked(lesson.id);
          
          return (
            <line 
              key={`orbit-${lesson.id}`}
              x1={`${planetPos.x}%`}
              y1={`${planetPos.y}%`}
              x2={`${lessonPos.x}%`}
              y2={`${lessonPos.y}%`}
              stroke={isLocked ? "rgba(100, 116, 139, 0.3)" : "rgba(125, 211, 252, 0.4)"}
              strokeWidth={1}
              strokeDasharray="2 3"
              opacity={0.6}
            />
          );
        })}
      </svg>

      {/* Comets (bonus challenges) */}
      {comets.map((comet) => (
        <motion.div
          key={comet.id}
          className="absolute z-15 pointer-events-none"
          style={{
            left: `${comet.x}%`,
            top: `${comet.y}%`,
            transform: 'translate(-50%, -50%)',
          }}
          animate={{
            x: [0, 10, -5, 0],
            y: [0, -5, 10, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <div className="relative">
            {/* Comet tail */}
            <div 
              className="absolute w-8 h-1 bg-gradient-to-r from-yellow-400 to-transparent opacity-70"
              style={{
                transform: `rotate(${comet.angle + Math.PI}rad)`,
                transformOrigin: 'right center'
              }}
            />
            {/* Comet head */}
            <div className="w-3 h-3 rounded-full bg-yellow-300 shadow-lg shadow-yellow-400/50 animate-pulse" />
          </div>
        </motion.div>
      ))}
      
      {/* Lesson nodes (Planets and Moons) */}
      {sortedLessons.map((lesson, index) => {
        const isCompleted = completedLessons.includes(lesson.id);
        const isCurrent = currentLessonId === lesson.id;
        const isLocked = isLessonLocked(lesson.id);
        
        const lessonPos = positions[lesson.id];
        if (!lessonPos) return null;
        
        const { x, y, size, type, planetId } = lessonPos;
        
        // Determine styling based on type and status
        let nodeClasses = "";
        let nodeContent = (index + 1).toString();
        let planetGradient = "";
        
        if (type === 'planet') {
          planetGradient = getPlanetColor(planetId!);
          if (isCompleted) {
            nodeClasses = `bg-gradient-to-br ${planetGradient} ring-4 ring-white/30`;
            nodeContent = "✓";
          } else if (isCurrent) {
            nodeClasses = `bg-gradient-to-br ${planetGradient} ring-4 ring-yellow-400/60 animate-pulse`;
          } else if (isLocked) {
            nodeClasses = "bg-gradient-to-br from-slate-700 to-slate-800 ring-2 ring-slate-600";
            nodeContent = "🔒";
          } else {
            nodeClasses = `bg-gradient-to-br ${planetGradient} ring-2 ring-white/20`;
          }
        } else { // moon
          if (isCompleted) {
            nodeClasses = "bg-gradient-to-br from-sky-400 to-sky-600 ring-2 ring-sky-300/50";
            nodeContent = "✓";
          } else if (isCurrent) {
            nodeClasses = "bg-gradient-to-br from-indigo-400 to-indigo-600 ring-2 ring-indigo-300/70 animate-pulse";
          } else if (isLocked) {
            nodeClasses = "bg-gradient-to-br from-slate-600 to-slate-700 ring-1 ring-slate-500";
            nodeContent = "🔒";
          } else {
            nodeClasses = "bg-gradient-to-br from-slate-400 to-slate-600 ring-1 ring-slate-300/30";
          }
        }
        
        const nodeSize = type === 'planet' ? Math.max(48, 60 * size) : Math.max(32, 40 * size);
        
        return (
          <motion.div
            key={lesson.id}
            className={`absolute z-20 ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%, -50%)',
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
            whileHover={!isLocked ? { scale: 1.1 } : {}}
          >
            <Link 
              href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
              onClick={(e) => { if (isLocked) e.preventDefault(); }}
            >
              <div
                className={`${nodeClasses} flex items-center justify-center rounded-full text-white font-bold transition-all duration-300 shadow-lg`}
                style={{
                  width: `${nodeSize}px`,
                  height: `${nodeSize}px`,
                  fontSize: `${Math.max(12, nodeSize * 0.3)}px`,
                  boxShadow: type === 'planet' ? '0 0 20px rgba(255,255,255,0.2)' : '0 0 10px rgba(255,255,255,0.1)'
                }}
              >
                {nodeContent}
              </div>
              
              {/* Lesson title */}
              <div 
                className={`absolute ${type === 'planet' ? 'mt-3' : 'mt-2'} text-center w-24 -left-10 text-white/90 font-medium truncate`}
                style={{ fontSize: type === 'planet' ? '0.75rem' : '0.65rem' }}
              >
                {lesson.title}
              </div>
              
              {/* Planet type indicator */}
              {type === 'planet' && (
                <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-yellow-400 flex items-center justify-center text-[10px]">
                  🪐
                </div>
              )}
            </Link>
          </motion.div>
        );
      })}
      
      {/* Enhanced Legend */}
      <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-sm p-3 rounded-lg text-xs text-white z-30 border border-white/20">
        <div className="font-semibold mb-2 text-yellow-300">Cosmic Map of Knowledge</div>
        <div className="space-y-1">
          <div className="flex items-center">
            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 mr-2 flex items-center justify-center text-[8px]">🪐</div>
            <span>Planets (Modules)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-gradient-to-br from-sky-400 to-sky-600 mr-2 ml-0.5"></div>
            <span>Moons (Lessons)</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 rounded-full bg-yellow-300 mr-2 ml-0.5"></div>
            <span>Comets (Challenges)</span>
          </div>
        </div>
      </div>

      {/* Central galaxy core */}
      <div 
        className="absolute z-5 pointer-events-none"
        style={{
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-white to-yellow-200 opacity-80 animate-pulse shadow-lg shadow-white/50" />
      </div>
    </div>
  );
};

export default GalaxyView;
