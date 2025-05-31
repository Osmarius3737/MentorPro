import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
  lessonTheme?: string;
}

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

interface DNAHelixProps {
  course: Course;
  lessons: Lesson[];
  onLessonClick: (lessonId: number) => void;
}

interface NucleotidePairProps {
  lesson: Lesson;
  position: number;
  totalLessons: number;
  onClick: () => void;
  isCompleted?: boolean;
  isLocked?: boolean;
}

const basePairs = [
  ['A', 'T'], ['T', 'A'], ['C', 'G'], ['G', 'C']
];

const nucleotideColors = {
  A: 'from-red-400 to-red-600',
  T: 'from-blue-400 to-blue-600', 
  C: 'from-yellow-400 to-yellow-600',
  G: 'from-green-400 to-green-600'
};

const NucleotidePair = ({ lesson, position, totalLessons, onClick, isCompleted = false, isLocked = false }: NucleotidePairProps) => {
  const pairIndex = position % basePairs.length;
  const [leftBase, rightBase] = basePairs[pairIndex];
  
  // Calculate helix positions to match backbone
  const angle = (position / (totalLessons - 1)) * 720; // Two full rotations
  const helixRadius = 60;
  const verticalSpacing = 80;
  const yPos = position * verticalSpacing + 50;
  
  // Left strand position
  const leftX = 200 + Math.cos((angle * Math.PI) / 180) * helixRadius;
  
  // Right strand position (180 degrees offset)
  const rightX = 200 + Math.cos(((angle + 180) * Math.PI) / 180) * helixRadius;

  return (
    <div className="absolute inset-0 flex justify-center">
      <div className="relative w-[400px]">
        <motion.div
          className="absolute"
          style={{
            top: `${yPos}px`,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: position * 0.1 }}
        >
          {/* Connecting bond between nucleotides */}
          <motion.div
            className="absolute h-0.5 bg-gradient-to-r from-cyan-400/60 via-white/40 to-cyan-400/60 rounded-full z-10"
            style={{
              width: `${Math.abs(rightX - leftX)}px`,
              left: `${Math.min(leftX, rightX)}px`,
              top: '20px',
            }}
            whileHover={{ scale: 1.1, opacity: 0.8 }}
          />
          
          {/* Left nucleotide */}
          <motion.div
            className={`absolute w-10 h-10 rounded-full bg-gradient-to-br ${nucleotideColors[leftBase as keyof typeof nucleotideColors]} cursor-pointer shadow-lg border-2 border-white/30 z-20`}
            style={{
              left: `${leftX - 20}px`,
            }}
            onClick={onClick}
            whileHover={{ scale: 1.2, boxShadow: '0 0 20px rgba(6, 182, 212, 0.6)' }}
            whileTap={{ scale: 0.9 }}
          >
            <div className="flex items-center justify-center h-full text-white font-bold text-sm">
              {leftBase}
            </div>
            {isCompleted && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
            )}
            {isLocked && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-gray-400 rounded"></div>
              </div>
            )}
          </motion.div>
          
          {/* Right nucleotide */}
          <motion.div
            className={`absolute w-10 h-10 rounded-full bg-gradient-to-br ${nucleotideColors[rightBase as keyof typeof nucleotideColors]} cursor-pointer shadow-lg border-2 border-white/30 z-20`}
            style={{
              left: `${rightX - 20}px`,
            }}
            onClick={onClick}
            whileHover={{ scale: 1.2, boxShadow: '0 0 20px rgba(6, 182, 212, 0.6)' }}
            whileTap={{ scale: 0.9 }}
          >
            <div className="flex items-center justify-center h-full text-white font-bold text-sm">
              {rightBase}
            </div>
            {isCompleted && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border border-white"></div>
            )}
            {isLocked && (
              <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                <div className="w-3 h-3 bg-gray-400 rounded"></div>
              </div>
            )}
          </motion.div>
          
          {/* Lesson title */}
          <motion.div
            className="absolute top-14 text-center"
            style={{
              left: `${(leftX + rightX) / 2 - 50}px`,
              width: '100px',
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: position * 0.1 + 0.5 }}
          >
            <div className="bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap max-w-full truncate">
              {lesson.title}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

