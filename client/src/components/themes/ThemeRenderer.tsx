import React from 'react';
import { useTheme } from './ThemeContext';
import GalaxyView from './implementations/GalaxyView';

// Default/Classic view (standard grid layout)
const ClassicView: React.FC<any> = ({ course, lessons, currentLessonId, userProgress, unlockAllLessons }) => {
  // Calculate completed lessons
  const completedLessons = userProgress?.completedLessons || [];
  
  // Sort lessons by their order property if available
  const sortedLessons = [...lessons].sort((a, b) => {
    if (a.order !== undefined && b.order !== undefined) {
      return a.order - b.order;
    }
    return a.id - b.id; // Fallback to ID-based sorting
  });
  
  return (
    <div className="bg-white rounded-xl border border-border/50 p-4 md:p-6 mb-8">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-800">{course.title} Lessons</h2>
        <p className="text-gray-600 text-sm">Progress through the lessons in order</p>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
        {sortedLessons.map((lesson, index) => {
          const isCompleted = completedLessons.includes(lesson.id);
          const isLocked = !unlockAllLessons && index > 0 && !completedLessons.includes(sortedLessons[index - 1]?.id);
          const isCurrent = currentLessonId === lesson.id;
          
          return (
            <a 
              key={lesson.id}
              href={isLocked ? '#' : `/courses/${course.id}/lessons/${lesson.id}`}
              className={`
                block rounded-lg border p-3 text-center transition-all duration-200
                ${isLocked ? 'opacity-50 cursor-not-allowed bg-gray-50 border-gray-200' : 'cursor-pointer hover:shadow-md hover:scale-[1.02] border-border/50'}
                ${isCurrent ? 'ring-2 ring-primary shadow-md' : ''}
                ${isCompleted ? 'bg-green-50 border-green-200' : 'bg-white'}
              `}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <div className={`
                  w-10 h-10 mb-2 rounded-full flex items-center justify-center text-white
                  ${isCompleted ? 'bg-green-500' : isCurrent ? 'bg-primary' : 'bg-gray-500'}
                `}>
                  {isLocked ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                    </svg>
                  ) : isCompleted ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <span className={`text-sm font-medium ${isCurrent ? 'text-primary' : isLocked ? 'text-gray-400' : 'text-gray-700'}`}>
                  {lesson.title}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
};

interface ThemeRendererProps {
  course: any;
  lessons: any[];
  currentLessonId?: number;
  userProgress?: {
    completedLessons: number[];
    currentLessonId?: number;
  };
  unlockAllLessons?: boolean;
}

const ThemeRenderer: React.FC<ThemeRendererProps> = (props) => {
  const { currentTheme } = useTheme();
  
  // Render the appropriate theme component based on currentTheme
  switch (currentTheme) {
    case 'galaxy':
      return <GalaxyView {...props} />;
    case 'pixel':
      // Fallback to classic until Pixel theme is implemented
      return <ClassicView {...props} />;
    case 'dna':
      // Fallback to classic until DNA theme is implemented  
      return <ClassicView {...props} />;
    case 'classic':
    default:
      return <ClassicView {...props} />;
  }
};

export default ThemeRenderer;