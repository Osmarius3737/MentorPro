import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Lock, Book } from 'lucide-react';
import { useTheme } from '../ThemeContext';
import { Link } from 'wouter';

// Types that match the course and lesson data structure
interface Lesson {
  id: number;
  title: string;
  courseId: number;
  content?: string;
  completed?: boolean;
  order?: number;
}

interface Course {
  id: number;
  title: string;
  description: string;
  authorId: string;
  lessons?: Lesson[];
}

interface GalaxyViewProps {
  course: Course;
  lessons: Lesson[];
  currentLessonId?: number;
  userProgress?: {
    completedLessons: number[];
    currentLessonId?: number;
  };
  unlockAllLessons?: boolean;
}

// Helper function to calculate planet positions in orbit
const calculateOrbitPosition = (index: number, total: number, radius: number = 180) => {
  const angle = (index / total) * Math.PI * 2;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * radius;
  return { x, y };
};

// Generate a color based on lesson difficulty or status
const getPlanetColor = (lesson: Lesson, index: number, completed?: boolean) => {
  if (completed) return 'bg-green-500';
  
  // Fallback colors based on index
  const colors = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-yellow-500',
    'bg-orange-500',
    'bg-teal-500',
    'bg-indigo-500',
    'bg-red-500'
  ];
  
  return colors[index % colors.length];
};

// Planet component representing a lesson
const Planet: React.FC<{
  lesson: Lesson;
  index: number;
  total: number;
  isCompleted: boolean;
  isLocked: boolean;
  isCurrent: boolean;
  courseId: number;
}> = ({ lesson, index, total, isCompleted, isLocked, isCurrent, courseId }) => {
  const position = calculateOrbitPosition(index, total);
  const planetColor = getPlanetColor(lesson, index, isCompleted);
  
  return (
    <Link href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}>
      <div 
        className={`absolute transition-all duration-500 ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-110'}`}
        style={{
          left: 'calc(50% + ' + position.x + 'px)',
          top: 'calc(50% + ' + position.y + 'px)',
          transform: 'translate(-50%, -50%)'
        }}
      >
        <div 
          className={`rounded-full ${planetColor} flex items-center justify-center text-white font-medium shadow-lg
            ${isCurrent ? 'ring-4 ring-yellow-300 animate-pulse' : ''}
            ${isCompleted ? 'border-2 border-green-200' : ''}
          `}
          style={{ 
            width: isCurrent ? '55px' : '45px', 
            height: isCurrent ? '55px' : '45px',
            zIndex: isCurrent ? 10 : 5
          }}
        >
          <div className="flex items-center justify-center">
            {isLocked ? (
              <Lock className="h-4 w-4" />
            ) : isCompleted ? (
              <CheckCircle className="h-5 w-5" />
            ) : (
              <span>{index + 1}</span>
            )}
          </div>
        </div>
        
        <div 
          className={`absolute top-full mt-2 text-center text-sm font-medium w-24 left-1/2 transform -translate-x-1/2 
            ${isLocked ? 'text-gray-400' : isCurrent ? 'text-primary' : 'text-gray-700'}`}
        >
          {lesson.title}
        </div>
      </div>
    </Link>
  );
};

// Star/Sun in the center of the galaxy
const CenterStar: React.FC<{ courseTitle: string }> = ({ courseTitle }) => {
  return (
    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
      <div className="relative">
        <div className="w-24 h-24 rounded-full bg-gradient-to-r from-yellow-300 to-yellow-500 animate-pulse shadow-xl flex items-center justify-center">
          <div className="text-white font-bold text-lg">
            <Book className="h-8 w-8" />
          </div>
        </div>
        <div className="absolute top-full mt-3 text-center w-full">
          <h3 className="font-semibold text-gray-800">{courseTitle}</h3>
        </div>
      </div>
    </div>
  );
};

// Orbit rings
const OrbitRings: React.FC<{ count: number }> = ({ count }) => {
  return (
    <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2">
      {[...Array(count)].map((_, index) => (
        <div 
          key={index}
          className="absolute rounded-full border border-gray-200"
          style={{ 
            width: `${(index + 1) * 120}px`, 
            height: `${(index + 1) * 120}px`,
            left: `-${((index + 1) * 120) / 2}px`,
            top: `-${((index + 1) * 120) / 2}px`
          }}
        ></div>
      ))}
    </div>
  );
};

export const GalaxyView: React.FC<GalaxyViewProps> = ({ 
  course, 
  lessons, 
  currentLessonId, 
  userProgress = { completedLessons: [] }, 
  unlockAllLessons = false 
}) => {
  const { userPreferences } = useTheme();
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [animationEnabled] = useState(true);
  
  useEffect(() => {
    setCompletedLessons(userProgress.completedLessons || []);
  }, [userProgress]);
  
  // Determine progress percentage
  const progressPercentage = lessons.length > 0 
    ? (completedLessons.length / lessons.length) * 100 
    : 0;

  // Sort lessons by their order property if available
  const sortedLessons = [...lessons].sort((a, b) => {
    if (a.order !== undefined && b.order !== undefined) {
      return a.order - b.order;
    }
    return a.id - b.id; // Fallback to ID-based sorting
  });
  
  return (
    <div className="bg-gradient-to-b from-indigo-50 via-purple-50 to-blue-50 rounded-xl p-4 md:p-6 mb-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">{course.title} Galaxy</h2>
          <p className="text-gray-600 text-sm">Navigate through the cosmic learning path</p>
        </div>
        
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="py-1">
            {completedLessons.length} / {lessons.length} Completed
          </Badge>
          <div className="w-32">
            <Progress value={progressPercentage} className="h-2" />
          </div>
        </div>
      </div>
      
      <div className="relative" style={{ height: '500px' }}>
        {/* Background stars effect */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(50)].map((_, index) => (
            <div 
              key={index}
              className="absolute bg-white rounded-full"
              style={{
                width: `${Math.random() * 2 + 1}px`,
                height: `${Math.random() * 2 + 1}px`,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                opacity: Math.random() * 0.8 + 0.2,
                animation: `twinkle ${Math.random() * 5 + 3}s infinite alternate`
              }}
            ></div>
          ))}
        </div>
        
        {/* Orbit rings */}
        <OrbitRings count={Math.min(3, Math.ceil(sortedLessons.length / 4))} />
        
        {/* Center star (course) */}
        <CenterStar courseTitle={course.title} />
        
        {/* Planets (lessons) */}
        {sortedLessons.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isLocked = !unlockAllLessons && index > 0 && !completedLessons.includes(sortedLessons[index - 1]?.id);
          const isCurrent = currentLessonId === lesson.id;
          
          return (
            <Planet 
              key={lesson.id}
              lesson={lesson}
              index={index}
              total={sortedLessons.length}
              isCompleted={isCompleted}
              isLocked={isLocked}
              isCurrent={isCurrent}
              courseId={course.id}
            />
          );
        })}
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes twinkle {
          0% { opacity: 0.2; }
          100% { opacity: 0.8; }
        }
      `}} />
    </div>
  );
};

export default GalaxyView;