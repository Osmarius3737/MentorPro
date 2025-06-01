import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Sparkles, Type, HelpCircle, Layers, Loader2 } from 'lucide-react';

interface AIContentGeneratorProps {
  lesson: any;
  onContentGenerated: (content: any, type: string) => void;
}

export default function AIContentGenerator({ lesson, onContentGenerated }: AIContentGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [contentType, setContentType] = useState<'text' | 'quiz' | 'flashcards'>('text');
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: "Missing Prompt",
        description: "Please enter a prompt to generate content.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);

    try {
      const requestData = {
        prompt: prompt.trim(),
        contentType,
        options: {
          theme: 'standard',
          style: 'educational',
          length: 'medium',
          ...(contentType === 'quiz' && {
            quizType: 'multiple-choice',
            numQuestions: 1
          }),
          ...(contentType === 'flashcards' && {
            numFlashcards: 5
          }),
          context: {
            courseTitle: 'Course',
            lessonTitle: lesson.title || 'New Lesson'
          }
        }
      };

      const response = await apiRequest('POST', '/api/ai/generate-content', requestData);
      const data = await response.json();

      if (data.content) {
        onContentGenerated(data.content, contentType);
        toast({
          title: "Content Generated",
          description: `${contentType === 'quiz' ? 'Quiz question' : contentType === 'flashcards' ? 'Flashcards' : 'Text content'} has been added to your lesson.`,
        });
        setPrompt('');
      } else {
        throw new Error('No content generated');
      }
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Failed to generate content. Please try again with a different prompt.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const getContentTypeIcon = (type: string) => {
    switch (type) {
      case 'text':
        return <Type className="w-4 h-4" />;
      case 'quiz':
        return <HelpCircle className="w-4 h-4" />;
      case 'flashcards':
        return <Layers className="w-4 h-4" />;
      default:
        return <Type className="w-4 h-4" />;
    }
  };

  const getContentTypeDescription = (type: string) => {
    switch (type) {
      case 'text':
        return 'Generate educational text content and explanations';
      case 'quiz':
        return 'Create multiple-choice questions with explanations';
      case 'flashcards':
        return 'Generate study cards with terms and definitions';
      default:
        return '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-purple-500" />
          AI Content Generator
        </CardTitle>
        <p className="text-sm text-gray-600">
          Generate educational content automatically. The AI will create content based on your prompt and add it directly to your lesson.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Content Type Selection */}
        <div>
          <Label className="text-base font-medium mb-3 block">Content Type</Label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(['text', 'quiz', 'flashcards'] as const).map((type) => (
              <Card 
                key={type}
                className={`cursor-pointer transition-all border-2 ${
                  contentType === type 
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-950' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setContentType(type)}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex flex-col items-center gap-2">
                    {getContentTypeIcon(type)}
                    <span className="font-medium capitalize">{type}</span>
                    <p className="text-xs text-gray-500 text-center">
                      {getContentTypeDescription(type)}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Prompt Input */}
        <div>
          <Label htmlFor="prompt" className="text-base font-medium">
            Content Prompt
          </Label>
          <p className="text-sm text-gray-600 mb-2">
            Describe what you want to teach or the topic you want content about.
          </p>
          <Textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              contentType === 'text' 
                ? "e.g., Explain the basics of photosynthesis in plants"
                : contentType === 'quiz'
                ? "e.g., Create a question about the water cycle"
                : "e.g., Make flashcards about JavaScript array methods"
            }
            rows={4}
            className="w-full"
          />
        </div>

        {/* Content Type Info */}
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            {getContentTypeIcon(contentType)}
            <span className="font-medium capitalize">{contentType} Generation</span>
          </div>
          <p className="text-sm text-gray-600">
            {contentType === 'text' && "Will generate educational text content that explains concepts clearly."}
            {contentType === 'quiz' && "Will create a multiple-choice question with 4 options and an explanation."}
            {contentType === 'flashcards' && "Will generate 5 study cards with terms/questions on the front and answers/definitions on the back."}
          </p>
        </div>

        {/* Generate Button */}
        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating || !prompt.trim()}
          className="w-full"
          size="lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Generating {contentType}...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Generate {contentType === 'text' ? 'Text' : contentType === 'quiz' ? 'Quiz Question' : 'Flashcards'}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}