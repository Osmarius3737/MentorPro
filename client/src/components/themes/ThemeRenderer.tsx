import React from 'react';
import { useTheme } from '@/components/themes/ThemeContext';
import GalaxyView from './implementations/GalaxyView';
import DNAView from './implementations/DNAView';
import PixelRPGView from './implementations/PixelRPGView';
import LivingCirclesView from './implementations/LivingCirclesView';
import RiverOfCirclesView from './implementations/RiverOfCirclesView';
import GardenView from './implementations/GardenView';
import { Lesson } from '@/types';
import { Card, CardContent } from '@/components/ui/card';

interface ThemeRendererProps {
  course: any;
  lessons: Lesson[];
  currentLessonId?: number;
  userProgress?: {
    completedLessons: number[];
    currentLessonId?: number;
  };
  unlockAllLessons?: boolean;
}

const ThemeRenderer: React.FC<ThemeRendererProps> = ({
  course,
  lessons,
  currentLessonId,
  userProgress,
  unlockAllLessons = false
}) => {
  const { theme: userTheme } = useTheme();
  
  // Don't render if no lessons or course
  if (!lessons?.length || !course?.id) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          No lessons found for this course.
        </CardContent>
      </Card>
    );
  }
  
  const completedLessons = userProgress?.completedLessons || [];
  const currentLesson = currentLessonId || userProgress?.currentLessonId;
  
  // Use the course's theme if available, otherwise fall back to user's theme preference
  const activeTheme = course.theme || userTheme;
  
  // Choose theme implementation based on selected theme
  const renderThemeView = () => {
    switch (activeTheme) {
      case 'galaxy':
        return (
          <GalaxyView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
          />
        );
      case 'dna':
        return (
          <DNAView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
          />
        );
      case 'pixelrpg':
        return (
          <PixelRPGView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
          />
        );
      case 'livingcircles':
        return (
          <LivingCirclesView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
          />
        );
      case 'riverofcircles':
        return (
          <RiverOfCirclesView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
          />
        );
      case 'garden':
        return (
          <GardenView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
          />
        );
      case 'standard':
        return (
          <StandardListView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
            unlockAllLessons={unlockAllLessons}
          />
        );
      default:
        // Fallback to standard view if theme not implemented
        return (
          <StandardListView
            lessons={lessons}
            courseId={course.id}
            completedLessons={completedLessons}
            currentLessonId={currentLesson}
            unlockAllLessons={unlockAllLessons}
          />
        );
    }
  };
  
  return (
    <div className="w-full theme-container">
      {renderThemeView()}
    </div>
  );
};

// Standard list view implementation
interface StandardListViewProps {
  lessons: Lesson[];
  courseId: number;
  completedLessons: number[];
  currentLessonId?: number;
  unlockAllLessons?: boolean;
}

const StandardListView: React.FC<StandardListViewProps> = ({
  lessons,
  courseId,
  completedLessons,
  currentLessonId,
  unlockAllLessons = false
}) => {
  const { highContrast } = useTheme();
  const sortedLessons = [...lessons].sort((a, b) => a.id - b.id);
  
  return (
    <div className={`space-y-3 p-3 ${highContrast ? 'high-contrast' : ''}`}>
      {sortedLessons.map((lesson, index) => {
        const isCompleted = completedLessons.includes(lesson.id);
        const isCurrent = lesson.id === currentLessonId;
        const isLocked = !unlockAllLessons && index > 0 && !completedLessons.includes(sortedLessons[index - 1].id);
        
        let itemClasses = 'p-3 rounded-md flex items-center';
        
        if (isCompleted) {
          itemClasses += ' bg-primary/10 border-l-4 border-primary';
        } else if (isCurrent) {
          itemClasses += ' bg-primary/5 border-l-4 border-primary';
        } else if (isLocked) {
          itemClasses += ' bg-muted/80 border-l-4 border-muted-foreground/20 opacity-70';
        } else {
          itemClasses += ' bg-card border-l-4 border-muted-foreground/20';
        }
        
        return (
          <a 
            key={lesson.id}
            href={isLocked ? '#' : `/courses/${courseId}/lessons/${lesson.id}`}
            className={`${itemClasses} ${isLocked ? 'cursor-not-allowed' : 'hover:bg-primary/5 transition-colors'}`}
          >
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center mr-3">
              {isCompleted ? (
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="text-primary"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              ) : (
                <span className="text-primary font-medium">{index + 1}</span>
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium text-foreground line-clamp-1">{lesson.title}</h3>
              {/* Safely handle optional description field */}
              {lesson && lesson.description ? (
                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{lesson.description}</p>
              ) : null}
            </div>
            {isLocked && (
              <div className="ml-auto">
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  width="16" 
                  height="16" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  className="text-muted-foreground"
                >
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </div>
            )}
          </a>
        );
      })}
    </div>
  );
};

export default ThemeRenderer;