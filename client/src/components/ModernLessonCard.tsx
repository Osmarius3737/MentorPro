import { useState } from 'react';
import { Link } from 'wouter';
import { 
  Card, 
  CardContent,
  CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Clock, 
  PlusCircle, 
  PlayCircle, 
  LightbulbIcon,
  BookOpen,
  ListChecks,
  Headphones,
  ChevronRight
} from 'lucide-react';

interface Lesson {
  id: number;
  title: string;
  content: string;
  courseId: number;
  order?: number;
  duration?: number;
  hasQuiz?: boolean;
  hasAudio?: boolean;
  hasVideo?: boolean;
  conceptImage?: string;
}

interface ModernLessonCardProps {
  lesson: Lesson;
  courseId: number;
  onAddToStreak?: () => void;
}

const ModernLessonCard = ({ 
  lesson, 
  courseId,
  onAddToStreak 
}: ModernLessonCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  
  // Generate placeholder duration if not provided
  const duration = lesson.duration || Math.floor(Math.random() * 10) + 5;
  
  // Get first paragraph of content for preview
  const previewText = lesson.content
    ? lesson.content.split('\\n\\n')[0].replace(/[#*_]/g, '').substring(0, 80) + '...'
    : "Learn essential concepts in this interactive lesson";
  
  // Default lesson features if not specified
  const hasQuiz = lesson.hasQuiz !== undefined ? lesson.hasQuiz : true;
  const hasAudio = lesson.hasAudio !== undefined ? lesson.hasAudio : Math.random() > 0.5;
  const hasVideo = lesson.hasVideo !== undefined ? lesson.hasVideo : Math.random() > 0.5;

  const handleAddToStreak = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToStreak) onAddToStreak();
  };

  return (
    <Link href={`/courses/${courseId}/lessons/${lesson.id}`}>
      <Card 
        className="overflow-hidden border-border/40 hover:shadow-md transition-all duration-300 cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent className="p-4">
          <div className="flex flex-col space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <LightbulbIcon className="h-4 w-4 text-yellow-500" />
                  {lesson.title}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  "{previewText}"
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="outline" className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {duration} min
              </Badge>
              
              {hasQuiz && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <ListChecks className="h-3 w-3" /> Quiz
                </Badge>
              )}
              
              {hasAudio && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Headphones className="h-3 w-3" /> Audio
                </Badge>
              )}
              
              {hasVideo && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <PlayCircle className="h-3 w-3" /> Video
                </Badge>
              )}
            </div>
            
            {lesson.conceptImage && (
              <div className="mt-2 relative overflow-hidden rounded-md">
                <div className="aspect-video bg-muted/30 relative">
                  <img 
                    src={lesson.conceptImage} 
                    alt={`Concept for ${lesson.title}`}
                    className="w-full h-full object-cover"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-center justify-center transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
                    <PlayCircle className="h-12 w-12 text-white" />
                  </div>
                </div>
                <div className="absolute top-2 right-2">
                  <Badge className="bg-background/80 backdrop-blur-sm">
                    Preview
                  </Badge>
                </div>
              </div>
            )}
          </div>
        </CardContent>
        
        <CardFooter className="px-4 py-3 flex justify-between items-center border-t border-border/50">
          <Button className="px-6">
            Start Lesson
          </Button>
          
          <Button 
            variant="outline" 
            size="icon" 
            className="rounded-full"
            onClick={handleAddToStreak}
          >
            <PlusCircle className="h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ModernLessonCard;