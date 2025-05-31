import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Star, Lock, CheckCircle, Play, Trophy } from 'lucide-react';

interface Lesson {
  id: number;
  title: string;
  courseId: number;
  lessonOrder: number;
  content: any;
  icon?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  categoryId: number;
}

interface GalaxyMapProps {
  course: Course;
  lessons: Lesson[];
  onLessonClick: (lessonId: number) => void;
}

interface PlanetNodeProps {
  lesson: Lesson;
  orbitIndex: number;
  totalLessons: number;
  onClick: () => void;
  isCompleted?: boolean;
  isLocked?: boolean;
}

const PlanetNode = ({ lesson, orbitIndex, totalLessons, onClick, isCompleted = false, isLocked = false }: PlanetNodeProps) => {
  const radius = 150 + (orbitIndex * 40);
  const angle = (orbitIndex / totalLessons) * 360;
  const x = Math.cos((angle - 90) * Math.PI / 180) * radius;
  const y = Math.sin((angle - 90) * Math.PI / 180) * radius;
  
  const planetColors = [
    'from-blue-400 to-blue-600',
    'from-red-400 to-red-600', 
    'from-green-400 to-green-600',
    'from-purple-400 to-purple-600',
    'from-yellow-400 to-yellow-600',
    'from-pink-400 to-pink-600',
    'from-indigo-400 to-indigo-600',
    'from-orange-400 to-orange-600'
  ];
  
  const planetColor = planetColors[orbitIndex % planetColors.length];
  
  return (
    <motion.div
      className="absolute z-10"
      style={{
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: 'translate(-50%, -50%)'
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: 1, 
        opacity: 1,
        rotate: isLocked ? 0 : 360
      }}
      transition={{ 
        delay: orbitIndex * 0.2,
        duration: 0.6,
        rotate: { duration: 20, repeat: Infinity, ease: "linear" }
      }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <motion.div
        className={`relative w-16 h-16 rounded-full bg-gradient-to-br ${planetColor} cursor-pointer shadow-lg border-2 ${
          isCompleted ? 'border-green-300 shadow-green-400/50' :
          isLocked ? 'border-gray-400 shadow-gray-400/50' :
          'border-white shadow-blue-400/50'
        }`}
        onClick={onClick}
        whileHover={{ 
          boxShadow: '0 0 20px rgba(59, 130, 246, 0.6)',
          scale: 1.05
        }}
      >
        {/* Planet surface details */}
        <div className="absolute inset-1 rounded-full bg-black/10" />
        <div className="absolute top-2 left-3 w-2 h-2 rounded-full bg-white/30" />
        <div className="absolute bottom-3 right-2 w-1 h-1 rounded-full bg-white/20" />
        
        {/* Status icon */}
        <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center">
          {isCompleted ? (
            <CheckCircle className="w-4 h-4 text-green-600" />
          ) : isLocked ? (
            <Lock className="w-3 h-3 text-gray-600" />
          ) : (
            <Play className="w-3 h-3 text-blue-600" />
          )}
        </div>
        
        {/* Lesson number */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white font-bold text-sm">{lesson.lessonOrder}</span>
        </div>
      </motion.div>
      
      {/* Planet name */}
      <motion.div 
        className="absolute top-20 left-1/2 transform -translate-x-1/2 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: orbitIndex * 0.2 + 0.3 }}
      >
        <div className="bg-black/80 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
          {lesson.title}
        </div>
      </motion.div>
    </motion.div>
  );
};

const OrbitRing = ({ radius }: { radius: number }) => (
  <motion.div
    className="absolute border border-white/20 rounded-full pointer-events-none"
    style={{
      width: radius * 2,
      height: radius * 2,
      left: '50%',
      top: '50%',
      transform: 'translate(-50%, -50%)'
    }}
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 1 }}
  />
);

const StarField = () => {
  const stars = Array.from({ length: 100 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    delay: Math.random() * 2
  }));
  
  return (
    <div className="absolute inset-0 overflow-hidden">
      {stars.map(star => (
        <motion.div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`
          }}
          animate={{ 
            opacity: [0.3, 1, 0.3],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 2 + Math.random() * 2,
            repeat: Infinity,
            delay: star.delay
          }}
        />
      ))}
    </div>
  );
};

export default function GalaxyMap({ course, lessons, onLessonClick }: GalaxyMapProps) {
  const [hoveredLesson, setHoveredLesson] = useState<number | null>(null);
  
  const completedLessons = 0; // TODO: Get from user progress
  const progressPercentage = (completedLessons / lessons.length) * 100;
  
  return (
    <div className="relative w-full h-screen bg-gradient-to-b from-indigo-950 via-purple-900 to-black overflow-hidden">
      {/* Star field background */}
      <StarField />
      
      {/* Galaxy center */}
      <motion.div
        className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="relative">
          {/* Galaxy core */}
          <motion.div
            className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-200 via-orange-400 to-red-500 shadow-2xl"
            animate={{ 
              boxShadow: [
                '0 0 40px rgba(251, 191, 36, 0.8)',
                '0 0 60px rgba(251, 191, 36, 1)',
                '0 0 40px rgba(251, 191, 36, 0.8)'
              ]
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Star className="w-8 h-8 text-white fill-white" />
            </div>
          </motion.div>
          
          {/* Galaxy info */}
          <motion.div
            className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <h2 className="text-white text-xl font-bold mb-2">{course.title}</h2>
            <p className="text-gray-300 text-sm mb-3 max-w-xs">{course.description}</p>
            <div className="flex items-center justify-center space-x-2">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span className="text-yellow-400 text-sm font-medium">
                {completedLessons}/{lessons.length} Planets Explored
              </span>
            </div>
            <Progress value={progressPercentage} className="w-48 mt-2" />
          </motion.div>
        </div>
      </motion.div>
      
      {/* Orbit rings */}
      {lessons.map((_, index) => (
        <OrbitRing key={index} radius={150 + (index * 40)} />
      ))}
      
      {/* Planet lessons */}
      {lessons.map((lesson, index) => (
        <PlanetNode
          key={lesson.id}
          lesson={lesson}
          orbitIndex={index}
          totalLessons={lessons.length}
          onClick={() => onLessonClick(lesson.id)}
          isCompleted={false} // TODO: Get from user progress
          isLocked={index > 0 && false} // TODO: Implement unlock logic
        />
      ))}
      
      {/* Course navigation */}
      <motion.div
        className="absolute top-6 left-6 z-30"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Card className="bg-black/50 border-white/20 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
              <span className="text-white text-sm">Galaxy Explorer Active</span>
            </div>
            <div className="mt-2 text-xs text-gray-300">
              Navigate through the cosmic learning journey
            </div>
          </CardContent>
        </Card>
      </motion.div>
      
      {/* XP and stats */}
      <motion.div
        className="absolute top-6 right-6 z-30"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1 }}
      >
        <Card className="bg-black/50 border-white/20 backdrop-blur-sm">
          <CardContent className="p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="text-white font-semibold">1,250 XP</span>
            </div>
            <Badge variant="secondary" className="bg-purple-600 text-white">
              Space Cadet
            </Badge>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}