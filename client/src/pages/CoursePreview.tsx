import { useState, useEffect } from 'react';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import ModernCourseCard from '@/components/ModernCourseCard';
import ModernLessonCard from '@/components/ModernLessonCard';
import { useToast } from '@/hooks/use-toast';

import { 
  BookOpen, 
  Star, 
  MessageCircle,
  Activity,
  ChevronRight,
  Heart,
  UserRound,
  PlusCircle,
  Share2
} from 'lucide-react';

// Sample course data
const mockCourses = [
  {
    id: 1,
    title: "Learn Biology Fast",
    description: "A comprehensive course on biology fundamentals for beginners",
    authorId: "bio_witch",
    categoryId: 6, // Health & Wellness
    thumbnail: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
    enrollmentCount: 1253,
    rating: 4.8,
    createdAt: new Date("2023-04-15").toISOString(),
    updatedAt: new Date("2023-05-22").toISOString(),
    difficulty: "beginner",
    estimatedDuration: 3,
    price: 0,
    topic: "Understand how your body works",
    includes: "Quizzes included",
    category: { id: 6, name: "Health & Wellness", description: "", icon: "", color: "" }
  },
  {
    id: 2,
    title: "Master JavaScript Essentials",
    description: "Build a strong foundation in modern JavaScript programming",
    authorId: "js_ninja",
    categoryId: 2, // Programming
    thumbnail: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
    enrollmentCount: 3421,
    rating: 4.9,
    createdAt: new Date("2023-06-10").toISOString(),
    updatedAt: new Date("2023-07-05").toISOString(),
    difficulty: "intermediate",
    estimatedDuration: 8,
    price: 0,
    topic: "Code like a pro",
    includes: "Projects included",
    category: { id: 2, name: "Programming", description: "", icon: "", color: "" }
  },
  {
    id: 3,
    title: "Mindfulness Meditation Basics",
    description: "Learn how to reduce stress and improve focus through meditation",
    authorId: "zen_master",
    categoryId: 6, // Health & Wellness
    thumbnail: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300",
    enrollmentCount: 892,
    rating: 4.7,
    createdAt: new Date("2023-07-22").toISOString(),
    updatedAt: new Date("2023-08-15").toISOString(),
    difficulty: "beginner",
    estimatedDuration: 2,
    price: 0,
    topic: "Find your inner peace",
    includes: "Audio guided sessions",
    category: { id: 6, name: "Health & Wellness", description: "", icon: "", color: "" }
  }
];

// Sample lesson data
const mockLessons = [
  {
    id: 1,
    title: "DNA & RNA",
    content: "Learn how cells copy themselves and transmit genetic information. This lesson covers the fundamental structures of DNA and RNA, how they work together, and their role in protein synthesis. You'll explore the basic building blocks of life and understand how genetic information is stored and transmitted.\n\nWe'll also discuss how mutations can occur and their potential effects on organisms.",
    courseId: 1,
    order: 1,
    duration: 5,
    hasQuiz: true,
    hasAudio: true,
    hasVideo: true,
    conceptImage: "https://images.unsplash.com/photo-1581093458791-9d1aaa6bba95?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
  },
  {
    id: 2,
    title: "Cell Structure",
    content: "Explore the different parts of the cell and their functions. In this lesson, we'll examine the organelles that make up eukaryotic cells and understand how they work together to keep the cell functioning. You'll learn about the cell membrane, nucleus, mitochondria, endoplasmic reticulum, and more.",
    courseId: 1,
    order: 2,
    duration: 7,
    hasQuiz: true,
    hasAudio: false,
    hasVideo: true,
    conceptImage: "https://images.unsplash.com/photo-1579154392429-20e8b9227496?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
  },
  {
    id: 3,
    title: "Intro to Functions",
    content: "Understand how JavaScript functions work and how to use them. This lesson covers function declarations, expressions, arrow functions, and more. You'll learn how to write clean, reusable code through proper function design.",
    courseId: 2,
    order: 1,
    duration: 8,
    hasQuiz: true,
    hasAudio: false,
    hasVideo: true,
    conceptImage: "https://images.unsplash.com/photo-1555099962-4199c345e5dd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
  }
];

// User comments for social proof
const userComments = [
  { id: 1, user: "alex_dev", text: "This made mitosis make sense 💀", courseId: 1 },
  { id: 2, user: "bio_student", text: "Super helpful visuals!", courseId: 1 },
  { id: 3, user: "js_beginner", text: "Finally get how closures work", courseId: 2 },
  { id: 4, user: "code_ninja", text: "Best JavaScript course ever 🚀", courseId: 2 },
  { id: 5, user: "mindful_me", text: "Life changing practice", courseId: 3 }
];

