import { useState, useRef, useEffect } from 'react';
import { Link } from 'wouter';
import { 
  Card, 
  CardContent,
  CardFooter
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Course } from '@/types';
import { 
  Clock, 
  BookOpen, 
  Heart, 
  Bookmark, 
  Play, 
  ChevronRight, 
  Award,
  Brain,
  Target,
  BarChart
} from 'lucide-react';

interface ModernCourseCardProps {
  course: Course;
  authorName: string;
  lessonCount?: number;
  onSave?: () => void;
  onLike?: () => void;
}

const ModernCourseCard = ({ 
  course, 
  authorName, 
  lessonCount = 0,
  onSave,
  onLike
}: ModernCourseCardProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [likes, setLikes] = useState(Math.floor(Math.random() * 2000));
  const videoRef = useRef<HTMLVideoElement>(null);

  // Demo video URL for preview (in a real app this would come from the API)
  const demoVideoUrl = 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

  const handleVideoPlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
    setLikes(isLiked ? likes - 1 : likes + 1);
    if (onLike) onLike();
  };

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSaved(!isSaved);
    if (onSave) onSave();
  };

  // Format likes count with K for thousands
  const formatLikes = (count: number) => {
    return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : count;
  };

  // Define difficulty level and corresponding color
  const difficultyLevel = course.difficulty || 'beginner';
  const difficultyColor = {
    beginner: 'bg-green-500',
    intermediate: 'bg-yellow-500',
    advanced: 'bg-red-500'
  }[difficultyLevel] || 'bg-green-500';

  // Calculate estimated duration
  const estimatedDuration = course.estimatedDuration || lessonCount * 0.5;

  return (
    <Link href={`/courses/${course.id}`}>
      <Card className="overflow-hidden border-border/40 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer">
        <div className="relative aspect-video w-full overflow-hidden group">
          {/* Video or image */}
          {course.videoPreviewUrl ? (
            <video 
              ref={videoRef}
              src={demoVideoUrl} 
              className="w-full h-full object-cover"
              loop
              muted
              playsInline
              onClick={handleVideoPlay}
            />
          ) : (
            <img 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
              src={course.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300"} 
              alt={course.title} 
            />
          )}
          
          {/* Video play button overlay */}
          <div 
            className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            onClick={handleVideoPlay}
          >
            <div className="bg-background/80 p-3 rounded-full backdrop-blur-sm shadow-md">
              <Play className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          {/* Category badge */}
          <div className="absolute top-3 left-3">
            <Badge variant="secondary" className="backdrop-blur-sm bg-background/60">
              {course.category?.name || 'Course'}
            </Badge>
          </div>
          
          {/* Difficulty badge */}
          <div className="absolute top-3 right-3">
            <div className={`${difficultyColor} text-white text-xs px-2 py-1 rounded-full uppercase font-medium`}>
              {difficultyLevel}
            </div>
          </div>
        </div>
        
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Title and author */}
            <div>
              <h3 className="text-xl font-bold">{course.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">
                by <span className="font-medium">@{authorName.replace(/\s+/g, '_').toLowerCase()}</span> ✨ | {lessonCount} lessons | {estimatedDuration}h total
              </p>
            </div>
            
            {/* Features badges */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <Brain className="h-3 w-3" /> AI-powered
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <Target className="h-3 w-3" /> {course.topic || 'Beginner friendly'}
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <BarChart className="h-3 w-3" /> {course.includes || 'Quizzes included'}
              </Badge>
            </div>
          </div>
        </CardContent>
        
        <CardFooter className="px-4 py-3 flex justify-between border-t border-border/50">
          <Button className="px-5">Start</Button>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleSave}
              className={`p-2 rounded-full hover:bg-primary/10 transition-colors ${isSaved ? 'text-primary' : 'text-muted-foreground'}`}
            >
              <Bookmark className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
            
            <button 
              onClick={handleLike}
              className="flex items-center gap-1 p-2 rounded-full hover:bg-primary/10 transition-colors"
            >
              <Heart className={`h-5 w-5 ${isLiked ? 'fill-current text-red-500' : 'text-muted-foreground'}`} />
              <span className={`text-sm font-medium ${isLiked ? 'text-red-500' : 'text-muted-foreground'}`}>
                {formatLikes(likes)}
              </span>
            </button>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
};

export default ModernCourseCard;