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
import { Progress } from '@/components/ui/progress';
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
  Download,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
  BookOpen,
  Zap,
  Settings,
  ChevronUp,
  ChevronDown,
  Copy,
  ExternalLink,
  Camera,
  MapPin,
  Clock
} from 'lucide-react';

interface EnhancedLanguageLessonEditorProps {
  courseId: number;
  lesson?: any;
  lessonOrder: number;
  onSave: (lesson: any) => void;
  onCancel: () => void;
}

interface ContentBlock {
  id: string;
  type: 'text' | 'vocabulary' | 'dialogue' | 'audio' | 'comprehension' | 'grammar' | 'cultural-note' | 'exercise';
  content: any;
  order: number;
  difficulty?: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  culturalNotes?: string[];
  linkedBlocks?: string[];
}

interface VocabularyItem {
  word: string;
  translation: string;
  pronunciation?: string;
  ipa?: string;
  audioUrl?: string;
  example?: string;
  difficulty: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  tags?: string[];
  culturalNote?: string;
}

interface DialogueItem {
  speaker: string;
  text: string;
  translation?: string;
  audioUrl?: string;
  culturalNote?: string;
}

interface AIGenerationRequest {
  type: 'vocabulary' | 'dialogue' | 'comprehension' | 'full-lesson';
  prompt: string;
  difficulty: string;
  skillFocus?: string[];
  culturalContext?: string;
  grammarPoint?: string;
}

