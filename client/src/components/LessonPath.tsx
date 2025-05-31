
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import LessonCircle from './LessonCircle';
import { Lesson } from '@/types';

export interface LessonPathProps {
  lessons: Lesson[];
  isEnrolled: boolean;
  previewCount?: number;
  theme?: 'default' | 'galaxy' | 'pixel' | 'dna';
  orientation?: 'vertical' | 'horizontal';
  showProgress?: boolean;
  onLessonClick: (lesson: Lesson, isPreview: boolean) => void;
  onLessonHover?: (lesson: Lesson) => void;
}

const LessonPath: React.FC<LessonPathProps> = ({
  lessons,
  isEnrolled,
  previewCount = 2,
  theme = 'default',
  orientation = 'vertical',
  showProgress = true,
  onLessonClick,
  onLessonHover
}) => {
  const [hoveredLesson, setHoveredLesson] = useState<Lesson | null>(null);
  
  // Sort lessons by order
  const sortedLessons = [...lessons].sort((a, b) => (a.order || 0) - (b.order || 0));
  
  // Calculate progress
  const completedLessons = 0; // TODO: Implement actual progress tracking
  const progressPercentage = sortedLessons.length > 0 ? (completedLessons / sortedLessons.length) * 100 : 0;

  const handleLessonHover = (lesson: Lesson) => {
    setHoveredLesson(lesson);
    onLessonHover?.(lesson);
  };

  const containerClass = orientation === 'horizontal' 
    ? 'flex flex-row items-center space-x-4 overflow-x-auto pb-4'
    : 'flex flex-col items-center space-y-0';

  return (
    <Card className="w-full">
      <CardContent className="p-6">
        {/* Progress Bar */}
        {showProgress && isEnrolled && (
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Course Progress</span>
              <span className="text-sm text-gray-500">{Math.round(progressPercentage)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Lesson Path */}
        <ScrollArea className={orientation === 'horizontal' ? 'w-full' : 'h-96'}>
          <div className={containerClass}>
            {sortedLessons.map((lesson, index) => {
              const isUnlocked = isEnrolled;
              const isPreview = !isEnrolled && index < previewCount;
              const isCompleted = false; // TODO: Implement progress tracking
              
              return (
                <LessonCircle
                  key={lesson.id}
                  lesson={lesson}
                  index={index}
                  isUnlocked={isUnlocked}
                  isCompleted={isCompleted}
                  isPreview={isPreview}
                  theme={theme}
                  showConnector={orientation === 'vertical'}
                  onClick={() => onLessonClick(lesson, isPreview)}
                  onHover={handleLessonHover}
                />
              );
            })}
          </div>
        </ScrollArea>

        {/* Lesson Details Panel */}
        {hoveredLesson && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
            <h4 className="font-semibold text-lg">{hoveredLesson.title}</h4>
            {hoveredLesson.description && (
              <p className="text-gray-600 mt-2">{hoveredLesson.description}</p>
            )}
            <div className="flex gap-4 mt-3 text-sm text-gray-500">
              {hoveredLesson.estimatedTime && (
                <span>⏱️ {hoveredLesson.estimatedTime}</span>
              )}
              {hoveredLesson.difficulty && (
                <span>📊 {hoveredLesson.difficulty}</span>
              )}
              {hoveredLesson.contentType && (
                <span>📄 {hoveredLesson.contentType}</span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LessonPath;
