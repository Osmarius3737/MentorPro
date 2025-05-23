import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'wouter';
import { motion } from 'framer-motion';
import '../styles/path.css';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  BookOpen, 
  Check, 
  ChevronRight, 
  Clock, 
  FileText, 
  Lock, 
  Play, 
  Video,
  CheckCircle,
  HelpCircle,
  PenTool,
  Code,
  Image,
  Puzzle,
  ArrowRight
} from 'lucide-react';

// Define types for lessons
interface Lesson {
  id: number;
  title: string;
  description?: string;
  order: number;
  duration?: number; // in minutes
  content?: any;
  completed?: boolean;
  locked?: boolean;
  type?: string; // video, text, quiz, etc.
}

interface User {
  id: string;
  displayName: string;
  avatar?: string;
}

interface Course {
  id: number;
  title: string;
  description: string;
  author: User;
}

// Main component
const PathBasedLessonView: React.FC<{
  courseId: number;
  currentLessonId?: number;
  lessons: Lesson[];
  course: Course;
  onLessonSelect?: (lessonId: number) => void;
}> = ({ courseId, currentLessonId, lessons, course, onLessonSelect }) => {
  const [, navigate] = useLocation();
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [completedLessons, setCompletedLessons] = useState<number[]>([]);
  const [animatingPath, setAnimatingPath] = useState<boolean>(false);
  
  // Sort lessons by order
  const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);
  
  // Find the current lesson index
  const currentIndex = currentLessonId 
    ? sortedLessons.findIndex(l => l.id === currentLessonId)
    : 0;
  
  // Set the current lesson
  useEffect(() => {
    if (currentLessonId) {
      const lesson = sortedLessons.find(l => l.id === currentLessonId) || null;
      setCurrentLesson(lesson);
    } else if (sortedLessons.length > 0) {
      setCurrentLesson(sortedLessons[0]);
    }
  }, [currentLessonId, sortedLessons]);
  
  // Determine next lesson
  const nextLesson = currentIndex < sortedLessons.length - 1 
    ? sortedLessons[currentIndex + 1] 
    : null;
  
  // Mock function for demo - in real app, this would come from API
  const isLessonCompleted = (lessonId: number) => {
    return completedLessons.includes(lessonId);
  };
  
  // Determine if a lesson should be locked
  const isLessonLocked = (index: number) => {
    if (index === 0) return false; // First lesson is never locked
    
    // A lesson is locked if the previous lesson is not completed
    const previousIndex = index - 1;
    return previousIndex >= 0 && !isLessonCompleted(sortedLessons[previousIndex].id);
  };
  
  // Mock function for demo - in real app, this would call API
  const markLessonComplete = (lessonId: number) => {
    if (!completedLessons.includes(lessonId)) {
      setCompletedLessons([...completedLessons, lessonId]);
    }
  };
  
  // Handle lesson selection
  const handleLessonSelect = (lessonId: number, locked: boolean) => {
    if (locked) return; // Don't allow selecting locked lessons
    
    if (onLessonSelect) {
      onLessonSelect(lessonId);
    } else {
      navigate(`/courses/${courseId}/lessons/${lessonId}`);
    }
    
    // Animate the path to the selected lesson
    setAnimatingPath(true);
    setTimeout(() => {
      setAnimatingPath(false);
    }, 1000);
  };
  
  // Determine lesson icon based on type
  const getLessonIcon = (lesson: Lesson) => {
    const type = lesson.type || 'text';
    
    switch (type) {
      case 'video':
        return <Video size={16} />;
      case 'quiz':
        return <HelpCircle size={16} />;
      case 'project':
        return <PenTool size={16} />;
      case 'code':
        return <Code size={16} />;
      case 'image':
        return <Image size={16} />;
      case 'interactive':
        return <Puzzle size={16} />;
      default:
        return <FileText size={16} />;
    }
  };
  
  // Calculate overall course progress
  const calculateProgress = () => {
    if (lessons.length === 0) return 0;
    return (completedLessons.length / lessons.length) * 100;
  };

  return (
    <div className="lesson-path-container">
      {/* Course Overview header */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex justify-between items-center">
            <div>
              {course.title}
              <span className="ml-2">
                <Badge variant="outline" className="ml-2">
                  {lessons.length} {lessons.length === 1 ? 'lesson' : 'lessons'}
                </Badge>
              </span>
            </div>
            <div>
              <Button 
                variant="ghost" 
                size="sm" 
                asChild
              >
                <Link href={`/courses/${courseId}`}>
                  Back to Course
                </Link>
              </Button>
            </div>
          </CardTitle>
          <CardDescription>{course.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <Avatar className="h-8 w-8 mr-2">
                <AvatarImage src={course.author.avatar} alt={course.author.displayName} />
                <AvatarFallback>{course.author.displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <div className="text-sm font-medium">{course.author.displayName}</div>
                <div className="text-xs text-muted-foreground">Instructor</div>
              </div>
            </div>
            <div className="flex items-center">
              <BookOpen className="h-4 w-4 mr-1" />
              <span className="text-sm font-medium">{completedLessons.length}/{lessons.length} complete</span>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Progress</span>
              <span>{Math.round(calculateProgress())}%</span>
            </div>
            <Progress value={calculateProgress()} className="h-2" />
          </div>
        </CardContent>
      </Card>
      
      {/* Learning Path Visualization */}
      <div className="learning-path-visualization mb-8 relative">
        <div className="path-container relative py-4">
          {/* Path line */}
          <div className="absolute top-0 bottom-0 left-[40px] w-1 bg-gray-200" />
          
          {/* Render lessons as nodes in the path */}
          {sortedLessons.map((lesson, index) => {
            const isCompleted = isLessonCompleted(lesson.id);
            const isLocked = isLessonLocked(index);
            const isCurrent = currentLesson?.id === lesson.id;
            
            let nodeColor = 'bg-gray-200 border-gray-300'; // Default for locked
            if (isCompleted) {
              nodeColor = 'bg-green-100 border-green-500';
            } else if (isCurrent) {
              nodeColor = 'bg-blue-100 border-blue-500';
            } else if (!isLocked) {
              nodeColor = 'bg-white border-gray-300 hover:border-blue-500';
            }
            
            // Calculate if we should animate the connection to this node
            const shouldAnimateConnection = animatingPath && 
              (isCurrent || 
               (currentLesson && sortedLessons.findIndex(l => l.id === currentLesson.id) < index));
            
            return (
              <div key={lesson.id} className="relative z-10 mb-6">
                {/* Animated connection line to previous node */}
                {index > 0 && (
                  <motion.div 
                    className="absolute top-0 left-[40px] w-1 bg-blue-500"
                    style={{ 
                      height: '24px', 
                      top: '-24px',
                      transformOrigin: 'top',
                    }}
                    initial={{ scaleY: 0 }}
                    animate={{ 
                      scaleY: shouldAnimateConnection ? 1 : 0,
                    }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  />
                )}
                
                <div 
                  className={`relative flex items-start ${isCurrent ? 'animate-pulse-light' : ''}`}
                  onClick={() => handleLessonSelect(lesson.id, isLocked)}
                >
                  {/* Node circle */}
                  <div 
                    className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center border-2 ${nodeColor} ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    {isCompleted ? (
                      <Check className="h-5 w-5 text-green-600" />
                    ) : isLocked ? (
                      <Lock className="h-5 w-5 text-gray-400" />
                    ) : (
                      getLessonIcon(lesson)
                    )}
                  </div>
                  
                  {/* Lesson content */}
                  <div className={`ml-4 ${isLocked ? 'opacity-60' : ''}`}>
                    <div className="flex items-center">
                      <h3 className={`text-base font-medium ${isCurrent ? 'text-blue-700' : ''}`}>
                        {lesson.title}
                      </h3>
                      {lesson.duration && (
                        <span className="ml-2 flex items-center text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          {lesson.duration} min
                        </span>
                      )}
                      {isLocked && (
                        <Badge variant="outline" className="ml-2">
                          <Lock className="h-3 w-3 mr-1" />
                          Locked
                        </Badge>
                      )}
                      {isCurrent && (
                        <Badge variant="secondary" className="ml-2">Current</Badge>
                      )}
                    </div>
                    {lesson.description && (
                      <p className="text-sm text-gray-600 mt-1">{lesson.description}</p>
                    )}
                    
                    {/* Action button */}
                    <div className="mt-2">
                      {isCompleted ? (
                        <Button size="sm" variant="outline" className="text-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed
                        </Button>
                      ) : isCurrent ? (
                        <Button size="sm" onClick={() => markLessonComplete(lesson.id)}>
                          <Check className="h-3 w-3 mr-1" />
                          Mark as Complete
                        </Button>
                      ) : !isLocked ? (
                        <Button size="sm" variant="outline">
                          <Play className="h-3 w-3 mr-1" />
                          Start Lesson
                        </Button>
                      ) : (
                        <Button size="sm" variant="outline" disabled>
                          <Lock className="h-3 w-3 mr-1" />
                          Complete previous lessons
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Current Lesson Preview */}
      {currentLesson && (
        <Card>
          <CardHeader>
            <CardTitle>
              {currentLesson.title}
            </CardTitle>
            <CardDescription>
              {currentLesson.description || "Start this lesson to continue your learning journey"}
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-between">
            <div>
              {currentLesson.duration && (
                <div className="flex items-center text-sm text-gray-500">
                  <Clock className="h-4 w-4 mr-1" />
                  Estimated time: {currentLesson.duration} minutes
                </div>
              )}
            </div>
            <div className="flex space-x-2">
              <Button 
                onClick={() => handleLessonSelect(currentLesson.id, false)}
              >
                <Play className="h-4 w-4 mr-2" />
                Start Lesson
              </Button>
              
              {nextLesson && !isLessonLocked(sortedLessons.findIndex(l => l.id === nextLesson.id)) && (
                <Button 
                  variant="outline"
                  onClick={() => handleLessonSelect(nextLesson.id, false)}
                >
                  Next Lesson
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </CardFooter>
        </Card>
      )}
      
      {/* Styling is handled through CSS classes */}
    </div>
  );
};

export default PathBasedLessonView;