const CoursePreview = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('courses');
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);

  // Filter lessons by selected course
  const filteredLessons = selectedCourse 
    ? mockLessons.filter(lesson => lesson.courseId === selectedCourse)
    : mockLessons.filter(lesson => lesson.courseId === mockCourses[0].id);

  // Get course by ID
  const getCourseById = (id: number) => {
    return mockCourses.find(course => course.id === id);
  };

  const handleSaveCourse = () => {
    toast({
      title: "Course saved",
      description: "This course has been added to your saved items",
    });
  };

  const handleLikeCourse = () => {
    toast({
      title: "Liked!",
      description: "You've liked this course",
    });
  };

  const handleAddToStreak = () => {
    toast({
      title: "Added to streak",
      description: "This lesson has been added to your daily streak",
    });
  };
  
  const handleSelectCourse = (courseId: number) => {
    setSelectedCourse(courseId);
    
    // Get course name
    const course = getCourseById(courseId);
    
    toast({
      title: `Showing lessons for ${course?.title}`,
      description: `${filteredLessons.length} lessons available`,
    });
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Modern Course Experience</h1>
          <p className="text-muted-foreground mt-1">
            TikTok and Instagram inspired learning experience
          </p>
        </div>
        
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab} className="w-full md:w-auto">
          <TabsList className="grid grid-cols-2 w-full md:w-[400px]">
            <TabsTrigger value="courses" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              <span>Courses</span>
            </TabsTrigger>
            <TabsTrigger value="lessons" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              <span>Lessons</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <TabsContent value="courses" className="mt-0">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockCourses.map(course => (
            <div key={course.id} className="course-container">
              <ModernCourseCard 
                course={course}
                authorName={course.authorId} 
                lessonCount={mockLessons.filter(l => l.courseId === course.id).length}
                onSave={handleSaveCourse}
                onLike={handleLikeCourse}
              />
              
              {/* Comment section */}
              <div className="mt-3 bg-background/80 backdrop-blur-sm rounded-lg p-3 border border-border/40">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-medium flex items-center gap-1.5">
                    <MessageCircle className="h-3.5 w-3.5" /> 
                    <span>What people are saying</span>
                  </h4>
                  <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                    View all
                  </Button>
                </div>
                <div className="space-y-2">
                  {userComments
                    .filter(comment => comment.courseId === course.id)
                    .slice(0, 2)
                    .map(comment => (
                      <div key={comment.id} className="flex items-start gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium flex-shrink-0">
                          {comment.user.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-medium">@{comment.user}</span>
                            <span className="text-xs text-muted-foreground">• just now</span>
                          </div>
                          <p className="text-sm">{comment.text}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Course preview cards - alternative horizontal scroll version */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Trending Courses</h2>
            <Button variant="ghost" size="sm" className="gap-1">
              See all <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          
          <ScrollArea className="w-full whitespace-nowrap pb-4">
            <div className="flex space-x-4">
              {mockCourses.map(course => (
                <div key={`scroll-${course.id}`} className="w-[300px] inline-block">
                  <Card className="overflow-hidden">
                    <div className="aspect-video relative">
                      <img 
                        src={course.thumbnail}
                        alt={course.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                        <div>
                          <Badge variant="outline" className="bg-background/80 backdrop-blur-sm mb-2">
                            {course.category?.name}
                          </Badge>
                          <h3 className="text-lg font-semibold text-white">{course.title}</h3>
                          <div className="flex items-center gap-1 mt-1">
                            <div className="w-5 h-5 rounded-full bg-primary/80 flex items-center justify-center text-[10px] font-medium text-white">
                              {course.authorId.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-xs text-white/90">@{course.authorId}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Activity className="h-3 w-3" />
                          <span>{course.enrollmentCount.toLocaleString()} enrolled</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-medium">{course.rating}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <Button 
                          size="sm" 
                          className="h-8 text-xs px-3"
                          onClick={() => handleSelectCourse(course.id)}
                        >
                          View Lessons
                        </Button>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Heart className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      </TabsContent>

      <TabsContent value="lessons" className="mt-0">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>Course Lessons</span>
                <Badge>{filteredLessons.length}</Badge>
              </div>
              
              <div className="flex items-center">
                {mockCourses.map(course => (
                  <Button 
                    key={course.id}
                    variant={selectedCourse === course.id ? "default" : "ghost"}
                    size="sm"
                    className="text-xs"
                    onClick={() => handleSelectCourse(course.id)}
                  >
                    {course.title.split(' ')[0]}
                  </Button>
                ))}
              </div>
            </CardTitle>
            <CardDescription>
              Swipe-friendly, mobile-first lesson cards with interactive elements
            </CardDescription>
          </CardHeader>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredLessons.map(lesson => (
            <ModernLessonCard
              key={lesson.id}
              lesson={lesson}
              courseId={lesson.courseId}
              onAddToStreak={handleAddToStreak}
            />
          ))}
        </div>
        
        <div className="mt-10">
          <Separator className="my-6" />
          
          <h2 className="text-xl font-semibold mb-4">Featured Learning Path</h2>
          
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Biology Essentials</CardTitle>
                  <CardDescription className="mt-1">
                    Complete all lessons to earn a certificate
                  </CardDescription>
                </div>
                <Button size="sm" className="gap-1">
                  <PlusCircle className="h-4 w-4" />
                  <span>Join path</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockLessons
                  .filter(lesson => lesson.courseId === 1)
                  .map((lesson, index) => (
                    <div key={`path-${lesson.id}`} className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium flex-shrink-0">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-medium">{lesson.title}</h4>
                        <p className="text-xs text-muted-foreground">{lesson.duration} min</p>
                      </div>
                      <Button variant="outline" size="sm" className="h-8 gap-1">
                        <BookOpen className="h-3 w-3" />
                        <span>Start</span>
                      </Button>
                    </div>
                  ))}
                
                {/* Placeholder for more lessons */}
                <div className="flex items-center gap-3 opacity-60">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium flex-shrink-0">
                    3
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium">Cellular Respiration</h4>
                    <p className="text-xs text-muted-foreground">Coming soon</p>
                  </div>
                  <Button variant="outline" size="sm" className="h-8" disabled>
                    <span>Locked</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </div>
  );
};

export default CoursePreview;