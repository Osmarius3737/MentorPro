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
  
  // Calculate helix positions
  const angle = (position / totalLessons) * 720; // Two full rotations
  const helixRadius = 120;
  const verticalSpacing = 80;
  const yPos = position * verticalSpacing;
  
  // Left strand position
  const leftX = Math.cos((angle * Math.PI) / 180) * helixRadius;
  const leftZ = Math.sin((angle * Math.PI) / 180) * helixRadius;
  
  // Right strand position (180 degrees offset)
  const rightX = Math.cos(((angle + 180) * Math.PI) / 180) * helixRadius;
  const rightZ = Math.sin(((angle + 180) * Math.PI) / 180) * helixRadius;

  return (
    <motion.div
      className="absolute"
      style={{
        left: '50%',
        top: `${yPos + 100}px`,
        transform: 'translateX(-50%)',
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: position * 0.1 }}
    >
      {/* Connecting bond between nucleotides */}
      <motion.div
        className="absolute h-1 bg-gradient-to-r from-white/20 to-white/40 rounded-full"
        style={{
          width: `${helixRadius * 2}px`,
          left: `${leftX}px`,
          top: '20px',
          transformOrigin: 'left center',
          transform: `rotate(${Math.atan2(rightZ - leftZ, rightX - leftX) * 180 / Math.PI}deg)`,
        }}
        whileHover={{ scale: 1.1 }}
      />
      
      {/* Left nucleotide */}
      <motion.div
        className={`absolute w-10 h-10 rounded-full bg-gradient-to-br ${nucleotideColors[leftBase as keyof typeof nucleotideColors]} cursor-pointer shadow-lg border-2 border-white/20`}
        style={{
          left: `${leftX}px`,
          transform: `translateZ(${leftZ}px)`,
        }}
        onClick={onClick}
        whileHover={{ scale: 1.2, boxShadow: '0 0 20px rgba(255,255,255,0.5)' }}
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
        className={`absolute w-10 h-10 rounded-full bg-gradient-to-br ${nucleotideColors[rightBase as keyof typeof nucleotideColors]} cursor-pointer shadow-lg border-2 border-white/20`}
        style={{
          left: `${rightX}px`,
          transform: `translateZ(${rightZ}px)`,
        }}
        onClick={onClick}
        whileHover={{ scale: 1.2, boxShadow: '0 0 20px rgba(255,255,255,0.5)' }}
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
        className="absolute top-12 left-1/2 transform -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: position * 0.1 + 0.5 }}
      >
        <div className="bg-black/80 text-white px-3 py-1 rounded text-xs whitespace-nowrap max-w-32 truncate">
          {lesson.title}
        </div>
      </motion.div>
    </motion.div>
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
  const points = lessons.map((_, index) => {
    const angle = (index / lessons.length) * 720;
    const helixRadius = 120;
    const verticalSpacing = 80;
    const yPos = index * verticalSpacing + 100;
    
    const leftX = Math.cos((angle * Math.PI) / 180) * helixRadius + window.innerWidth / 2;
    const rightX = Math.cos(((angle + 180) * Math.PI) / 180) * helixRadius + window.innerWidth / 2;
    
    return { leftX, rightX, y: yPos };
  });

  const leftPath = points.map((point, index) => 
    `${index === 0 ? 'M' : 'L'} ${point.leftX} ${point.y}`
  ).join(' ');
  
  const rightPath = points.map((point, index) => 
    `${index === 0 ? 'M' : 'L'} ${point.rightX} ${point.y}`
  ).join(' ');

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none">
      <defs>
        <linearGradient id="helixGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(34, 197, 94, 0.6)" />
          <stop offset="50%" stopColor="rgba(59, 130, 246, 0.4)" />
          <stop offset="100%" stopColor="rgba(34, 197, 94, 0.6)" />
        </linearGradient>
      </defs>
      
      <motion.path
        d={leftPath}
        stroke="url(#helixGradient)"
        strokeWidth="3"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
      />
      
      <motion.path
        d={rightPath}
        stroke="url(#helixGradient)"
        strokeWidth="3"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 2, delay: 0.7 }}
      />
    </svg>
  );
};

export default function DNAHelix({ course, lessons, onLessonClick }: DNAHelixProps) {
  const [hoveredLesson, setHoveredLesson] = useState<number | null>(null);
  
  const completedLessons = 0; // TODO: Get from user progress
  const progressPercentage = (completedLessons / lessons.length) * 100;
  
  const containerHeight = Math.max(lessons.length * 80 + 200, window.innerHeight);

  return (
    <div 
      className="relative w-full bg-gradient-to-b from-emerald-950 via-teal-900 to-black overflow-hidden"
      style={{ height: `${containerHeight}px` }}
    >
      {/* Molecular background */}
      <MolecularBackground />
      
      {/* Helix backbone */}
      <HelixBackbone lessons={lessons} />
      
      {/* Course title */}
      <motion.div
        className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <h1 className="text-4xl font-bold text-white mb-2">{course.title}</h1>
        <p className="text-emerald-200 text-lg">DNA Learning Sequence</p>
        <div className="mt-4 px-4 py-2 bg-black/50 rounded-lg backdrop-blur-sm">
          <p className="text-white text-sm">Progress: {progressPercentage.toFixed(0)}% Complete</p>
        </div>
      </motion.div>
      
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