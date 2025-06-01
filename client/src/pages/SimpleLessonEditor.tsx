import React, { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/components/AuthProvider';
import { apiRequest, queryClient } from '@/lib/queryClient';
import AIContentGenerator from '@/components/AIContentGenerator';
import { Save, ArrowLeft, Plus, Trash2, Edit, Type, HelpCircle, Layers, Sparkles, Wand2 } from 'lucide-react';

interface ContentBlock {
  id: string;
  type: 'text' | 'quiz' | 'flashcards';
  content: any;
  order: number;
}

interface Lesson {
  id?: number;
  courseId: number;
  title: string;
  content: {
    blocks: ContentBlock[];
  };
  order: number;
}

export default function SimpleLessonEditor() {
  const [match, params] = useRoute('/courses/:courseId/edit-lesson/:lessonId?');
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();

  const courseId = parseInt(params?.courseId || '0');
  const lessonId = params?.lessonId ? parseInt(params.lessonId) : null;
  const isEditing = !!lessonId;

  const [activeTab, setActiveTab] = useState('content');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lesson, setLesson] = useState<Lesson>({
    courseId,
    title: '',
    content: { blocks: [] },
    order: 0
  });

  // Load existing lesson if editing
  useEffect(() => {
    if (isEditing && lessonId) {
      const loadLesson = async () => {
        try {
          const response = await apiRequest('GET', `/api/lessons/${lessonId}`);
          const lessonData = await response.json();
          setLesson(lessonData);
        } catch (error) {
          toast({
            title: "Error",
            description: "Failed to load lesson data.",
            variant: "destructive",
          });
        }
      };
      loadLesson();
    }
  }, [isEditing, lessonId, toast]);

  const handleSave = async () => {
    if (!lesson.title.trim()) {
      toast({
        title: "Missing Title",
        description: "Please enter a lesson title.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const lessonData = {
        courseId: lesson.courseId,
        title: lesson.title.trim(),
        content: lesson.content,
        order: lesson.order
      };

      if (isEditing && lessonId) {
        await apiRequest('PUT', `/api/lessons/${lessonId}`, lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lessonId}`] });
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });
      }

      toast({
        title: "Lesson Saved",
        description: "Your lesson has been saved successfully.",
      });

      navigate(`/courses/${courseId}/edit`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save lesson. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addContentBlock = (type: 'text' | 'quiz' | 'flashcards') => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type,
      content: getDefaultContent(type),
      order: lesson.content.blocks.length
    };

    setLesson(prev => ({
      ...prev,
      content: {
        ...prev.content,
        blocks: [...prev.content.blocks, newBlock]
      }
    }));
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'text':
        return { text: '' };
      case 'quiz':
        return {
          question: '',
          options: ['', '', '', ''],
          correctAnswer: 0,
          explanation: ''
        };
      case 'flashcards':
        return {
          cards: [{ front: '', back: '' }]
        };
      default:
        return {};
    }
  };

  const updateBlock = (blockId: string, content: any) => {
    setLesson(prev => ({
      ...prev,
      content: {
        ...prev.content,
        blocks: prev.content.blocks.map(block =>
          block.id === blockId ? { ...block, content } : block
        )
      }
    }));
  };

  const deleteBlock = (blockId: string) => {
    setLesson(prev => ({
      ...prev,
      content: {
        ...prev.content,
        blocks: prev.content.blocks.filter(block => block.id !== blockId)
      }
    }));
  };

  const handleAIContentGenerated = (content: any, type: string) => {
    const newBlockId = `block-${Date.now()}`;
    
    if (type === 'text') {
      const newBlock: ContentBlock = {
        id: newBlockId,
        type: 'text',
        content: { text: content },
        order: lesson.content.blocks.length
      };
      
      setLesson(prev => ({
        ...prev,
        content: {
          ...prev.content,
          blocks: [...prev.content.blocks, newBlock]
        }
      }));
    } else if (type === 'quiz') {
      let quizContent;
      if (content.questions && content.questions.length > 0) {
        const quiz = content.questions[0];
        quizContent = {
          question: quiz.question,
          options: quiz.options || ['', '', '', ''],
          correctAnswer: quiz.correctAnswer || 0,
          explanation: quiz.explanation || ''
        };
      } else {
        quizContent = {
          question: content.question || '',
          options: content.options || ['', '', '', ''],
          correctAnswer: content.correctAnswer || 0,
          explanation: content.explanation || ''
        };
      }
      
      const newBlock: ContentBlock = {
        id: newBlockId,
        type: 'quiz',
        content: quizContent,
        order: lesson.content.blocks.length
      };
      
      setLesson(prev => ({
        ...prev,
        content: {
          ...prev.content,
          blocks: [...prev.content.blocks, newBlock]
        }
      }));
    } else if (type === 'flashcards') {
      const newBlock: ContentBlock = {
        id: newBlockId,
        type: 'flashcards',
        content: { cards: content.cards || content },
        order: lesson.content.blocks.length
      };
      
      setLesson(prev => ({
        ...prev,
        content: {
          ...prev.content,
          blocks: [...prev.content.blocks, newBlock]
        }
      }));
    }
  };

  const renderTextBlock = (block: ContentBlock) => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="w-4 h-4" />
            <span className="font-medium">Text Content</span>
          </div>
          <Button size="sm" variant="outline" onClick={() => deleteBlock(block.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea
          value={block.content.text || ''}
          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
          placeholder="Enter your text content..."
          rows={6}
          className="w-full"
        />
      </CardContent>
    </Card>
  );

  const renderQuizBlock = (block: ContentBlock) => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            <span className="font-medium">Quiz Question</span>
          </div>
          <Button size="sm" variant="outline" onClick={() => deleteBlock(block.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Question</Label>
          <Textarea
            value={block.content.question || ''}
            onChange={(e) => updateBlock(block.id, { ...block.content, question: e.target.value })}
            placeholder="Enter your question..."
            rows={3}
          />
        </div>
        
        <div>
          <Label>Answer Options</Label>
          <div className="space-y-2">
            {(block.content.options || ['', '', '', '']).map((option: string, index: number) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...(block.content.options || ['', '', '', ''])];
                    newOptions[index] = e.target.value;
                    updateBlock(block.id, { ...block.content, options: newOptions });
                  }}
                  placeholder={`Option ${index + 1}`}
                />
                <Badge variant={block.content.correctAnswer === index ? "default" : "outline"}>
                  {block.content.correctAnswer === index ? "Correct" : ""}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>Correct Answer</Label>
          <Select 
            value={block.content.correctAnswer?.toString() || '0'} 
            onValueChange={(value) => updateBlock(block.id, { ...block.content, correctAnswer: parseInt(value) })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(block.content.options || ['', '', '', '']).map((option: string, index: number) => (
                <SelectItem key={index} value={index.toString()}>
                  Option {index + 1}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Explanation (Optional)</Label>
          <Textarea
            value={block.content.explanation || ''}
            onChange={(e) => updateBlock(block.id, { ...block.content, explanation: e.target.value })}
            placeholder="Explain why this is the correct answer..."
            rows={2}
          />
        </div>
      </CardContent>
    </Card>
  );

  const renderFlashcardsBlock = (block: ContentBlock) => (
    <Card className="mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span className="font-medium">Flashcards</span>
          </div>
          <Button size="sm" variant="outline" onClick={() => deleteBlock(block.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {(block.content.cards || [{ front: '', back: '' }]).map((card: any, index: number) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-lg">
              <div>
                <Label>Front (Question/Term)</Label>
                <Textarea
                  value={card.front || ''}
                  onChange={(e) => {
                    const newCards = [...(block.content.cards || [])];
                    newCards[index] = { ...newCards[index], front: e.target.value };
                    updateBlock(block.id, { ...block.content, cards: newCards });
                  }}
                  placeholder="Enter question or term..."
                  rows={3}
                />
              </div>
              <div>
                <Label>Back (Answer/Definition)</Label>
                <Textarea
                  value={card.back || ''}
                  onChange={(e) => {
                    const newCards = [...(block.content.cards || [])];
                    newCards[index] = { ...newCards[index], back: e.target.value };
                    updateBlock(block.id, { ...block.content, cards: newCards });
                  }}
                  placeholder="Enter answer or definition..."
                  rows={3}
                />
              </div>
            </div>
          ))}
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const newCards = [...(block.content.cards || []), { front: '', back: '' }];
              updateBlock(block.id, { ...block.content, cards: newCards });
            }}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Card
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderContentBlock = (block: ContentBlock) => {
    switch (block.type) {
      case 'text':
        return renderTextBlock(block);
      case 'quiz':
        return renderQuizBlock(block);
      case 'flashcards':
        return renderFlashcardsBlock(block);
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                {isEditing ? 'Edit Lesson' : 'Create New Lesson'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Add text, quizzes, and flashcards to your lesson
              </p>
            </div>
            <Button variant="outline" onClick={() => navigate(`/courses/${courseId}/edit`)}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Course
            </Button>
          </div>

          {/* Main Content */}
          <Card>
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Lesson Details</TabsTrigger>
                  <TabsTrigger value="content">Content</TabsTrigger>
                  <TabsTrigger value="ai-helper">AI Helper</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-6">
                  <div className="space-y-4">
                    <div>
                      <Label>Lesson Title</Label>
                      <Input
                        value={lesson.title}
                        onChange={(e) => setLesson(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="Enter lesson title..."
                        className="w-full"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="content" className="mt-6">
                  <div className="space-y-6">
                    {/* Add Content Buttons */}
                    <div className="flex flex-wrap gap-3">
                      <Button onClick={() => addContentBlock('text')} variant="outline">
                        <Type className="w-4 h-4 mr-2" />
                        Add Text
                      </Button>
                      <Button onClick={() => addContentBlock('quiz')} variant="outline">
                        <HelpCircle className="w-4 h-4 mr-2" />
                        Add Quiz
                      </Button>
                      <Button onClick={() => addContentBlock('flashcards')} variant="outline">
                        <Layers className="w-4 h-4 mr-2" />
                        Add Flashcards
                      </Button>
                    </div>

                    {/* Content Blocks */}
                    <div className="space-y-4">
                      {lesson.content.blocks.map((block) => (
                        <div key={block.id}>
                          {renderContentBlock(block)}
                        </div>
                      ))}
                    </div>

                    {lesson.content.blocks.length === 0 && (
                      <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                        <p className="text-gray-500 mb-4">No content added yet</p>
                        <p className="text-sm text-gray-400">Use the buttons above to add text, quizzes, or flashcards</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="ai-helper" className="mt-6">
                  <AIContentGenerator lesson={lesson} onContentGenerated={handleAIContentGenerated} />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="mt-8 flex justify-end">
            <Button onClick={handleSave} disabled={isSubmitting} className="px-8 py-3">
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Save Lesson
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}