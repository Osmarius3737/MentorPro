import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Save, ArrowLeft, Plus, Trash2, FileText, HelpCircle, Layers, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import AIContentGenerator from './AIContentGenerator';

interface Lesson {
  id?: number;
  courseId: number;
  title: string;
  content: any;
  order: number;
}

interface SimpleLessonEditorProps {
  courseId: number;
  lesson?: Lesson;
  lessonOrder: number;
  theme?: 'standard' | 'galaxy' | 'dna' | 'pixel-rpg';
  onSave: () => void;
  onCancel: () => void;
}

interface ContentBlock {
  id: string;
  type: 'text' | 'quiz' | 'flashcard';
  content: any;
  order: number;
}

const contentBlockTypes = [
  {
    id: 'text',
    name: 'Text Content',
    description: 'Add explanatory text, instructions, or information',
    icon: FileText,
    color: 'bg-blue-500'
  },
  {
    id: 'quiz',
    name: 'Quiz',
    description: 'Create multiple choice or true/false questions',
    icon: HelpCircle,
    color: 'bg-green-500'
  },
  {
    id: 'flashcard',
    name: 'Flashcards',
    description: 'Create flip cards for memorization',
    icon: Layers,
    color: 'bg-purple-500'
  }
];

export default function SimpleLessonEditor({
  courseId,
  lesson,
  lessonOrder,
  theme = 'standard',
  onSave,
  onCancel
}: SimpleLessonEditorProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('content');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    title: lesson?.title || '',
    description: '',
  });

  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);

  useEffect(() => {
    if (lesson?.content?.blocks) {
      setContentBlocks(lesson.content.blocks);
    }
    if (lesson?.content?.description) {
      setFormData(prev => ({ ...prev, description: lesson.content.description }));
    }
  }, [lesson]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addContentBlock = (type: string) => {
    const newBlock: ContentBlock = {
      id: `block_${Date.now()}`,
      type: type as 'text' | 'quiz' | 'flashcard',
      content: getDefaultContent(type),
      order: contentBlocks.length
    };

    setContentBlocks(prev => [...prev, newBlock]);
  };

  const getDefaultContent = (type: string) => {
    switch (type) {
      case 'text':
        return { text: 'Enter your text content here...' };
      case 'quiz':
        return {
          question: 'Enter your question here',
          options: ['Option A', 'Option B', 'Option C', 'Option D'],
          correctAnswer: 0,
          explanation: 'Explain why this answer is correct'
        };
      case 'flashcard':
        return {
          front: 'Question or term',
          back: 'Answer or definition'
        };
      default:
        return {};
    }
  };

  const updateContentBlock = (blockId: string, newContent: any) => {
    setContentBlocks(prev => 
      prev.map(block => 
        block.id === blockId ? { ...block, content: newContent } : block
      )
    );
  };

  const removeContentBlock = (blockId: string) => {
    setContentBlocks(prev => prev.filter(block => block.id !== blockId));
  };

  const renderContentBlock = (block: ContentBlock) => {
    const blockType = contentBlockTypes.find(type => type.id === block.type);
    const IconComponent = blockType?.icon || FileText;

    return (
      <Card key={block.id} className="mb-4 border-2 border-gray-200 hover:border-gray-300 transition-colors">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${blockType?.color} text-white`}>
                <IconComponent className="w-4 h-4" />
              </div>
              <CardTitle className="text-lg">{blockType?.name}</CardTitle>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => removeContentBlock(block.id)}
              className="text-red-600 border-red-200 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {block.type === 'text' && (
            <Textarea
              value={block.content.text}
              onChange={(e) => updateContentBlock(block.id, { text: e.target.value })}
              placeholder="Enter your text content..."
              rows={4}
              className="w-full"
            />
          )}

          {block.type === 'quiz' && (
            <div className="space-y-4">
              <div>
                <Label>Question</Label>
                <Input
                  value={block.content.question}
                  onChange={(e) => updateContentBlock(block.id, { 
                    ...block.content, 
                    question: e.target.value 
                  })}
                  placeholder="Enter your question..."
                />
              </div>
              
              <div>
                <Label>Answer Options</Label>
                <div className="space-y-2">
                  {block.content.options.map((option: string, index: number) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={option}
                        onChange={(e) => {
                          const newOptions = [...block.content.options];
                          newOptions[index] = e.target.value;
                          updateContentBlock(block.id, { 
                            ...block.content, 
                            options: newOptions 
                          });
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + index)}`}
                      />
                      <input
                        type="radio"
                        name={`correct-${block.id}`}
                        checked={block.content.correctAnswer === index}
                        onChange={() => updateContentBlock(block.id, { 
                          ...block.content, 
                          correctAnswer: index 
                        })}
                        className="text-green-600"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label>Explanation</Label>
                <Textarea
                  value={block.content.explanation}
                  onChange={(e) => updateContentBlock(block.id, { 
                    ...block.content, 
                    explanation: e.target.value 
                  })}
                  placeholder="Explain why this answer is correct..."
                  rows={2}
                />
              </div>
            </div>
          )}

          {block.type === 'flashcard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Front (Question/Term)</Label>
                <Textarea
                  value={block.content.front}
                  onChange={(e) => updateContentBlock(block.id, { 
                    ...block.content, 
                    front: e.target.value 
                  })}
                  placeholder="Question or term..."
                  rows={3}
                />
              </div>
              <div>
                <Label>Back (Answer/Definition)</Label>
                <Textarea
                  value={block.content.back}
                  onChange={(e) => updateContentBlock(block.id, { 
                    ...block.content, 
                    back: e.target.value 
                  })}
                  placeholder="Answer or definition..."
                  rows={3}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      toast({
        title: "Title Required",
        description: "Please enter a lesson title.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const lessonData = {
        courseId,
        title: formData.title.trim(),
        content: {
          description: formData.description,
          blocks: contentBlocks
        },
        order: lessonOrder
      };

      if (lesson?.id) {
        await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
        queryClient.invalidateQueries({ queryKey: [`/api/lessons/${lesson.id}`] });
      } else {
        await apiRequest('POST', '/api/lessons', lessonData);
      }

      queryClient.invalidateQueries({ queryKey: [`/api/courses/${courseId}/lessons`] });

      toast({
        title: "Lesson Saved",
        description: "Your lesson has been saved successfully.",
      });

      onSave();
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

  const getThemeColors = () => {
    switch (theme) {
      case 'galaxy':
        return {
          bg: 'bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900',
          card: 'bg-black/40 border-cyan-500/30',
          text: 'text-cyan-400',
          button: 'bg-cyan-600 hover:bg-cyan-700'
        };
      case 'dna':
        return {
          bg: 'bg-gradient-to-br from-emerald-900 via-teal-900 to-cyan-900',
          card: 'bg-black/40 border-emerald-500/30',
          text: 'text-emerald-400',
          button: 'bg-emerald-600 hover:bg-emerald-700'
        };
      case 'pixel-rpg':
        return {
          bg: 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900',
          card: 'bg-black/60 border-amber-500/30',
          text: 'text-amber-400',
          button: 'bg-amber-600 hover:bg-amber-700'
        };
      default:
        return {
          bg: 'bg-gradient-to-br from-gray-50 to-blue-50',
          card: 'bg-white border-gray-200',
          text: 'text-gray-900',
          button: 'bg-blue-600 hover:bg-blue-700'
        };
    }
  };

  const colors = getThemeColors();

  return (
    <div className={`min-h-screen ${colors.bg}`}>
      <div className="container mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className={`text-3xl font-bold ${colors.text}`}>
                {lesson?.id ? 'Edit Lesson' : 'Create New Lesson'}
              </h1>
              <p className={`mt-2 ${theme === 'standard' ? 'text-gray-600' : 'text-gray-300'}`}>
                Add content blocks to build your lesson
              </p>
            </div>
            <Button 
              variant="outline" 
              onClick={onCancel}
              className={theme === 'standard' ? '' : 'border-gray-600 text-gray-300 hover:bg-gray-800/20'}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>

          {/* Main Editor */}
          <Card className={`${colors.card} backdrop-blur-sm`}>
            <CardContent className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className={`grid w-full grid-cols-3 ${theme === 'standard' ? '' : 'bg-gray-800/50 border border-gray-700'}`}>
                  <TabsTrigger value="content" className={theme === 'standard' ? '' : 'data-[state=active]:bg-gray-600'}>
                    📝 Content
                  </TabsTrigger>
                  <TabsTrigger value="blocks" className={theme === 'standard' ? '' : 'data-[state=active]:bg-gray-600'}>
                    🧩 Add Blocks
                  </TabsTrigger>
                  <TabsTrigger value="ai-helper" className={theme === 'standard' ? '' : 'data-[state=active]:bg-gray-600'}>
                    🤖 AI Helper
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="content" className="mt-6 space-y-6">
                  <div className="space-y-4">
                    <div>
                      <Label className={theme === 'standard' ? '' : 'text-gray-300'}>Lesson Title *</Label>
                      <Input
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="Enter lesson title..."
                        className={theme === 'standard' ? '' : 'bg-gray-800/50 border-gray-600 text-gray-100'}
                      />
                    </div>

                    <div>
                      <Label className={theme === 'standard' ? '' : 'text-gray-300'}>Description</Label>
                      <Textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Brief description of this lesson..."
                        rows={3}
                        className={theme === 'standard' ? '' : 'bg-gray-800/50 border-gray-600 text-gray-100'}
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className={`text-lg font-semibold ${colors.text}`}>Lesson Content</h3>
                    {contentBlocks.length > 0 ? (
                      contentBlocks.map(renderContentBlock)
                    ) : (
                      <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
                        <p className={theme === 'standard' ? 'text-gray-600' : 'text-gray-400'}>
                          No content blocks added yet. Use the "Add Blocks" tab to add content.
                        </p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="blocks" className="mt-6">
                  <div className="space-y-6">
                    <h3 className={`text-lg font-semibold ${colors.text}`}>Add Content Blocks</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {contentBlockTypes.map((blockType) => {
                        const IconComponent = blockType.icon;
                        return (
                          <Card 
                            key={blockType.id}
                            className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-blue-300"
                            onClick={() => addContentBlock(blockType.id)}
                          >
                            <CardContent className="p-4 text-center">
                              <div className={`inline-flex p-3 rounded-full ${blockType.color} text-white mb-3`}>
                                <IconComponent className="w-6 h-6" />
                              </div>
                              <h4 className="font-semibold mb-2">{blockType.name}</h4>
                              <p className="text-sm text-gray-600">{blockType.description}</p>
                              <Button className="mt-3 w-full" size="sm">
                                <Plus className="w-4 h-4 mr-2" />
                                Add {blockType.name}
                              </Button>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="ai-helper" className="mt-6">
                  <AIContentGenerator
                    theme={theme as 'pixel-rpg' | 'galaxy' | 'dna' | 'standard'}
                    context={{
                      lessonTitle: formData.title,
                    }}
                    onContentGenerated={(content) => {
                      if (content.blocks) {
                        const newBlocks = content.blocks.map((block: any, index: number) => ({
                          id: `ai_block_${Date.now()}_${index}`,
                          type: block.type || 'text',
                          content: block.content || block,
                          order: contentBlocks.length + index
                        }));
                        setContentBlocks(prev => [...prev, ...newBlocks]);
                      }
                      
                      toast({
                        title: "Content Generated",
                        description: "AI-generated content has been added to your lesson.",
                      });
                    }}
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Save Button */}
          <div className="mt-8 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isSubmitting}
              className={`px-8 py-3 ${colors.button} text-white`}
            >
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
        </motion.div>
      </div>
    </div>
  );
}