import { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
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
import { Input } from '@/components/ui/input';
import { useAuth } from '@/components/AuthProvider';
import { useQuery } from '@tanstack/react-query';
import DifficultyAdjuster from '@/components/ai-tools/DifficultyAdjuster';
import {
  ArrowLeft,
  Sparkles,
  Brain
} from 'lucide-react';

const AIDifficultyAdjuster = () => {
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
  const { data: lesson } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      const response = await fetch(`/api/lessons/${lessonId}`);
      if (!response.ok) throw new Error('Failed to fetch lesson');
      return response.json();
    },
    enabled: !!lessonId,
  });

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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">AI Content Difficulty Adjuster</h1>
          <p className="text-gray-500 mt-1">
            Analyze and optimize content for your target audience
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href={`/courses/${courseId}/edit-lesson/${lessonId}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Lesson Editor
          </a>
        </Button>
      </div>
      
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Sparkles className="mr-2 h-5 w-5 text-purple-500" />
            AI-Powered Content Analysis
          </CardTitle>
          <CardDescription>
            Analyze your lesson content and adjust its difficulty level to match your target audience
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
            
            <DifficultyAdjuster 
              content={getLessonTextContent()} 
              contentType="mixed"
              onContentChange={handleContentChange}
              currentDifficulty={course?.level || 'intermediate'}
            />
          </div>
        </CardContent>
        <CardFooter>
          <p className="text-sm text-gray-500">
            <Brain className="inline-block mr-1 h-4 w-4" />
            Powered by AI to help optimize your educational content
          </p>
        </CardFooter>
      </Card>
    </div>
  );
};

export default AIDifficultyAdjuster;