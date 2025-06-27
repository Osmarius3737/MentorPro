import { useState, useEffect, useRef } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Save, 
  Loader2, 
  Wand2, 
  Mic, 
  Eye,
  Lightbulb,
  MessageSquare,
  FileText,
  Video,
  HelpCircle
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface AdvancedLessonEditorProps {
  courseId: number;
  lessonId?: number;
  lesson?: any;
  onSave: (lessonData: any) => void;
  onCancel: () => void;
}

export default function AdvancedLessonEditor({
  courseId,
  lessonId,
  lesson,
  onSave,
  onCancel
}: AdvancedLessonEditorProps) {
  
  // Helper function to extract text content from lesson object
  const extractTextFromLesson = (lesson: any): string => {
    if (!lesson || !lesson.content) return '';
    
    // If content is already a string, return it
    if (typeof lesson.content === 'string') {
      return lesson.content;
    }
    
    // If content has blocks (AI-generated lessons), extract text from blocks
    if (lesson.content.blocks && Array.isArray(lesson.content.blocks)) {
      return lesson.content.blocks
        .map((block: any) => {
          if (block.type === 'comic-strip' && block.content.panels) {
            return block.content.panels
              .map((panel: any) => 
                panel.dialogue?.map((d: any) => d.text).join(' ') || ''
              ).join(' ');
          }
          if (block.type === 'video-lesson' && block.content.scenes) {
            return block.content.scenes
              .map((scene: any) => scene.narration || '').join(' ');
          }
          if (block.content && typeof block.content === 'object') {
            return JSON.stringify(block.content).replace(/[{}",]/g, ' ');
          }
          return block.content || '';
        })
        .join('\n\n');
    }
    
    // Fallback: stringify the content
    return JSON.stringify(lesson.content).replace(/[{}",]/g, ' ');
  };

  const [lessonTitle, setLessonTitle] = useState(lesson?.title || '');
  const [lessonContent, setLessonContent] = useState(extractTextFromLesson(lesson));
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [showAiHelper, setShowAiHelper] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');
  
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  // Auto-save functionality
  useEffect(() => {
    const autoSaveTimer = setTimeout(() => {
      if (lessonTitle.trim() && lessonContent.trim()) {
        handleAutoSave();
      }
    }, 2000);

    return () => clearTimeout(autoSaveTimer);
  }, [lessonTitle, lessonContent]);

  const handleAutoSave = async () => {
    if (!lessonTitle.trim()) return;
    
    setAutoSaveStatus('saving');
    try {
      const lessonData = {
        title: lessonTitle,
        content: lessonContent,
        courseId: courseId,
        order: lesson?.order || 1
      };

      const endpoint = lessonId ? `/api/lessons/${lessonId}` : '/api/lessons';
      const method = lessonId ? 'PUT' : 'POST';

      await apiRequest(method, endpoint, lessonData);
      setAutoSaveStatus('saved');
    } catch (error) {
      setAutoSaveStatus('error');
    }
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    
    setIsGenerating(true);
    try {
      const response = await apiRequest('POST', '/api/ai/advanced-generation', {
        operation: 'custom_generate',
        inputMode: 'prompt',
        difficulty: 'intermediate',
        tone: 'conversational',
        contentLanguage: 'en',
        targetBlockType: 'text',
        length: 'medium',
        quality: 'high',
        customPrompt: aiPrompt,
        settings: {
          includeDefinitions: true,
          creativeTwist: true
        }
      });

      if (response.ok) {
        const result = await response.json();
        if (result.success && result.content) {
          setLessonContent((prev: string) => prev + '\n\n' + result.content.text);
          setAiPrompt('');
          toast({
            title: "Content Generated",
            description: "AI-generated content added to your lesson",
          });
        }
      }
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: "Could not generate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuickInsert = (type: string) => {
    const insertions = {
      quiz: '\n\n## Quick Quiz\n\n1. **Question:** \n   - A) Option A\n   - B) Option B\n   - C) Option C\n   - D) Option D\n\n**Answer:** A\n\n',
      code: '\n\n```python\n# Your code here\nprint("Hello, World!")\n```\n\n',
      video: '\n\n## Video Section\n\n[Video placeholder - Add your video URL]\n\n',
      example: '\n\n## Example\n\n**Scenario:** \n\n**Solution:** \n\n**Explanation:** \n\n'
    };

    setLessonContent((prev: string) => prev + insertions[type as keyof typeof insertions]);
    contentRef.current?.focus();
  };

  const getAutoSaveIndicator = () => {
    switch (autoSaveStatus) {
      case 'saving':
        return <Badge variant="secondary"><Loader2 className="w-3 h-3 mr-1 animate-spin" />Saving...</Badge>;
      case 'saved':
        return <Badge variant="default">Saved</Badge>;
      case 'error':
        return <Badge variant="destructive">Save Error</Badge>;
    }
  };

  const handleManualSave = async () => {
    setIsSaving(true);
    try {
      const lessonData = {
        title: lessonTitle,
        content: lessonContent,
        courseId: courseId,
        order: lesson?.order || 1
      };
      
      await onSave(lessonData);
      toast({
        title: "Lesson Saved",
        description: "Your lesson has been saved successfully",
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: "Could not save lesson. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (previewMode) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8 flex justify-between items-center">
            <Button 
              variant="outline" 
              onClick={() => setPreviewMode(false)}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Edit
            </Button>
            {getAutoSaveIndicator()}
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">{lessonTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap font-sans">{lessonContent}</pre>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <Button 
            variant="outline" 
            onClick={onCancel}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Course
          </Button>
          
          <div className="flex items-center space-x-4">
            {getAutoSaveIndicator()}
            
            <Button 
              variant="outline" 
              onClick={() => setPreviewMode(true)}
            >
              <Eye className="mr-2 h-4 w-4" />
              Preview
            </Button>
            
            <Button 
              onClick={handleManualSave}
              disabled={isSaving || !lessonTitle.trim()}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Publish
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Editor */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="lesson-title">Lesson Title</Label>
                    <Input
                      id="lesson-title"
                      value={lessonTitle}
                      onChange={(e) => setLessonTitle(e.target.value)}
                      placeholder="Enter lesson title..."
                      className="text-lg font-medium"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Quick Insert Toolbar */}
                  <div className="flex flex-wrap gap-2 p-3 bg-gray-50 rounded-lg">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickInsert('quiz')}
                    >
                      <HelpCircle className="w-4 h-4 mr-1" />
                      Quiz
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickInsert('code')}
                    >
                      <FileText className="w-4 h-4 mr-1" />
                      Code
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickInsert('video')}
                    >
                      <Video className="w-4 h-4 mr-1" />
                      Video
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickInsert('example')}
                    >
                      <Lightbulb className="w-4 h-4 mr-1" />
                      Example
                    </Button>
                  </div>

                  {/* Content Editor */}
                  <div>
                    <Label htmlFor="lesson-content">Lesson Content</Label>
                    <textarea
                      ref={contentRef}
                      id="lesson-content"
                      value={lessonContent}
                      onChange={(e) => setLessonContent(e.target.value)}
                      placeholder="Start typing your lesson content... Use ## for headings, **bold**, *italic*"
                      className="mt-1 min-h-[500px] w-full p-4 border rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Assistant Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Wand2 className="w-5 h-5 mr-2" />
                  AI Assistant
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="ai-prompt">What would you like to create?</Label>
                  <textarea
                    id="ai-prompt"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g., 'Create a 5-minute intro to Python with examples'"
                    className="mt-1 w-full p-3 border rounded-md resize-none h-24"
                  />
                </div>
                
                <Button 
                  onClick={handleAiGenerate}
                  disabled={isGenerating || !aiPrompt.trim()}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Wand2 className="mr-2 h-4 w-4" />
                      Generate Content
                    </>
                  )}
                </Button>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Quick Ideas:</Label>
                  <div className="space-y-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full justify-start text-xs"
                      onClick={() => setAiPrompt('Create an introduction with key concepts')}
                    >
                      Introduction template
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full justify-start text-xs"
                      onClick={() => setAiPrompt('Add practice exercises with solutions')}
                    >
                      Practice exercises
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full justify-start text-xs"
                      onClick={() => setAiPrompt('Create a summary with key takeaways')}
                    >
                      Lesson summary
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lesson Stats */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm">Lesson Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Words:</span>
                  <span>{typeof lessonContent === 'string' ? lessonContent.split(/\s+/).filter((word: string) => word.length > 0).length : 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Characters:</span>
                  <span>{typeof lessonContent === 'string' ? lessonContent.length : 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Est. Reading:</span>
                  <span>{typeof lessonContent === 'string' ? Math.ceil(lessonContent.split(/\s+/).length / 200) : 0} min</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}