const EnhancedLanguageLessonEditor = ({ courseId, lesson, lessonOrder, onSave, onCancel }: EnhancedLanguageLessonEditorProps) => {
  const { toast } = useToast();
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [lessonData, setLessonData] = useState({
    title: lesson?.title || '',
    description: lesson?.description || '',
    targetLanguage: 'Spanish',
    nativeLanguage: 'English',
    difficulty: 'A1',
    estimatedTime: '15',
    skillFocus: [] as string[],
    grammarPoint: '',
    culturalTheme: '',
    vocabularyTheme: 'general'
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [showAIPanel, setShowAIPanel] = useState(true);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const difficultyLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const skillOptions = ['reading', 'listening', 'speaking', 'writing', 'vocabulary', 'pronunciation', 'grammar'];
  const blockTypes = [
    { id: 'text', name: 'Reading Text', icon: FileText, description: 'Text for reading comprehension' },
    { id: 'vocabulary', name: 'Vocabulary', icon: Book, description: 'Word lists with translations' },
    { id: 'dialogue', name: 'Dialogue', icon: MessageSquare, description: 'Conversation practice' },
    { id: 'comprehension', name: 'Comprehension', icon: Target, description: 'Reading comprehension questions' },
    { id: 'grammar', name: 'Grammar', icon: BookOpen, description: 'Grammar explanations and exercises' },
    { id: 'cultural-note', name: 'Cultural Note', icon: Globe, description: 'Cultural context and comparisons' },
    { id: 'exercise', name: 'Exercise', icon: Zap, description: 'Interactive practice activities' }
  ];

  useEffect(() => {
    if (lesson?.content) {
      setBlocks(lesson.content.blocks || []);
      setLessonData(prev => ({ ...prev, ...lesson.content.settings }));
    }
  }, [lesson]);

  const addBlock = (type: ContentBlock['type']) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}`,
      type,
      content: getDefaultContentForType(type),
      order: blocks.length,
      difficulty: lessonData.difficulty as any
    };
    setBlocks([...blocks, newBlock]);
  };

  const updateBlock = (blockId: string, newContent: any) => {
    setBlocks(blocks.map(block => 
      block.id === blockId 
        ? { ...block, content: { ...block.content, ...newContent } }
        : block
    ));
  };

  const removeBlock = (blockId: string) => {
    setBlocks(blocks.filter(block => block.id !== blockId));
  };

  const moveBlock = (blockId: string, direction: 'up' | 'down') => {
    const index = blocks.findIndex(block => block.id === blockId);
    if (
      (direction === 'up' && index > 0) ||
      (direction === 'down' && index < blocks.length - 1)
    ) {
      const newBlocks = [...blocks];
      const newIndex = direction === 'up' ? index - 1 : index + 1;
      [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];
      setBlocks(newBlocks);
    }
  };

  const generateAIContent = async (request: AIGenerationRequest) => {
    setIsGenerating(true);
    setGenerationProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setGenerationProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      const response = await fetch('/api/ai/generate-language-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentType: request.type,
          prompt: request.prompt,
          targetLanguage: lessonData.targetLanguage,
          nativeLanguage: lessonData.nativeLanguage,
          difficulty: request.difficulty,
          skillFocus: request.skillFocus,
          culturalContext: request.culturalContext,
          grammarPoint: request.grammarPoint,
          vocabularyTheme: lessonData.vocabularyTheme
        })
      });

      clearInterval(progressInterval);
      setGenerationProgress(100);

      if (response.ok) {
        const data = await response.json();
        
        if (request.type === 'full-lesson') {
          // Generate multiple blocks for full lesson
          handleFullLessonGeneration(data.content);
        } else {
          // Add single block
          const newBlock: ContentBlock = {
            id: `block-${Date.now()}`,
            type: request.type as any,
            content: data.content,
            order: blocks.length,
            difficulty: request.difficulty as any
          };
          setBlocks([...blocks, newBlock]);
        }

        toast({
          title: "AI Content Generated",
          description: `Successfully generated ${request.type} content.`
        });
      }
    } catch (error) {
      console.error('Error generating AI content:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate AI content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
      setGenerationProgress(0);
    }
  };

  const handleFullLessonGeneration = (content: any) => {
    const newBlocks: ContentBlock[] = [];
    
    if (content.vocabulary) {
      newBlocks.push({
        id: `vocab-${Date.now()}`,
        type: 'vocabulary',
        content: { items: content.vocabulary },
        order: newBlocks.length,
        difficulty: lessonData.difficulty as any
      });
    }
    
    if (content.dialogue) {
      newBlocks.push({
        id: `dialogue-${Date.now()}`,
        type: 'dialogue',
        content: content.dialogue,
        order: newBlocks.length,
        difficulty: lessonData.difficulty as any
      });
    }
    
    if (content.comprehension) {
      newBlocks.push({
        id: `comp-${Date.now()}`,
        type: 'comprehension',
        content: content.comprehension,
        order: newBlocks.length,
        difficulty: lessonData.difficulty as any
      });
    }

    setBlocks([...blocks, ...newBlocks]);
  };

  const regenerateBlock = async (blockId: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (!block) return;

    await generateAIContent({
      type: block.type as any,
      prompt: `Regenerate this ${block.type} content with different approach`,
      difficulty: block.difficulty || lessonData.difficulty,
      skillFocus: lessonData.skillFocus,
      culturalContext: lessonData.culturalTheme
    });
  };

  const addCulturalNote = (blockId: string) => {
    const culturalNote = prompt("Enter cultural note:");
    if (culturalNote) {
      setBlocks(blocks.map(block => 
        block.id === blockId 
          ? { 
              ...block, 
              culturalNotes: [...(block.culturalNotes || []), culturalNote] 
            }
          : block
      ));
    }
  };

  const getDefaultContentForType = (type: ContentBlock['type']) => {
    switch (type) {
      case 'text':
        return { text: '', translation: '', audioUrl: '' };
      case 'vocabulary':
        return { items: [] };
      case 'dialogue':
        return { title: '', context: '', speakers: [] };
      case 'comprehension':
        return { text: '', instructions: '', questions: [] };
      case 'grammar':
        return { title: '', explanation: '', examples: [], exercises: [] };
      case 'cultural-note':
        return { title: '', content: '', comparisons: [], images: [] };
      case 'exercise':
        return { type: 'fill-blanks', instructions: '', questions: [] };
      default:
        return {};
    }
  };

  const renderAIContentGenerator = () => (
    <Card className="mb-6 border-emerald-200 bg-emerald-50">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-600" />
            <CardTitle className="text-emerald-800">AI Content Generator</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAIPanel(!showAIPanel)}
          >
            {showAIPanel ? <ChevronUp /> : <ChevronDown />}
          </Button>
        </div>
        <CardDescription className="text-emerald-700">
          Generate language learning content automatically
        </CardDescription>
      </CardHeader>
      
      {showAIPanel && (
        <CardContent className="space-y-4">
          {isGenerating && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span className="text-sm">Generating content...</span>
              </div>
              <Progress value={generationProgress} className="w-full" />
            </div>
          )}
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-4 cursor-pointer hover:bg-green-50 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <Book className="h-5 w-5 text-blue-600" />
                <h4 className="font-medium">Vocabulary List</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Generate vocabulary for current theme
              </p>
              <Button
                size="sm"
                onClick={() => generateAIContent({
                  type: 'vocabulary',
                  prompt: `Generate vocabulary words for ${lessonData.vocabularyTheme} theme`,
                  difficulty: lessonData.difficulty,
                  skillFocus: lessonData.skillFocus
                })}
                disabled={isGenerating}
                className="w-full"
              >
                Generate
              </Button>
            </Card>

            <Card className="p-4 cursor-pointer hover:bg-green-50 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="h-5 w-5 text-purple-600" />
                <h4 className="font-medium">Dialogue</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Create conversational practice
              </p>
              <Button
                size="sm"
                onClick={() => generateAIContent({
                  type: 'dialogue',
                  prompt: `Create a dialogue for ${lessonData.culturalTheme || 'everyday situation'}`,
                  difficulty: lessonData.difficulty,
                  culturalContext: lessonData.culturalTheme
                })}
                disabled={isGenerating}
                className="w-full"
              >
                Generate
              </Button>
            </Card>

            <Card className="p-4 cursor-pointer hover:bg-green-50 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-5 w-5 text-orange-600" />
                <h4 className="font-medium">Reading Text</h4>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                Generate comprehensible input
              </p>
              <Button
                size="sm"
                onClick={() => generateAIContent({
                  type: 'comprehension',
                  prompt: `Create reading text for ${lessonData.difficulty} level`,
                  difficulty: lessonData.difficulty,
                  skillFocus: lessonData.skillFocus
                })}
                disabled={isGenerating}
                className="w-full"
              >
                Generate
              </Button>
            </Card>
          </div>

          <Separator />
          
          <div className="bg-gradient-to-r from-emerald-100 to-blue-100 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-5 w-5 text-emerald-600" />
              <h4 className="font-medium text-emerald-800">Generate Full Lesson</h4>
            </div>
            <p className="text-sm text-emerald-700 mb-3">
              Create a complete lesson with vocabulary, dialogue, and comprehension
            </p>
            <Button
              onClick={() => generateAIContent({
                type: 'full-lesson',
                prompt: `Create complete lesson: ${lessonData.title}`,
                difficulty: lessonData.difficulty,
                skillFocus: lessonData.skillFocus,
                culturalContext: lessonData.culturalTheme,
                grammarPoint: lessonData.grammarPoint
              })}
              disabled={isGenerating}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Full Lesson
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );

  const renderBlockEditor = (block: ContentBlock) => {
    const isSelected = selectedBlockId === block.id;
    
    return (
      <Card 
        key={block.id} 
        className={`mb-4 transition-all ${isSelected ? 'ring-2 ring-emerald-500 shadow-lg' : ''}`}
        onClick={() => setSelectedBlockId(block.id)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="capitalize">
                {block.type.replace('-', ' ')}
              </Badge>
              {block.difficulty && (
                <Badge variant="secondary">{block.difficulty}</Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  regenerateBlock(block.id);
                }}
                disabled={isGenerating}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  addCulturalNote(block.id);
                }}
              >
                <Globe className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  moveBlock(block.id, 'up');
                }}
                disabled={block.order === 0}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  moveBlock(block.id, 'down');
                }}
                disabled={block.order === blocks.length - 1}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  removeBlock(block.id);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent>
          {renderBlockContent(block)}
          
          {block.culturalNotes && block.culturalNotes.length > 0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-blue-800">Cultural Notes</span>
              </div>
              {block.culturalNotes.map((note, index) => (
                <p key={index} className="text-sm text-blue-700">{note}</p>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  const renderBlockContent = (block: ContentBlock) => {
    switch (block.type) {
      case 'vocabulary':
        return renderVocabularyBlock(block);
      case 'dialogue':
        return renderDialogueBlock(block);
      case 'comprehension':
        return renderComprehensionBlock(block);
      case 'text':
        return renderTextBlock(block);
      default:
        return <div className="text-muted-foreground">Block editor for {block.type} coming soon...</div>;
    }
  };

  const renderVocabularyBlock = (block: ContentBlock) => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Label className="text-lg font-medium">Vocabulary Items</Label>
        <Button
          size="sm"
          onClick={() => {
            const newItem: VocabularyItem = {
              word: '',
              translation: '',
              difficulty: 'A1',
              tags: []
            };
            updateBlock(block.id, {
              items: [...(block.content.items || []), newItem]
            });
          }}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Word
        </Button>
      </div>
      
      <div className="space-y-3">
        {(block.content.items || []).map((item: VocabularyItem, index: number) => (
          <Card key={index} className="p-4 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs font-medium">Word/Phrase</Label>
                <Input
                  value={item.word}
                  onChange={(e) => {
                    const newItems = [...block.content.items];
                    newItems[index] = { ...item, word: e.target.value };
                    updateBlock(block.id, { items: newItems });
                  }}
                  placeholder="Enter word..."
                />
              </div>
              <div>
                <Label className="text-xs font-medium">Translation</Label>
                <Input
                  value={item.translation}
                  onChange={(e) => {
                    const newItems = [...block.content.items];
                    newItems[index] = { ...item, translation: e.target.value };
                    updateBlock(block.id, { items: newItems });
                  }}
                  placeholder="Enter translation..."
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Label className="text-xs font-medium">Difficulty</Label>
                  <Select
                    value={item.difficulty}
                    onValueChange={(value) => {
                      const newItems = [...block.content.items];
                      newItems[index] = { ...item, difficulty: value as any };
                      updateBlock(block.id, { items: newItems });
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {difficultyLevels.map(level => (
                        <SelectItem key={level} value={level}>{level}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    // Generate audio for this word
                    toast({
                      title: "Audio Generation",
                      description: "Audio generation feature coming soon!"
                    });
                  }}
                >
                  <Volume2 className="h-4 w-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    const newItems = block.content.items.filter((_: any, i: number) => i !== index);
                    updateBlock(block.id, { items: newItems });
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            {item.example && (
              <div className="mt-3">
                <Label className="text-xs font-medium">Example</Label>
                <Textarea
                  value={item.example}
                  onChange={(e) => {
                    const newItems = [...block.content.items];
                    newItems[index] = { ...item, example: e.target.value };
                    updateBlock(block.id, { items: newItems });
                  }}
                  placeholder="Example sentence..."
                  className="min-h-[60px]"
                />
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );

  const renderDialogueBlock = (block: ContentBlock) => (
    <div className="space-y-4">
      <div>
        <Label>Dialogue Title</Label>
        <Input
          value={block.content.title || ''}
          onChange={(e) => updateBlock(block.id, { title: e.target.value })}
          placeholder="e.g., At the Restaurant, Meeting a Friend..."
        />
      </div>
      
      <div>
        <Label>Context & Setting</Label>
        <Textarea
          value={block.content.context || ''}
          onChange={(e) => updateBlock(block.id, { context: e.target.value })}
          placeholder="Describe the situation and context for this dialogue..."
          className="min-h-[60px]"
        />
      </div>

      <div className="flex justify-between items-center">
        <Label>Dialogue Lines</Label>
        <Button
          size="sm"
          onClick={() => {
            const newLine: DialogueItem = { speaker: '', text: '' };
            updateBlock(block.id, {
              speakers: [...(block.content.speakers || []), newLine]
            });
          }}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Line
        </Button>
      </div>
      
      <div className="space-y-3">
        {(block.content.speakers || []).map((line: DialogueItem, index: number) => (
          <Card key={index} className="p-3 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Speaker</Label>
                <Input
                  value={line.speaker}
                  onChange={(e) => {
                    const newSpeakers = [...block.content.speakers];
                    newSpeakers[index] = { ...line, speaker: e.target.value };
                    updateBlock(block.id, { speakers: newSpeakers });
                  }}
                  placeholder="Speaker name..."
                />
              </div>
              <div className="md:col-span-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs">Text</Label>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm">
                      <Volume2 className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        const newSpeakers = block.content.speakers.filter((_: any, i: number) => i !== index);
                        updateBlock(block.id, { speakers: newSpeakers });
                      }}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={line.text}
                  onChange={(e) => {
                    const newSpeakers = [...block.content.speakers];
                    newSpeakers[index] = { ...line, text: e.target.value };
                    updateBlock(block.id, { speakers: newSpeakers });
                  }}
                  placeholder="What does this person say..."
                  className="min-h-[60px]"
                />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderComprehensionBlock = (block: ContentBlock) => (
    <div className="space-y-4">
      <div>
        <Label>Reading Text</Label>
        <Textarea
          value={block.content.text || ''}
          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
          placeholder="Enter the reading text for comprehension..."
          className="min-h-[150px]"
        />
      </div>
      
      <div>
        <Label>Instructions</Label>
        <Input
          value={block.content.instructions || ''}
          onChange={(e) => updateBlock(block.id, { instructions: e.target.value })}
          placeholder="Instructions for the comprehension activity..."
        />
      </div>

      <div className="flex justify-between items-center">
        <Label>Comprehension Questions</Label>
        <Button
          size="sm"
          onClick={() => {
            const newQuestion = { question: '', options: [], answer: '' };
            updateBlock(block.id, {
              questions: [...(block.content.questions || []), newQuestion]
            });
          }}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Question
        </Button>
      </div>
      
      <div className="space-y-3">
        {(block.content.questions || []).map((q: any, index: number) => (
          <Card key={index} className="p-3 bg-gray-50">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-sm font-medium">Question {index + 1}</Label>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  const newQuestions = block.content.questions.filter((_: any, i: number) => i !== index);
                  updateBlock(block.id, { questions: newQuestions });
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <Textarea
              value={q.question}
              onChange={(e) => {
                const newQuestions = [...block.content.questions];
                newQuestions[index] = { ...q, question: e.target.value };
                updateBlock(block.id, { questions: newQuestions });
              }}
              placeholder="Enter your comprehension question..."
              className="min-h-[60px]"
            />
          </Card>
        ))}
      </div>
    </div>
  );

  const renderTextBlock = (block: ContentBlock) => (
    <div className="space-y-4">
      <div>
        <Label>Text Content</Label>
        <Textarea
          value={block.content.text || ''}
          onChange={(e) => updateBlock(block.id, { text: e.target.value })}
          placeholder="Enter the text content for this lesson..."
          className="min-h-[120px]"
        />
      </div>
      <div>
        <Label>Translation (Optional)</Label>
        <Textarea
          value={block.content.translation || ''}
          onChange={(e) => updateBlock(block.id, { translation: e.target.value })}
          placeholder="Enter translation if needed..."
          className="min-h-[80px]"
        />
      </div>
    </div>
  );

  const handleSave = () => {
    const lessonToSave = {
      ...lesson,
      title: lessonData.title,
      description: lessonData.description,
      content: {
        settings: lessonData,
        blocks: blocks
      }
    };
    onSave(lessonToSave);
  };

  if (previewMode) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Lesson Preview</h1>
            <Button onClick={() => setPreviewMode(false)}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Editor
            </Button>
          </div>
          
          <Card className="max-w-4xl mx-auto">
            <CardHeader>
              <CardTitle className="text-center">{lessonData.title}</CardTitle>
              <CardDescription className="text-center">{lessonData.description}</CardDescription>
            </CardHeader>
            <CardContent>
              {blocks.map((block, index) => (
                <div key={block.id} className="mb-6 last:mb-0">
                  <h3 className="text-lg font-medium mb-3 capitalize">
                    {block.type.replace('-', ' ')} {index + 1}
                  </h3>
                  {/* Render preview content based on block type */}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-emerald-800">Language Course Editor</h1>
              <p className="text-emerald-600">Create engaging language learning content with AI assistance</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setPreviewMode(true)}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
              <Save className="h-4 w-4 mr-2" />
              Save Lesson
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Lesson Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Lesson Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Lesson Title</Label>
                    <Input
                      value={lessonData.title}
                      onChange={(e) => setLessonData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="Enter lesson title..."
                    />
                  </div>
                  <div>
                    <Label>Difficulty Level</Label>
                    <Select
                      value={lessonData.difficulty}
                      onValueChange={(value) => setLessonData(prev => ({ ...prev, difficulty: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {difficultyLevels.map(level => (
                          <SelectItem key={level} value={level}>{level}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={lessonData.description}
                    onChange={(e) => setLessonData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the lesson..."
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Target Language</Label>
                    <Select
                      value={lessonData.targetLanguage}
                      onValueChange={(value) => setLessonData(prev => ({ ...prev, targetLanguage: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Spanish">Spanish</SelectItem>
                        <SelectItem value="French">French</SelectItem>
                        <SelectItem value="German">German</SelectItem>
                        <SelectItem value="Italian">Italian</SelectItem>
                        <SelectItem value="Portuguese">Portuguese</SelectItem>
                        <SelectItem value="Persian">Persian</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Cultural Theme</Label>
                    <Input
                      value={lessonData.culturalTheme}
                      onChange={(e) => setLessonData(prev => ({ ...prev, culturalTheme: e.target.value }))}
                      placeholder="e.g., marketplace, restaurant..."
                    />
                  </div>
                  <div>
                    <Label>Grammar Point</Label>
                    <Input
                      value={lessonData.grammarPoint}
                      onChange={(e) => setLessonData(prev => ({ ...prev, grammarPoint: e.target.value }))}
                      placeholder="e.g., present tense, ser vs estar..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* AI Content Generator */}
            {renderAIContentGenerator()}

            {/* Content Blocks */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Content Blocks</h2>
                <div className="flex gap-2">
                  {blockTypes.slice(0, 4).map((type) => {
                    const Icon = type.icon;
                    return (
                      <Button
                        key={type.id}
                        variant="outline"
                        size="sm"
                        onClick={() => addBlock(type.id as any)}
                      >
                        <Icon className="h-4 w-4 mr-1" />
                        {type.name}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {blocks.length === 0 ? (
                <Card className="p-8 text-center">
                  <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No content blocks yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Start by adding content blocks or generate a full lesson with AI
                  </p>
                  <Button
                    onClick={() => generateAIContent({
                      type: 'full-lesson',
                      prompt: lessonData.title || 'Basic language lesson',
                      difficulty: lessonData.difficulty
                    })}
                    disabled={isGenerating}
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Full Lesson
                  </Button>
                </Card>
              ) : (
                blocks.map(renderBlockEditor)
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setPreviewMode(true)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview Lesson
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    toast({
                      title: "Content Analysis",
                      description: "Analyzing content difficulty and suggesting improvements..."
                    });
                  }}
                >
                  <Target className="h-4 w-4 mr-2" />
                  Analyze Difficulty
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    toast({
                      title: "Audio Generation",
                      description: "Audio generation for all content coming soon!"
                    });
                  }}
                >
                  <Volume2 className="h-4 w-4 mr-2" />
                  Generate Audio
                </Button>
              </CardContent>
            </Card>

            {/* Lesson Statistics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Lesson Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Content Blocks:</span>
                  <span className="font-medium">{blocks.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Estimated Time:</span>
                  <span className="font-medium">{Math.max(5, blocks.length * 5)} min</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Difficulty:</span>
                  <Badge variant="secondary">{lessonData.difficulty}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Vocabulary Count:</span>
                  <span className="font-medium">
                    {blocks
                      .filter(b => b.type === 'vocabulary')
                      .reduce((acc, b) => acc + (b.content.items?.length || 0), 0)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Block Types */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Add Content Block</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {blockTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Button
                      key={type.id}
                      variant="ghost"
                      className="w-full justify-start h-auto p-3"
                      onClick={() => addBlock(type.id as any)}
                    >
                      <div className="flex items-start gap-3">
                        <Icon className="h-5 w-5 text-muted-foreground mt-0.5" />
                        <div className="text-left">
                          <div className="font-medium">{type.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {type.description}
                          </div>
                        </div>
                      </div>
                    </Button>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedLanguageLessonEditor;