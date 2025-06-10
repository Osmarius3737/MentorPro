import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { 
  Card, 
  CardContent, 
  CardHeader,
  CardFooter 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Clock, Star, PlayCircle, Sparkles, Atom, BookOpen, Globe, Languages, Brain } from 'lucide-react';
import { Course } from '@/types';

interface CourseCardProps {
  course: Course;
  authorName: string;
  lessonCount?: number;
}

const CourseCard = ({ course, authorName, lessonCount = 0 }: CourseCardProps) => {
  const [, setLocation] = useLocation();
  

  
  const handleGalaxyView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Galaxy button clicked, navigating to:', `/galaxy/${course.id}`);
    setLocation(`/galaxy/${course.id}`);
  };

  const handleDNAView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('DNA button clicked, navigating to:', `/dna/${course.id}`);
    setLocation(`/dna/${course.id}`);
  };

  const handlePixelView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Pixel RPG button clicked, navigating to:', `/pixel/${course.id}`);
    setLocation(`/pixel/${course.id}`);
  };
  
  // Determine the correct URL based on course theme
  const courseUrl = course.lessonTheme === 'galaxy' ? `/galaxy/${course.id}` :
                   course.lessonTheme === 'dna' ? `/dna/${course.id}` :
                   course.lessonTheme === 'pixelrpg' ? `/pixel/${course.id}` :
                   course.lessonTheme === 'language-learning' ? `/courses/${course.id}` :
                   `/courses/${course.id}`;

  // Language learning course styling
  const isLanguageCourse = course.lessonTheme === 'language-learning';
  const languageGradient = 'from-emerald-500 via-teal-500 to-cyan-500';
  const languageBorder = 'border-emerald-200';
  const languageText = 'text-emerald-700';
  const languageIcon = 'text-emerald-600';
  
  return (
    <Link href={courseUrl}>
      <Card className={`card-hover flex flex-col overflow-hidden shadow-sm transition-all duration-300 h-full cursor-pointer backdrop-blur-sm group ${
        isLanguageCourse 
          ? `border-2 ${languageBorder} bg-gradient-to-br from-emerald-50 to-cyan-50 hover:shadow-emerald-200/50` 
          : 'border border-border/40 bg-background/80'
      }`}>
        <div className="flex-shrink-0 h-48 w-full relative group">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
          <img 
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
            src={course.thumbnail || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=600&h=300"} 
            alt={course.title} 
          />
          
          {/* Play button that appears on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
            <div className="bg-background/80 p-3 rounded-full backdrop-blur-sm shadow-md transform group-hover:scale-110 transition-transform">
              <PlayCircle className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          {/* Language Learning Badge */}
          {isLanguageCourse && (
            <div className="absolute top-3 left-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white px-3 py-1.5 rounded-full text-xs font-semibold flex items-center z-20 shadow-lg">
              <Globe className="h-3.5 w-3.5 mr-1.5" />
              Language Learning
            </div>
          )}

          {/* Rating badge */}
          {course.rating > 0 && (
            <div className={`absolute top-3 ${isLanguageCourse ? 'right-3' : 'right-3'} bg-background/80 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-medium flex items-center z-20`}>
              <Star className="h-3 w-3 text-yellow-500 fill-yellow-500 mr-1" />
              {course.rating.toFixed(1)}
            </div>
          )}
          
          {/* Price tag */}
          <div className="absolute bottom-3 left-3 z-20">
            {course.price > 0 ? (
              <div className="bg-background/80 backdrop-blur-sm px-3 py-1.5 rounded-md text-sm font-semibold flex items-center">
                {course.price}
                <Star className="h-3.5 w-3.5 text-accent ml-1" />
              </div>
            ) : (
              <div className="bg-green-500/90 backdrop-blur-sm px-3 py-1.5 rounded-md text-xs font-semibold text-white">
                Free
              </div>
            )}
          </div>
        </div>
        
        <CardContent className="flex-1 p-5 flex flex-col justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-1 text-sm text-muted-foreground mb-2">
              <User className="h-3.5 w-3.5 mr-1" />
              <p>{authorName}</p>
            </div>
            <div className="mt-2">
              <h3 className={`text-lg font-semibold line-clamp-1 transition-colors ${
                isLanguageCourse 
                  ? `${languageText} group-hover:text-emerald-800` 
                  : 'group-hover:text-primary'
              }`}>
                {course.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">
                {course.description}
              </p>
              
              {/* Language learning features indicator */}
              {isLanguageCourse && (
                <div className="flex items-center gap-2 mt-3">
                  <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-100 px-2 py-1 rounded-full">
                    <Languages className="h-3 w-3" />
                    Interactive Reading
                  </div>
                  <div className="flex items-center gap-1 text-xs text-cyan-600 bg-cyan-100 px-2 py-1 rounded-full">
                    <Brain className="h-3 w-3" />
                    Vocab Tracking
                  </div>
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="h-3.5 w-3.5 mr-1.5 text-primary/70" />
              <p>{lessonCount} lessons</p>
            </div>
            
            <div className="text-sm font-medium flex items-center">
              {course.lessonTheme === 'galaxy' ? (
                <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs px-2 py-0.5 rounded-full flex items-center">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Galaxy Course
                </span>
              ) : course.lessonTheme === 'dna' ? (
                <span className="bg-gradient-to-r from-cyan-600 to-emerald-600 text-white text-xs px-2 py-0.5 rounded-full flex items-center">
                  <Atom className="w-3 h-3 mr-1" />
                  DNA Course
                </span>
              ) : course.lessonTheme === 'pixelrpg' ? (
                <span className="bg-gradient-to-r from-yellow-600 to-orange-600 text-white text-xs px-2 py-0.5 rounded-full flex items-center">
                  ⚔️
                  RPG Quest
                </span>
              ) : (
                <span className="bg-primary/10 text-primary text-xs px-2 py-0.5 rounded-full">
                  Course
                </span>
              )}
            </div>
          </div>
          
          {/* Theme-specific action buttons */}
          <div className="mt-3">
            {course.lessonTheme === 'galaxy' ? (
              <Button
                onClick={handleGalaxyView}
                variant="outline"
                size="sm"
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white border-none hover:from-purple-700 hover:to-blue-700 transition-all duration-200"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Explore Galaxy
              </Button>
            ) : course.lessonTheme === 'dna' ? (
              <Button
                onClick={handleDNAView}
                variant="outline"
                size="sm"
                className="w-full bg-gradient-to-r from-cyan-600 to-emerald-600 text-white border-none hover:from-cyan-700 hover:to-emerald-700 transition-all duration-200"
              >
                <Atom className="w-4 h-4 mr-2" />
                Enter DNA Lab
              </Button>
            ) : course.lessonTheme === 'pixelrpg' ? (
              <Button
                onClick={handlePixelView}
                variant="outline"
                size="sm"
                className="w-full bg-gradient-to-r from-yellow-600 to-orange-600 text-white border-none hover:from-yellow-700 hover:to-orange-700 transition-all duration-200 pixel-font"
              >
                ⚔️
                Begin Quest
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="w-full border-primary/50 text-primary hover:bg-primary/10 transition-all duration-200"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                View Course
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default CourseCard;