const MolecularBackground = () => {
  const molecules = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 5
  }));

  return (
    <div className="absolute inset-0 overflow-hidden">
      {molecules.map(molecule => (
        <motion.div
          key={molecule.id}
          className="absolute bg-emerald-300/30 rounded-full"
          style={{
            left: `${molecule.x}%`,
            top: `${molecule.y}%`,
            width: `${molecule.size}px`,
            height: `${molecule.size}px`,
          }}
          animate={{
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            delay: molecule.delay,
          }}
        />
      ))}
    </div>
  );
};

const HelixBackbone = ({ lessons }: { lessons: Lesson[] }) => {
  const helixRadius = 60;
  const verticalSpacing = 80;
  const containerWidth = 400;
  
  // Generate more points for smoother curves
  const numPoints = Math.max(lessons.length * 6, 30);
  const leftPoints = [];
  const rightPoints = [];
  
  for (let i = 0; i < numPoints; i++) {
    const progress = i / (numPoints - 1);
    const angle = progress * 720; // Two full rotations
    const yPos = progress * (lessons.length * verticalSpacing) + 50;
    
    const leftX = 200 + Math.cos((angle * Math.PI) / 180) * helixRadius;
    const rightX = 200 + Math.cos(((angle + 180) * Math.PI) / 180) * helixRadius;
    
    leftPoints.push({ x: leftX, y: yPos });
    rightPoints.push({ x: rightX, y: yPos });
  }

  // Create smooth curves using cubic bezier
  const createSmoothPath = (points: { x: number; y: number }[]) => {
    if (points.length < 2) return '';
    
    let path = `M ${points[0].x} ${points[0].y}`;
    
    for (let i = 1; i < points.length; i++) {
      const current = points[i];
      const previous = points[i - 1];
      
      // Control points for smooth curve
      const cpx1 = previous.x + (current.x - previous.x) * 0.25;
      const cpy1 = previous.y + (current.y - previous.y) * 0.25;
      const cpx2 = previous.x + (current.x - previous.x) * 0.75;
      const cpy2 = previous.y + (current.y - previous.y) * 0.75;
      
      path += ` C ${cpx1} ${cpy1} ${cpx2} ${cpy2} ${current.x} ${current.y}`;
    }
    
    return path;
  };

  const leftPath = createSmoothPath(leftPoints);
  const rightPath = createSmoothPath(rightPoints);

  return (
    <div className="absolute inset-0 pointer-events-none flex justify-center">
      <svg width={containerWidth} height="100%" className="overflow-visible">
        <defs>
          <linearGradient id="helixGradientLeft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(6, 182, 212, 0.7)" />
            <stop offset="50%" stopColor="rgba(20, 184, 166, 0.5)" />
            <stop offset="100%" stopColor="rgba(34, 197, 94, 0.7)" />
          </linearGradient>
          <linearGradient id="helixGradientRight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(34, 197, 94, 0.7)" />
            <stop offset="50%" stopColor="rgba(20, 184, 166, 0.5)" />
            <stop offset="100%" stopColor="rgba(6, 182, 212, 0.7)" />
          </linearGradient>
        </defs>
        
        <motion.path
          d={leftPath}
          stroke="url(#helixGradientLeft)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2, delay: 0.5 }}
        />
        
        <motion.path
          d={rightPath}
          stroke="url(#helixGradientRight)"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 2, delay: 0.7 }}
        />
      </svg>
    </div>
  );
};

export default function DNAHelix({ course, lessons, onLessonClick }: DNAHelixProps) {
  const [hoveredLesson, setHoveredLesson] = useState<number | null>(null);
  
  const completedLessons = 0; // TODO: Get from user progress
  const progressPercentage = (completedLessons / lessons.length) * 100;
  
  const containerHeight = Math.max(lessons.length * 80 + 200, 600);

  return (
    <div 
      className="relative w-full bg-transparent overflow-hidden rounded-lg"
      style={{ height: `${containerHeight}px` }}
    >
      {/* Molecular background */}
      <MolecularBackground />
      
      {/* Helix backbone */}
      <HelixBackbone lessons={lessons} />
      
      {/* Nucleotide pairs (lessons) */}
      {lessons.map((lesson, index) => (
        <NucleotidePair
          key={lesson.id}
          lesson={lesson}
          position={index}
          totalLessons={lessons.length}
          onClick={() => onLessonClick(lesson.id)}
          isCompleted={false} // TODO: Get from user progress
          isLocked={index > 0 && false} // TODO: Implement unlock logic
        />
      ))}
    </div>
  );
}