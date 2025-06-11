import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { 
  Languages, 
  Volume2, 
  Book, 
  MessageSquare, 
  Headphones,
  Eye,
  Target,
  Plus,
  X,
  Play,
  Save,
  ArrowLeft,
  FileText,
  Mic,
  Globe,
  Users,
  Sparkles,
  RefreshCw,
  Wand2,
  Download
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface LanguageLessonEditorProps {
  courseId: number;
  lesson?: any;
  lessonOrder: number;
  onSave: (lesson: any) => void;
  onCancel: () => void;
}

interface LanguageBlock {
  id: string;
  type: 'text' | 'vocabulary' | 'dialogue' | 'audio' | 'comprehension' | 'grammar' | 'cultural-note';
  content: any;
  order: number;
}

interface VocabularyItem {
  word: string;
  translation: string;
  pronunciation?: string;
  audioUrl?: string;
  example?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

interface DialogueItem {
  speaker: string;
  text: string;
  translation?: string;
  audioUrl?: string;
}

const LanguageLessonEditor = ({ courseId, lesson, lessonOrder, onSave, onCancel }: LanguageLessonEditorProps) => {
  const { toast } = useToast();
  const [title, setTitle] = useState(lesson?.title || '');
  const [blocks, setBlocks] = useState<LanguageBlock[]>(lesson?.content?.blocks || []);
  const [activeTab, setActiveTab] = useState('content');
  const [isLoading, setIsLoading] = useState(false);
  
  // Language learning specific settings
  const [lessonType, setLessonType] = useState<string>('comprehensible-input');
  const [difficulty, setDifficulty] = useState<string>('beginner');
  const [skillFocus, setSkillFocus] = useState<string[]>(['reading']);
  const [vocabularyTheme, setVocabularyTheme] = useState<string>('');
  const [includeAudio, setIncludeAudio] = useState(true);
  const [culturalContext, setCulturalContext] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAIPanel, setShowAIPanel] = useState(false);

  const lessonTypes = [
    { value: 'comprehensible-input', label: 'Comprehensible Input', description: 'Focus on understanding meaningful content' },
    { value: 'vocabulary-building', label: 'Vocabulary Building', description: 'Learn new words and phrases' },
    { value: 'dialogue-practice', label: 'Dialogue Practice', description: 'Conversational practice' },
    { value: 'grammar-focus', label: 'Grammar Focus', description: 'Specific grammar structures' },
    { value: 'culture-immersion', label: 'Culture Immersion', description: 'Cultural context and understanding' }
  ];

  const skillOptions = ['reading', 'listening', 'speaking', 'writing', 'vocabulary', 'pronunciation', 'grammar'];

  const addBlock = (type: LanguageBlock['type']) => {
    const newBlock: LanguageBlock = {
      id: `block-${Date.now()}`,
      type,
      content: getDefaultContentForType(type),
      order: blocks.length
    };
    setBlocks([...blocks, newBlock]);
  };



  const getDefaultContentForType = (type: LanguageBlock['type']) => {
    switch (type) {
      case 'text':
        return { text: '', translation: '', notes: '' };
      case 'vocabulary':
        return { items: [] as VocabularyItem[] };
      case 'dialogue':
        return { 
          title: '',
          speakers: [] as DialogueItem[],
          context: ''
        };
      case 'audio':
        return { 
          audioUrl: '',
          transcript: '',
          translation: '',
          instructions: 'Listen to the audio and answer the questions.'
        };
      case 'comprehension':
        return {
          text: '',
          questions: [],
          instructions: 'Read the text and answer the comprehension questions.'
        };
      case 'grammar':
        return {
          rule: '',
          examples: [],
          exercises: []
        };
      case 'cultural-note':
        return {
          title: '',
          content: '',
          context: '',
          comparison: ''
        };
      default:
        return {};
    }
  };

  const updateBlock = (blockId: string, content: any) => {
    setBlocks(blocks.map(block => 
      block.id === blockId ? { ...block, content } : block
    ));
  };

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const blockIndex = blocks.findIndex(block => block.id === blockId);
    if (blockIndex === -1) return;

    const newBlocks = [...blocks];
    const targetIndex = direction === 'up' ? blockIndex - 1 : blockIndex + 1;
    
    if (targetIndex >= 0 && targetIndex < blocks.length) {
      [newBlocks[blockIndex], newBlocks[targetIndex]] = [newBlocks[targetIndex], newBlocks[blockIndex]];
      setBlocks(newBlocks);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a lesson title.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const lessonData = {
        title,
        courseId,
        content: {
          blocks: blocks.map((block, index) => ({ ...block, order: index })),
          settings: {
            lessonType,
            difficulty,
            skillFocus,
            vocabularyTheme,
            includeAudio,
            culturalContext
          }
        },
        lessonOrder,
        type: 'language-learning'
      };

      if (lesson?.id) {
        const response = await apiRequest('PUT', `/api/lessons/${lesson.id}`, lessonData);
        if (!response.ok) {
          throw new Error('Failed to update lesson');
        }
      } else {
        const response = await apiRequest('POST', '/api/lessons', lessonData);
        if (!response.ok) {
          throw new Error('Failed to create lesson');
        }
      }

      toast({
        title: "Success",
        description: `Lesson ${lesson?.id ? 'updated' : 'created'} successfully.`,
      });

      onSave(lessonData);
    } catch (error) {
      console.error('Error saving lesson:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save lesson.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSkillFocus = (skill: string) => {
    setSkillFocus(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  };

  // Generate AI content for specific content types
  const generateAIContent = async (contentType: string, prompt: string) => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/ai/generate-language-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contentType,
          prompt,
          lessonType,
          difficulty,
          skillFocus,
          vocabularyTheme,
          targetLanguage: 'spanish', // This should come from course settings
          nativeLanguage: 'english'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate content');
      }

      const data = await response.json();
      return data.content;
    } catch (error) {
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate content",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  const generateVocabulary = async (theme: string, count: number = 10) => {
    const prompt = `Generate ${count} vocabulary words for the theme "${theme}" at ${difficulty} level`;
    const content = await generateAIContent('vocabulary', prompt);
    
    if (content) {
      const vocabularyBlock: LanguageBlock = {
        id: `block-${Date.now()}`,
        type: 'vocabulary',
        content: { items: content },
        order: blocks.length
      };
      setBlocks([...blocks, vocabularyBlock]);
    }
  };

  const generateDialogue = async (situation: string) => {
    const prompt = `Create a dialogue for the situation: "${situation}" at ${difficulty} level`;
    const content = await generateAIContent('dialogue', prompt);
    
    if (content) {
      const dialogueBlock: LanguageBlock = {
        id: `block-${Date.now()}`,
        type: 'dialogue',
        content,
        order: blocks.length
      };
      setBlocks([...blocks, dialogueBlock]);
    }
  };

  const generateComprehensionText = async (topic: string) => {
    const prompt = `Create a comprehensible input text about "${topic}" for ${difficulty} level learners`;
    const content = await generateAIContent('comprehension', prompt);
    
    if (content) {
      const comprehensionBlock: LanguageBlock = {
        id: `block-${Date.now()}`,
        type: 'comprehension',
        content,
        order: blocks.length
      };
      setBlocks([...blocks, comprehensionBlock]);
    }
  };

  const enhanceExistingBlock = async (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block) return;

    const prompt = `Enhance this ${block.type} content: ${JSON.stringify(block.content)}`;
    const enhancedContent = await generateAIContent('enhance', prompt);
    
    if (enhancedContent) {
      updateBlock(blockId, enhancedContent);
    }
  };

  const renderBlockEditor = (block: LanguageBlock) => {
    switch (block.type) {
      case 'text':
        return (
          <div className="space-y-4">
            <div>
              <Label>Text Content</Label>
              <div className="flex gap-2 mb-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateAIContent('text', `Generate a reading text for ${difficulty} level language learners`)}
                  disabled={isGenerating}
                >
                  <Wand2 className="w-4 h-4 mr-1" />
                  Generate Reading Text
                </Button>
              </div>
              <Textarea
                value={block.content.text || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, text: e.target.value })}
                placeholder="Enter the text content for this lesson..."
                className="min-h-[120px]"
              />
            </div>
            <div>
              <Label>Translation (Optional)</Label>
              <Textarea
                value={block.content.translation || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, translation: e.target.value })}
                placeholder="Provide translation if needed..."
                className="min-h-[80px]"
              />
            </div>
            <div>
              <Label>Teaching Notes</Label>
              <Textarea
                value={block.content.notes || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, notes: e.target.value })}
                placeholder="Add notes about grammar, vocabulary, or cultural context..."
                className="min-h-[60px]"
              />
            </div>
          </div>
        );

      case 'vocabulary':
        return (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>Vocabulary Items</Label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateAIContent('vocabulary', `Generate vocabulary words for ${vocabularyTheme} theme at ${difficulty} level`)}
                  disabled={isGenerating}
                >
                  <Wand2 className="w-4 h-4 mr-1" />
                  Generate Vocabulary
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => {
                    const newItem: VocabularyItem = {
                      word: '',
                      translation: '',
                      difficulty: 'beginner'
                    };
                    updateBlock(block.id, {
                      ...block.content,
                      items: [...(block.content.items || []), newItem]
                    });
                  }}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Word
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              {(block.content.items || []).map((item: VocabularyItem, index: number) => (
                <Card key={index} className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Word/Phrase</Label>
                      <Input
                        value={item.word}
                        onChange={(e) => {
                          const newItems = [...block.content.items];
                          newItems[index] = { ...item, word: e.target.value };
                          updateBlock(block.id, { ...block.content, items: newItems });
                        }}
                        placeholder="Enter word or phrase..."
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Translation</Label>
                      <Input
                        value={item.translation}
                        onChange={(e) => {
                          const newItems = [...block.content.items];
                          newItems[index] = { ...item, translation: e.target.value };
                          updateBlock(block.id, { ...block.content, items: newItems });
                        }}
                        placeholder="Translation..."
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Example Sentence</Label>
                      <Input
                        value={item.example || ''}
                        onChange={(e) => {
                          const newItems = [...block.content.items];
                          newItems[index] = { ...item, example: e.target.value };
                          updateBlock(block.id, { ...block.content, items: newItems });
                        }}
                        placeholder="Example usage..."
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Difficulty</Label>
                        <Select
                          value={item.difficulty}
                          onValueChange={(value) => {
                            const newItems = [...block.content.items];
                            newItems[index] = { ...item, difficulty: value as any };
                            updateBlock(block.id, { ...block.content, items: newItems });
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="beginner">Beginner</SelectItem>
                            <SelectItem value="intermediate">Intermediate</SelectItem>
                            <SelectItem value="advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newItems = block.content.items.filter((_: any, i: number) => i !== index);
                          updateBlock(block.id, { ...block.content, items: newItems });
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'dialogue':
        return (
          <div className="space-y-4">
            <div>
              <Label>Dialogue Title</Label>
              <Input
                value={block.content.title || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, title: e.target.value })}
                placeholder="e.g., At the Restaurant, Meeting a Friend..."
              />
            </div>
            
            <div>
              <Label>Context</Label>
              <Textarea
                value={block.content.context || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, context: e.target.value })}
                placeholder="Describe the situation and context for this dialogue..."
                className="min-h-[60px]"
              />
            </div>

            <div className="flex justify-between items-center">
              <Label>Dialogue Lines</Label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateAIContent('dialogue', `Create a realistic dialogue for ${difficulty} level learners in a ${block.content.context || 'everyday situation'}`)}
                  disabled={isGenerating}
                >
                  <Wand2 className="w-4 h-4 mr-1" />
                  Generate Dialogue
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => {
                    const newLine: DialogueItem = { speaker: '', text: '' };
                    updateBlock(block.id, {
                      ...block.content,
                      speakers: [...(block.content.speakers || []), newLine]
                    });
                  }}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Line
                </Button>
              </div>
            </div>
            
            <div className="space-y-3">
              {(block.content.speakers || []).map((line: DialogueItem, index: number) => (
                <Card key={index} className="p-3">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs">Speaker</Label>
                      <Input
                        value={line.speaker}
                        onChange={(e) => {
                          const newSpeakers = [...block.content.speakers];
                          newSpeakers[index] = { ...line, speaker: e.target.value };
                          updateBlock(block.id, { ...block.content, speakers: newSpeakers });
                        }}
                        placeholder="Speaker name..."
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Text</Label>
                      <Input
                        value={line.text}
                        onChange={(e) => {
                          const newSpeakers = [...block.content.speakers];
                          newSpeakers[index] = { ...line, text: e.target.value };
                          updateBlock(block.id, { ...block.content, speakers: newSpeakers });
                        }}
                        placeholder="What they say..."
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex-1">
                        <Label className="text-xs">Translation</Label>
                        <Input
                          value={line.translation || ''}
                          onChange={(e) => {
                            const newSpeakers = [...block.content.speakers];
                            newSpeakers[index] = { ...line, translation: e.target.value };
                            updateBlock(block.id, { ...block.content, speakers: newSpeakers });
                          }}
                          placeholder="Translation..."
                        />
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          const newSpeakers = block.content.speakers.filter((_: any, i: number) => i !== index);
                          updateBlock(block.id, { ...block.content, speakers: newSpeakers });
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );

      case 'comprehension':
        return (
          <div className="space-y-4">
            <div>
              <Label>Reading Text</Label>
              <Textarea
                value={block.content.text || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, text: e.target.value })}
                placeholder="Enter the text for students to read..."
                className="min-h-[120px]"
              />
            </div>
            
            <div>
              <Label>Instructions</Label>
              <Input
                value={block.content.instructions || ''}
                onChange={(e) => updateBlock(block.id, { ...block.content, instructions: e.target.value })}
                placeholder="Instructions for the comprehension activity..."
              />
            </div>

            <div className="flex justify-between items-center">
              <Label>Comprehension Questions</Label>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => generateAIContent('comprehension', `Generate comprehension questions for the reading text at ${difficulty} level`)}
                  disabled={isGenerating}
                >
                  <Wand2 className="w-4 h-4 mr-1" />
                  Generate Questions
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => {
                    const newQuestion = { question: '', options: [], answer: '' };
                    updateBlock(block.id, {
                      ...block.content,
                      questions: [...(block.content.questions || []), newQuestion]
                    });
                  }}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Question
                </Button>
              </div>
            </div>
            
            {/* Question editing interface would go here */}
          </div>
        );

      default:
        return (
          <div className="p-4 text-center text-muted-foreground">
            Block editor for {block.type} not implemented yet.
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-100">
                <Languages className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-emerald-900">
                  {lesson?.id ? 'Edit Language Lesson' : 'Create Language Lesson'}
                </h1>
                <p className="text-emerald-700">Design an engaging language learning experience</p>
              </div>
            </div>
            
            <div className="flex gap-3">
              <Button variant="outline" onClick={onCancel}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button 
                onClick={handleSave} 
                disabled={isLoading || !title.trim()}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Lesson
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Editor */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Lesson Content</CardTitle>
                    <CardDescription>Build your language lesson with specialized blocks</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="content">Content Blocks</TabsTrigger>
                    <TabsTrigger value="settings">Lesson Settings</TabsTrigger>
                  </TabsList>

                  <TabsContent value="content" className="space-y-6">
                    {/* Lesson Title */}
                    <div>
                      <Label htmlFor="title">Lesson Title *</Label>
                      <Input
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter lesson title..."
                        className="mt-1"
                      />
                    </div>

                    {/* Block Management */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <Label>Content Blocks</Label>
                        <div className="flex gap-2 flex-wrap">
                          <Button size="sm" onClick={() => addBlock('text')} variant="outline">
                            <FileText className="h-4 w-4 mr-1" />
                            Text
                          </Button>
                          <Button size="sm" onClick={() => addBlock('vocabulary')} variant="outline">
                            <Book className="h-4 w-4 mr-1" />
                            Vocabulary
                          </Button>
                          <Button size="sm" onClick={() => addBlock('dialogue')} variant="outline">
                            <MessageSquare className="h-4 w-4 mr-1" />
                            Dialogue
                          </Button>
                          <Button size="sm" onClick={() => addBlock('audio')} variant="outline">
                            <Headphones className="h-4 w-4 mr-1" />
                            Audio
                          </Button>
                          <Button size="sm" onClick={() => addBlock('comprehension')} variant="outline">
                            <Target className="h-4 w-4 mr-1" />
                            Comprehension
                          </Button>
                          <Button 
                            size="sm" 
                            onClick={() => setShowAIPanel(!showAIPanel)} 
                            variant={showAIPanel ? "default" : "outline"}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                          >
                            <Sparkles className="h-4 w-4 mr-1" />
                            AI Generate
                          </Button>
                        </div>
                      </div>

                      {/* AI Generation Panel */}
                      {showAIPanel && (
                        <Card className="border-emerald-200 bg-emerald-50 mb-4">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-emerald-900 flex items-center gap-2">
                              <Sparkles className="h-5 w-5" />
                              AI Content Generator
                            </CardTitle>
                            <CardDescription className="text-emerald-700">
                              Generate language learning content automatically
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <Button
                                onClick={() => {
                                  const theme = vocabularyTheme || 'daily life';
                                  generateVocabulary(theme, 8);
                                }}
                                disabled={isGenerating}
                                variant="outline"
                                className="h-auto p-4 flex flex-col items-start"
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <Book className="h-5 w-5" />
                                  <span className="font-medium">Vocabulary List</span>
                                </div>
                                <span className="text-sm text-muted-foreground text-left">
                                  Generate vocabulary for current theme
                                </span>
                              </Button>

                              <Button
                                onClick={() => {
                                  const situation = 'at a restaurant';
                                  generateDialogue(situation);
                                }}
                                disabled={isGenerating}
                                variant="outline"
                                className="h-auto p-4 flex flex-col items-start"
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <MessageSquare className="h-5 w-5" />
                                  <span className="font-medium">Dialogue</span>
                                </div>
                                <span className="text-sm text-muted-foreground text-left">
                                  Create conversational practice
                                </span>
                              </Button>

                              <Button
                                onClick={() => {
                                  const topic = vocabularyTheme || 'everyday activities';
                                  generateComprehensionText(topic);
                                }}
                                disabled={isGenerating}
                                variant="outline"
                                className="h-auto p-4 flex flex-col items-start"
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <Target className="h-5 w-5" />
                                  <span className="font-medium">Reading Text</span>
                                </div>
                                <span className="text-sm text-muted-foreground text-left">
                                  Generate comprehensible input
                                </span>
                              </Button>
                            </div>

                            {isGenerating && (
                              <div className="flex items-center justify-center py-4 mt-4 border-t border-emerald-200">
                                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                                <span className="text-emerald-700">Generating content...</span>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Render Blocks */}
                      <div className="space-y-4">
                        {blocks.map((block, index) => (
                          <Card key={block.id} className="border-emerald-200">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary" className="capitalize">
                                    {block.type.replace('-', ' ')}
                                  </Badge>
                                  <span className="text-sm text-muted-foreground">Block {index + 1}</span>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => moveBlock(block.id, 'up')}
                                    disabled={index === 0}
                                  >
                                    ↑
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => moveBlock(block.id, 'down')}
                                    disabled={index === blocks.length - 1}
                                  >
                                    ↓
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => removeBlock(block.id)}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              {renderBlockEditor(block)}
                            </CardContent>
                          </Card>
                        ))}

                        {blocks.length === 0 && (
                          <div className="text-center py-12 text-muted-foreground">
                            <Languages className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No content blocks added yet.</p>
                            <p className="text-sm">Add blocks above to start building your lesson.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="settings" className="space-y-6">
                    {/* Lesson Type */}
                    <div>
                      <Label>Lesson Type</Label>
                      <Select value={lessonType} onValueChange={setLessonType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {lessonTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              <div className="flex flex-col">
                                <span>{type.label}</span>
                                <span className="text-xs text-muted-foreground">{type.description}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Difficulty Level */}
                    <div>
                      <Label>Difficulty Level</Label>
                      <Select value={difficulty} onValueChange={setDifficulty}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner (A1-A2)</SelectItem>
                          <SelectItem value="intermediate">Intermediate (B1-B2)</SelectItem>
                          <SelectItem value="advanced">Advanced (C1-C2)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Skill Focus */}
                    <div>
                      <Label>Skills Focus</Label>
                      <div className="grid grid-cols-2 gap-2 mt-2">
                        {skillOptions.map((skill) => (
                          <div
                            key={skill}
                            onClick={() => toggleSkillFocus(skill)}
                            className={`p-3 rounded-lg border cursor-pointer transition-all capitalize ${
                              skillFocus.includes(skill)
                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                : 'border-border hover:border-emerald-300'
                            }`}
                          >
                            {skill}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Additional Options */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Include Audio Support</Label>
                          <p className="text-sm text-muted-foreground">Add pronunciation guides and listening exercises</p>
                        </div>
                        <Switch checked={includeAudio} onCheckedChange={setIncludeAudio} />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label>Cultural Context</Label>
                          <p className="text-sm text-muted-foreground">Include cultural notes and comparisons</p>
                        </div>
                        <Switch checked={culturalContext} onCheckedChange={setCulturalContext} />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Lesson Info */}
            <Card className="border-emerald-200">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Lesson Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Target className="h-4 w-4 text-emerald-600" />
                  <span>Order: {lessonOrder}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Book className="h-4 w-4 text-emerald-600" />
                  <span>{blocks.length} content blocks</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-4 w-4 text-emerald-600" />
                  <span className="capitalize">{difficulty} level</span>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview Lesson
                </Button>
                <Button variant="outline" size="sm" className="w-full">
                  <Globe className="h-4 w-4 mr-2" />
                  Generate Content
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LanguageLessonEditor;