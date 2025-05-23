import { useState, useEffect } from 'react';
import { useRoute, useLocation, Link } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/components/AuthProvider';
import { useQuery } from '@tanstack/react-query';
import AIDifficultyAdjuster from '@/components/ai-tools/AIDifficultyAdjuster';
import {
  ArrowLeft,
  Sparkles,
  Brain,
  CheckCircle,
  AlertCircle,
  HelpCircle
} from 'lucide-react';

const AIContentAdjuster = () => {
  // Get route parameters
  const [matchEditRoute, editParams] = useRoute('/courses/:courseId/lessons/:lessonId/ai-adjuster');
  
  const courseId = matchEditRoute ? parseInt(editParams.courseId) : null;
  const lessonId = matchEditRoute ? parseInt(editParams.lessonId) : null;
  
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  
  // Fetch course data
  const { data: course } = useQuery({
    queryKey: ['course', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error('Failed to fetch course');
      return response.json();
    },
    enabled: !!courseId,
  });

  // Fetch lesson data
  const { data: lesson, isLoading: isLessonLoading } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      const response = await fetch(`/api/lessons/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson');
      return response.json();
    },
    enabled: !!lessonId,
  });

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please log in to use this feature.",
        variant: "destructive",
      });
      navigate('/auth');
    }
  }, [isAuthenticated, toast, navigate]);

  // Extract lesson content as text
  const getLessonTextContent = () => {
    if (!lesson || !lesson.content) return '';
    
    let textContent = '';
    
    try {
      if (typeof lesson.content === 'string') {
        return lesson.content;
      }
      
      // Handle modern block-based content
      if (lesson.content.blocks && Array.isArray(lesson.content.blocks)) {
        textContent = lesson.content.blocks
          .filter((block: any) => block.type === 'text' || block.type === 'quiz' || block.type === 'flashcards')
          .map((block: any) => {
            if (block.type === 'text') return block.content.text;
            if (block.type === 'quiz') return `Question: ${block.content.question}\nOptions: ${block.content.options.map((o: any) => o.text).join(', ')}\nExplanation: ${block.content.explanation}`;
            if (block.type === 'flashcards') return block.content.cards.map((c: any) => `${c.front} - ${c.back}`).join('\n');
            return '';
          })
          .join('\n\n');
      } else {
        // Handle legacy content format
        textContent = JSON.stringify(lesson.content);
      }
    } catch (e) {
      console.error("Error parsing lesson content:", e);
      return "Error extracting content";
    }
    
    return textContent || "No text content found";
  };

  // Handler for content changes
  const handleContentChange = async (newContent: string) => {
    if (!lesson || !lessonId) return;
    
    try {
      // Create updated lesson content
      let updatedContent;
      
      if (lesson.content && lesson.content.blocks && Array.isArray(lesson.content.blocks)) {
        // Update the first text block with the new content
        const blocks = [...lesson.content.blocks];
        const textBlockIndex = blocks.findIndex((block: any) => block.type === 'text');
        
        if (textBlockIndex >= 0) {
          blocks[textBlockIndex] = {
            ...blocks[textBlockIndex],
            content: { ...blocks[textBlockIndex].content, text: newContent }
          };
        } else {
          // If no text block exists, create one
          blocks.push({
            id: `block_${Date.now()}`,
            type: 'text',
            content: { text: newContent },
            order: blocks.length
          });
        }
        
        updatedContent = { ...lesson.content, blocks };
      } else {
        // Legacy content format, just replace with new content
        updatedContent = { text: newContent };
      }
      
      // Update the lesson
      await fetch(`/api/lessons/${lessonId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...lesson,
          content: updatedContent
        }),
      });
      
      toast({
        title: "Content Updated",
        description: "Lesson content has been adjusted successfully.",
      });
      
      // Return to lesson editor
      navigate(`/courses/${courseId}/edit-lesson/${lessonId}`);
      
    } catch (error) {
      console.error("Error updating lesson content:", error);
      toast({
        title: "Update Failed",
        description: "There was an error updating the lesson content.",
        variant: "destructive",
      });
    }
  };

  if (isLessonLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          <span className="ml-2">Loading lesson details...</span>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card>
          <CardContent className="pt-6 flex flex-col items-center">
            <AlertCircle className="h-16 w-16 text-red-500 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Lesson Not Found</h1>
            <p className="text-gray-600 mb-6">
              We couldn't find the lesson you're looking for. It may have been deleted or moved.
            </p>
            <Button asChild>
              <Link href="/courses">Return to Courses</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">AI Content Difficulty Adjuster</h1>
          <p className="text-gray-500 mt-1">
            Analyze and optimize lesson content for your target audience
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/courses/${courseId}/edit-lesson/${lessonId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lesson Editor
          </Link>
        </Button>
      </div>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="mr-2 h-5 w-5 text-purple-500" />
            AI-Powered Content Analysis
          </CardTitle>
          <CardDescription>
            Use artificial intelligence to analyze and adjust the difficulty level of your lesson content
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium">Lesson Information</h3>
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <p className="text-sm font-medium text-gray-500">Course</p>
                  <p>{course?.title || 'Loading...'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Lesson</p>
                  <p>{lesson?.title || 'Loading...'}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Current Difficulty</p>
                  <p className="capitalize">{course?.level || 'intermediate'}</p>
                </div>
              </div>
            </div>
            
            <AIDifficultyAdjuster 
              content={getLessonTextContent()} 
              contentType="mixed"
              onContentChange={handleContentChange}
              currentDifficulty={course?.level || 'intermediate'}
            />
          </div>
        </CardContent>
        <CardFooter>
          <div className="flex items-center text-sm text-gray-500">
            <Brain className="inline-block mr-1 h-4 w-4" />
            <span>Powered by AI to help optimize your educational content</span>
          </div>
        </CardFooter>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <HelpCircle className="mr-2 h-5 w-5" />
            How to Use the Content Difficulty Adjuster
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-2 mt-0.5">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">Analyze Your Content</h3>
                <p className="text-sm text-gray-600">The AI will determine the current difficulty level of your lesson content and provide recommendations for improvement.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-2 mt-0.5">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">Select Target Difficulty</h3>
                <p className="text-sm text-gray-600">Choose whether you want your content to be beginner-friendly, intermediate, or advanced.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-2 mt-0.5">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">Adjust Content Automatically</h3>
                <p className="text-sm text-gray-600">The AI will rewrite your content to match the target difficulty level while preserving the core learning objectives.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-2 mt-0.5">
                <CheckCircle className="h-4 w-4 text-primary" />
              </div>
              <div>
                <h3 className="font-medium">Review and Apply Changes</h3>
                <p className="text-sm text-gray-600">After reviewing the suggested changes, you can apply them directly to your lesson with a single click.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIContentAdjuster;