
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  FileText, 
  CheckCircle, 
  Lock, 
  Clock,
  Star,
  Users
} from 'lucide-react';
import { Course, Lesson } from '@/types';

interface LessonCircleProps {
  lesson: Lesson;
  index: number;
  isUnlocked: boolean;
  isCompleted: boolean;
  isPreview: boolean;
  onClick: () => void;
}

const LessonCircle: React.FC<LessonCircleProps> = ({ 
  lesson, 
  index, 
  isUnlocked, 
  isCompleted, 
  isPreview,
  onClick 
}) => {
  const getIcon = () => {
    if (isCompleted) return <CheckCircle className="h-6 w-6 text-white" />;
    if (!isUnlocked) return <Lock className="h-4 w-4 text-gray-400" />;
    
    // Determine icon based on content type or lesson number
    const icons = [
      <Play className="h-5 w-5" />,
      <FileText className="h-5 w-5" />,
      <Star className="h-5 w-5" />,
    ];
    return icons[index % icons.length];
  };

  const getCircleStyle = () => {
    if (isCompleted) return "bg-green-500 border-green-600 shadow-green-200";
    if (isUnlocked || isPreview) return "bg-blue-500 border-blue-600 shadow-blue-200 hover:bg-blue-600";
    return "bg-gray-300 border-gray-400";
  };

  return (
    <div className="flex flex-col items-center group">
      <div
        className={`
          w-16 h-16 rounded-full border-4 flex items-center justify-center
          cursor-pointer transition-all duration-300 shadow-lg
          ${getCircleStyle()}
          ${(isUnlocked || isPreview) ? 'hover:scale-110 hover:shadow-xl' : 'cursor-not-allowed'}
        `}
        onClick={isUnlocked || isPreview ? onClick : undefined}
      >
        {getIcon()}
      </div>
      
      {/* Lesson Title on Hover */}
      <div className="mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <div className="bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
          {lesson.title}
        </div>
      </div>
      
      {/* Connection Line to Next Lesson */}
      <div className="w-1 h-12 bg-gray-300 mt-2 last:hidden" />
    </div>
  );
};

interface CoursePathPreviewProps {
  course: Course;
  lessons: Lesson[];
  isEnrolled: boolean;
  onEnroll: () => void;
  onLessonClick: (lesson: Lesson, isPreview: boolean) => void;
}

const CoursePathPreview: React.FC<CoursePathPreviewProps> = ({
  course,
  lessons,
  isEnrolled,
  onEnroll,
  onLessonClick
}) => {
  const [showFullPath, setShowFullPath] = useState(false);
  
  // Sort lessons by order
  const sortedLessons = [...lessons].sort((a, b) => (a.order || 0) - (b.order || 0));
  
  // Determine preview lessons (first 2 for non-enrolled users)
  const previewCount = isEnrolled ? sortedLessons.length : 2;
  const visibleLessons = showFullPath || isEnrolled 
    ? sortedLessons 
    : sortedLessons.slice(0, Math.min(5, sortedLessons.length));

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardContent className="p-6">
        {/* Course Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold mb-2">{course.title}</h2>
          <p className="text-gray-600 mb-4">{course.description}</p>
          
          <div className="flex justify-center gap-4 mb-4">
            <Badge variant="outline" className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {course.enrollmentCount || 0} students
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {course.estimatedTime || 'Self-paced'}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              {course.rating || 5}/5
            </Badge>
          </div>

          {!isEnrolled && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-sm text-blue-800">
                📖 Preview the first {Math.min(2, sortedLessons.length)} lessons • Full access after enrollment
              </p>
            </div>
          )}
        </div>

        {/* Lesson Path */}
        <div className="flex flex-col items-center space-y-0 max-h-96 overflow-y-auto">
          {visibleLessons.map((lesson, index) => {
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
                onClick={() => onLessonClick(lesson, isPreview)}
              />
            );
          })}
          
          {/* Show More Lessons Button */}
          {!isEnrolled && !showFullPath && sortedLessons.length > 5 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowFullPath(true)}
              className="mt-4"
            >
              Show {sortedLessons.length - 5} more lessons
            </Button>
          )}
        </div>

        {/* Enrollment CTA */}
        {!isEnrolled && (
          <div className="text-center mt-8">
            <Button 
              onClick={onEnroll}
              size="lg"
              className="px-8 py-3 text-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
            >
              Enroll Now {course.price ? `($${course.price})` : '(Free)'}
            </Button>
            <p className="text-xs text-gray-500 mt-2">
              Full access to all {sortedLessons.length} lessons
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CoursePathPreview;
